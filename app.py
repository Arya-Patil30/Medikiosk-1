import os
import sys
import subprocess

current_dir = os.path.abspath(os.path.dirname(__file__))
backend_dir = os.path.join(current_dir, 'backend')
venv_python = os.path.join(backend_dir, '.venv', 'Scripts', 'python.exe')

# If running with a python outside the .venv, automatically forward to the project's .venv
if os.path.exists(venv_python) and sys.executable.lower() != os.path.abspath(venv_python).lower():
    proc = subprocess.run([venv_python, os.path.join(backend_dir, 'app.py')] + sys.argv[1:])
    sys.exit(proc.returncode)

sys.path.insert(0, backend_dir)
os.chdir(backend_dir)
from app import create_app
from services.db_manager import init_and_migrate_schema, seed_database_safe

if __name__ == '__main__':
    app = create_app()
    if os.environ.get('WERKZEUG_RUN_MAIN') != 'true':
        init_and_migrate_schema(app)
        seed_database_safe(app, only_if_empty=False)
    port = int(os.environ.get('PORT', 5000))
    print(f"Starting Medikiosk Backend on port {port}...")
    app.run(host='0.0.0.0', port=port, debug=True)
