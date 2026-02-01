@echo off
echo ========================================
echo   Starting Samanvay Mandi Platform
echo ========================================
echo.

REM Start Backend (Hidden)
echo Starting Backend Server...
start /MIN "Samanvay Backend" cmd /c "cd /d "%~dp0backend" && D:\envs\myenv\Scripts\python.exe -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

REM Wait for backend to start
echo Waiting for backend to initialize (10 seconds)...
timeout /t 10 /nobreak >nul

REM Start Frontend (Hidden)
echo Starting Frontend Server...
start /MIN "Samanvay Frontend" cmd /c "cd /d "%~dp0frontend" && npm run dev"

REM Wait for frontend to start
echo Waiting for frontend to initialize (15 seconds)...
timeout /t 15 /nobreak >nul

echo.
echo ========================================
echo   Servers Started Successfully!
echo ========================================
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:5173
echo.
echo Opening browser now...

REM Open browser automatically
start http://localhost:5173

echo.
echo ========================================
echo   Browser Opened!
echo ========================================
echo.
echo Servers are running in the background.
echo To stop: Run STOP.bat
echo.
echo If page shows error, wait 5 seconds and press F5 (refresh)
echo.
pause
