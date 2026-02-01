@echo off
echo ========================================
echo   Stopping Samanvay Servers
echo ========================================
echo.

REM Kill processes on port 8000 (Backend)
echo Stopping Backend Server (Port 8000)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000') do taskkill /F /PID %%a 2>nul

REM Kill processes on port 5173 (Frontend)
echo Stopping Frontend Server (Port 5173)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5173') do taskkill /F /PID %%a 2>nul

echo.
echo ========================================
echo   Servers Stopped!
echo ========================================
echo.
pause
