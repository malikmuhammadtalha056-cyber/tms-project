@echo off
setlocal
echo Starting TMS Backend (http://127.0.0.1:5000) and Frontend (http://localhost:5173)...

if exist "%~dp0backend\venv\Scripts\python.exe" (
    set "PY_CMD=%~dp0backend\venv\Scripts\python.exe"
) else (
    set "PY_CMD=python"
)

if not exist "%~dp0backend\.env" (
    echo [WARNING] backend\.env not found! Run setup_friend.bat first or copy backend\.env.example to backend\.env.
    pause
    exit /b 1
)

start "TMS Backend (Flask)" cmd /k "cd /d "%~dp0backend" && "%PY_CMD%" app.py"
start "TMS Frontend (Vite)" cmd /k "cd /d "%~dp0frontend" && npm.cmd run dev"
timeout /t 3 /nobreak >nul
start http://localhost:5173/
