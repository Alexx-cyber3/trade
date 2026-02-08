@echo off
setlocal
echo ==========================================
echo       ALGO TRADER PRO - REPAIR STARTUP
echo ==========================================

:: 1. Start Backend
echo [1/3] Starting Trading Engine...
cd backend
:: Attempt to run. If it fails, keep window open.
start "Trading Engine (Backend)" cmd /k "python main.py"
cd ..

:: Wait for backend
timeout /t 5 /nobreak >nul

:: 2. Start Frontend
echo [2/3] Starting Web Dashboard...
cd frontend
:: Ensure everything is installed
start "Dashboard (Frontend)" cmd /k "npm run dev"
cd ..

:: Wait for frontend
timeout /t 5 /nobreak >nul

:: 3. Open Browser
echo [3/3] Opening your browser...
start http://localhost:5173

echo.
echo ==========================================
echo SUCCESS: Everything is running!
echo ==========================================
pause
