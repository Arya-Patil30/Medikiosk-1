import os
import sys
import subprocess

current_dir = os.path.abspath(os.path.dirname(__file__))
backend_dir = os.path.join(current_dir, 'backend')
venv_python = os.path.join(backend_dir, '.venv', 'Scripts', 'python.exe')

# If running with a python outside the .venv, automatically forward to the project's .venv
if os.path.exists(venv_python) and sys.executable.lower() != os.path.abspath(venv_python).lower():
    proc = subprocess.run([venv_python, os.path.join(backend_dir, 'init_db.py')] + sys.argv[1:])
    sys.exit(proc.returncode)

sys.path.insert(0, backend_dir)
os.chdir(backend_dir)
from init_db import init_database

if __name__ == '__main__':
    reset_flag = '--reset' in sys.argv or '-r' in sys.argv
    init_database(reset=reset_flag)
