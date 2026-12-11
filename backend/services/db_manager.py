"""
Worker-safe database initialization, non-destructive schema migrations,
and explicit seeding utilities for Medikiosk (SQLite / PostgreSQL / MySQL).

Designed for multi-worker Gunicorn deployments (e.g. Render) as well as
single-process local development without deleting or overwriting existing records.
"""

from contextlib import contextmanager
from datetime import datetime
import os
import tempfile

from sqlalchemy import event, inspect, text
from sqlalchemy.exc import OperationalError

from models import db

_LOCKED_ENGINES = set()


def _is_sqlite_uri(db_uri: str) -> bool:
    return bool(db_uri) and db_uri.startswith('sqlite:')


def _is_memory_sqlite(db_uri: str) -> bool:
    return _is_sqlite_uri(db_uri) and ':memory:' in db_uri


def _resolve_lock_path(db_uri: str) -> str:
    if _is_sqlite_uri(db_uri) and not _is_memory_sqlite(db_uri):
        raw_path = db_uri.replace('sqlite:///', '', 1)
        if raw_path:
            abs_path = os.path.abspath(raw_path)
            parent = os.path.dirname(abs_path)
            if parent:
                os.makedirs(parent, exist_ok=True)
            return f"{abs_path}.init.lock"
    return os.path.join(tempfile.gettempdir(), 'medikiosk_db_init.lock')


@contextmanager
def interprocess_db_lock(db_uri: str):
    """
    Cross-platform exclusive file lock so simultaneous Gunicorn workers or
    deploy commands never race during DDL or initial seed checks.
    """
    if _is_memory_sqlite(db_uri):
        yield
        return

    lock_path = _resolve_lock_path(db_uri)
    fd = open(lock_path, 'a+b')
    try:
        if os.name == 'nt':
            import msvcrt
            fd.seek(0, os.SEEK_END)
            if fd.tell() == 0:
                fd.write(b'0')
                fd.flush()
            fd.seek(0)
            msvcrt.locking(fd.fileno(), msvcrt.LK_LOCK, 1)
        else:
            import fcntl
            fcntl.flock(fd.fileno(), fcntl.LOCK_EX)
        yield
    finally:
        try:
            if os.name == 'nt':
                import msvcrt
                fd.seek(0)
                msvcrt.locking(fd.fileno(), msvcrt.LK_UNLCK, 1)
            else:
                import fcntl
                fcntl.flock(fd.fileno(), fcntl.LOCK_UN)
        finally:
            fd.close()


def configure_sqlite_engine(app):
    """
    Attaches SQLite concurrency PRAGMAs (WAL mode, 30s busy timeout, FK enforcement)
    once per engine so multiple Gunicorn workers can safely read and write.
    """
    db_uri = app.config.get('SQLALCHEMY_DATABASE_URI', '')
    if not _is_sqlite_uri(db_uri) or _is_memory_sqlite(db_uri):
        return

    with app.app_context():
        engine = db.engine
        eng_id = id(engine)
        if eng_id in _LOCKED_ENGINES:
            return
        _LOCKED_ENGINES.add(eng_id)

        @event.listens_for(engine, 'connect')
        def _set_sqlite_pragmas(dbapi_conn, _connection_record):
            cursor = dbapi_conn.cursor()
            try:
                cursor.execute('PRAGMA busy_timeout=30000;')
                cursor.execute('PRAGMA journal_mode=WAL;')
                cursor.execute('PRAGMA synchronous=NORMAL;')
                cursor.execute('PRAGMA foreign_keys=ON;')
            finally:
                cursor.close()


def _create_missing_tables_safe(engine):
    """
    Creates only tables that do not yet exist and safely ignores benign
    'already exists' errors from concurrent or legacy table states.
    Never drops or truncates any existing table.
    """
    inspector = inspect(engine)
    for table in db.metadata.sorted_tables:
        if not inspector.has_table(table.name):
            try:
                table.create(bind=engine, checkfirst=True)
            except OperationalError as exc:
                if 'already exists' in str(exc).lower():
                    continue
                raise


def _ensure_migrations_table(engine):
    with engine.begin() as conn:
        conn.execute(text(
            """
            CREATE TABLE IF NOT EXISTS schema_migrations (
                id VARCHAR(64) PRIMARY KEY,
                description VARCHAR(255) NOT NULL,
                applied_at VARCHAR(64) NOT NULL
            )
            """
        ))


def _applied_migration_ids(engine) -> set:
    with engine.connect() as conn:
        rows = conn.execute(text("SELECT id FROM schema_migrations")).fetchall()
        return {r[0] for r in rows}


def _record_migration(engine, mig_id: str, description: str):
    with engine.begin() as conn:
        conn.execute(
            text(
                "INSERT INTO schema_migrations (id, description, applied_at) "
                "VALUES (:id, :description, :applied_at)"
            ),
            {
                'id': mig_id,
                'description': description,
                'applied_at': datetime.utcnow().isoformat()
            }
        )


def _apply_additive_migrations(engine):
    """
    Non-destructive incremental schema migrations. Preserves all existing data.
    """
    _ensure_migrations_table(engine)
    applied = _applied_migration_ids(engine)
    inspector = inspect(engine)
    dialect = engine.dialect.name

    # Migration 1: Ensure clinical columns exist on legacy medical_reports tables
    mig_1 = '2026_03_01_medical_reports_clinical_columns'
    if mig_1 not in applied:
        if inspector.has_table('medical_reports'):
            existing_cols = {c['name'] for c in inspector.get_columns('medical_reports')}
            col_defs = {
                'modality': "VARCHAR(50) DEFAULT 'blood_test'",
                'severity': "VARCHAR(30) DEFAULT 'Normal'",
                'affected_organ': 'VARCHAR(60)',
                'condition_name': 'VARCHAR(200)',
                'specialist_recommended': 'VARCHAR(120)',
                'analysis_json': 'TEXT',
            }
            with engine.begin() as conn:
                for col_name, col_type in col_defs.items():
                    if col_name not in existing_cols:
                        conn.execute(text(f"ALTER TABLE medical_reports ADD COLUMN {col_name} {col_type}"))
        _record_migration(engine, mig_1, 'Ensure diagnostic clinical columns on medical_reports')

    # Migration 2: Ensure scheme & insurance metadata tables and indexes exist
    mig_2 = '2026_04_10_indexes_and_welfare_tables'
    if mig_2 not in applied:
        if dialect == 'sqlite':
            with engine.begin() as conn:
                if inspector.has_table('medical_reports'):
                    conn.execute(text(
                        "CREATE INDEX IF NOT EXISTS ix_medical_reports_patient_id ON medical_reports (patient_id)"
                    ))
                if inspector.has_table('appointments'):
                    conn.execute(text(
                        "CREATE INDEX IF NOT EXISTS ix_appointments_patient_id ON appointments (patient_id)"
                    ))
                if inspector.has_table('audit_logs'):
                    conn.execute(text(
                        "CREATE INDEX IF NOT EXISTS ix_audit_logs_timestamp ON audit_logs (timestamp)"
                    ))
        _record_migration(engine, mig_2, 'Ensure query performance indexes safely')


def init_and_migrate_schema(app):
    """
    Worker-safe, idempotent schema initialization + additive migration runner.
    Uses an inter-process lock so only one process executes DDL at a time.
    """
    db_uri = app.config.get('SQLALCHEMY_DATABASE_URI', '')
    with interprocess_db_lock(db_uri):
        with app.app_context():
            configure_sqlite_engine(app)
            _create_missing_tables_safe(db.engine)
            _apply_additive_migrations(db.engine)


def seed_database_safe(app, only_if_empty=False):
    """
    Explicitly seeds initial reference & demo data inside the inter-process lock.
    Preserves all existing users, medical reports, blood bank stock, and records.
    """
    from models import User
    from services.seed_data import seed_database, ensure_schemes_and_insurance_data

    db_uri = app.config.get('SQLALCHEMY_DATABASE_URI', '')
    with interprocess_db_lock(db_uri):
        with app.app_context():
            if User.query.first() is None:
                seed_database()
            elif not only_if_empty:
                ensure_schemes_and_insurance_data()
