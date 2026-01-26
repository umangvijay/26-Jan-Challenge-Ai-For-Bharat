# How to Run Samanvay in VS Code

## Prerequisites
1. **Install Node.js** from https://nodejs.org/ (if not already installed)
2. **Restart VS Code** after installing Node.js

## Setup (One Time Only)

### Install Frontend Dependencies:
```powershell
cd frontend
npm install
cd ..
```

## Running the Application

### Option 1: Run in VS Code Terminal (Recommended)

**Step 1: Open TWO terminals in VS Code**
- Click Terminal → New Terminal (or press Ctrl + Shift + `)
- Click the "+" button to open a second terminal

**Step 2: In Terminal 1 - Run Backend:**
```powershell
.\run-backend.ps1
```
You'll see: `Backend running at: http://localhost:8000`

**Step 3: In Terminal 2 - Run Frontend:**
```powershell
.\run-frontend.ps1
```
You'll see: `Local: http://localhost:5173`

**Step 4: Open in Browser:**
- Click on the localhost link in the terminal (Ctrl + Click)
- Or manually open: http://localhost:5173

### Option 2: Run Backend and Frontend Separately

**Backend Only:**
```powershell
cd backend
.\venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Frontend Only (in another terminal):**
```powershell
cd frontend
npm run dev
```

## URLs

- **Frontend UI**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

## Troubleshooting

### If you see "npm is not recognized"
- Install Node.js from https://nodejs.org/
- Restart VS Code
- Try again

### If you see "python is not recognized"
- Use `python3` instead of `python`
- Or use `py -m uvicorn app.main:app --reload`

### To Stop Servers
- Press `Ctrl + C` in each terminal

## Note About Streamlit

This project uses:
- **Frontend**: React + Vite (not Streamlit)
- **Backend**: FastAPI (not Streamlit)

Streamlit is a different framework. This is a modern web app with React frontend and FastAPI backend.
