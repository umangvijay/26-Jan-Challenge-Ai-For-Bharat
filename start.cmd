@echo off
REM Samanvay - Start Script (CMD)
REM Starts both backend and frontend servers

echo 🚀 Starting Samanvay - Multilingual Mandi Platform
echo.

REM Check if backend virtual environment exists
if not exist "backend\venv" (
    echo ❌ Backend virtual environment not found!
    echo Please run setup-backend.ps1 first
    exit /b 1
)

REM Check if frontend node_modules exists
if not exist "frontend\node_modules" (
    echo ❌ Frontend dependencies not installed!
    echo Please run setup-frontend.ps1 first
    exit /b 1
)

echo ✅ Starting Backend Server (http://localhost:8000)...
start "Samanvay Backend" cmd /k "cd backend && venv\Scripts\activate && python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

timeout /t 2 /nobreak >nul

echo ✅ Starting Frontend Server (http://localhost:5173)...
start "Samanvay Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo 🎉 Samanvay is starting!
echo.
echo 📍 Backend API: http://localhost:8000
echo 📍 Frontend UI: http://localhost:5173
echo 📍 API Docs: http://localhost:8000/docs
echo.
echo Close the terminal windows to stop the servers
echo.
pause
