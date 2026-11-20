@echo off
echo ========================================================
echo   Starting Medikiosk Frontend (Vite + React)
echo ========================================================
cd /d "%~dp0\frontend"
call npm.cmd run dev
pause
