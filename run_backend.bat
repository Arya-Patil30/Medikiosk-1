@echo off
echo ========================================================
echo   Starting Medikiosk Backend API Server (Flask)
echo ========================================================
cd /d "%~dp0"

if exist "backend\.venv\Scripts\python.exe" (
    echo Using virtual environment at backend\.venv...
    backend\.venv\Scripts\python.exe app.py
) else (
    python app.py
)
pause
