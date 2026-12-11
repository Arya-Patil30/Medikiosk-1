#!/usr/bin/env python3
"""
Medikiosk Database Initialization & Migration Utility
Supports SQLite and MySQL (via DATABASE_URL).
Usage:
    python init_db.py          # Create tables and seed data if empty
    python init_db.py --reset  # Drop all tables, recreate, and re-seed
"""

import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app import create_app
from models import db
from services.db_manager import init_and_migrate_schema, seed_database_safe

def init_database(reset=False):
    app = create_app()
    with app.app_context():
        db_uri = app.config['SQLALCHEMY_DATABASE_URI']
        print(f"[Medikiosk] Target Database URI: {db_uri}")

        if reset:
            print("[Medikiosk] Dropping all existing database tables...")
            db.drop_all()
            print("[Medikiosk] All tables dropped.")

    print("[Medikiosk] Running worker-safe schema initialization and migrations...")
    init_and_migrate_schema(app)
    print("[Medikiosk] Database tables & migrations verified safely.")

    print("[Medikiosk] Ensuring reference & demo dataset...")
    seed_database_safe(app, only_if_empty=False)
    print("[Medikiosk] Database initialization and seeding complete!")

if __name__ == '__main__':
    reset_flag = '--reset' in sys.argv or '-r' in sys.argv
    init_database(reset=reset_flag)
