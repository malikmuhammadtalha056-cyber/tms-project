@echo off
setlocal
echo ============================================
echo  TMS Group 7 - First-Time Friend Laptop Setup
echo ============================================
echo.

where python >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python is not installed or not in PATH.
    echo Install Python 3.10+ from https://www.python.org/downloads/ and check "Add Python to PATH".
    pause
    exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Install Node.js LTS from https://nodejs.org/
    pause
    exit /b 1
)

echo [1/4] Setting up Python virtual environment and backend packages...
cd /d "%~dp0backend"
if not exist "venv\Scripts\python.exe" (
    python -m venv venv
    if errorlevel 1 (
        echo [ERROR] Failed to create Python venv.
        pause
        exit /b 1
    )
)
"venv\Scripts\python.exe" -m pip install --upgrade pip >nul 2>&1
"venv\Scripts\pip.exe" install -r requirements.txt
if errorlevel 1 (
    echo [ERROR] pip install failed. Check internet connection.
    pause
    exit /b 1
)

echo.
echo [2/4] Checking backend\.env file...
if not exist ".env" (
    copy ".env.example" ".env" >nul
    echo Created backend\.env from .env.example.
)

echo.
echo [3/4] Installing frontend npm packages...
cd /d "%~dp0frontend"
call npm.cmd install
if errorlevel 1 (
    echo [ERROR] npm install failed. Check internet connection.
    pause
    exit /b 1
)

echo.
echo [4/4] Setup check complete!
echo.
echo NEXT STEPS BEFORE RUNNING:
echo 1. Open MySQL Workbench, connect to your local MySQL server,
echo    open "database\tms_full_backup.sql", and click Execute (lightning icon).
echo    (This creates tms_db with all tables and current data.)
echo 2. Open "backend\.env" and replace YOUR_MYSQL_PASSWORD with your MySQL password.
echo 3. Double-click "run_tms.bat" to start the Backend + Frontend!
echo.
findstr /C:"YOUR_MYSQL_PASSWORD" "%~dp0backend\.env" >nul 2>&1
if not errorlevel 1 (
    echo Opening backend\.env in Notepad so you can enter your MySQL password...
    start notepad "%~dp0backend\.env"
)
pause
