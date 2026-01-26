# Samanvay - Quick Start Guide

Get up and running with Samanvay in 5 minutes!

## ⚡ Prerequisites Check

Before starting, verify you have:

```bash
# Check Node.js (need v18+)
node --version

# Check npm
npm --version

# Check Python (need v3.9+)
python --version
# or on some systems:
python3 --version
```

If any command fails, install the missing software:
- **Node.js**: https://nodejs.org/ (download LTS version)
- **Python**: https://www.python.org/downloads/

## 🚀 Quick Setup

### Step 1: Install Frontend Dependencies

```bash
cd frontend
npm install
```

### Step 2: Install Backend Dependencies

```bash
cd backend
python -m venv venv

# Activate virtual environment:
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# Windows CMD:
.\venv\Scripts\activate.bat
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
```

## ▶️ Running the Application

You need **two terminal windows**:

### Terminal 1 - Frontend (Port 5173)

```bash
cd frontend
npm run dev
```

Open browser to: **http://localhost:5173**

### Terminal 2 - Backend (Port 8000)

```bash
cd backend
# Activate venv first (see commands above)
uvicorn app.main:app --reload --port 8000
```

API docs available at: **http://localhost:8000/docs**

## ✅ Verify Installation

### Frontend Check
- Open http://localhost:5173
- Should see orange gradient background
- Should see "Samanvay - Multilingual Mandi Platform"

### Backend Check
- Open http://localhost:8000
- Should see JSON: `{"message": "Samanvay API", "version": "0.0.1", "status": "running"}`

## 🎯 Next Steps

1. ✅ Both servers running? Great!
2. 📖 Read the full [SETUP.md](SETUP.md) for detailed information
3. 🔨 Check [tasks.md](.kiro/specs/samanvay-mandi/tasks.md) for implementation tasks
4. 🎨 Review [design.md](.kiro/specs/samanvay-mandi/design.md) for architecture details

## 🆘 Common Issues

**Port already in use?**
```bash
# Frontend: Edit vite.config.ts, change port
# Backend: Use different port
uvicorn app.main:app --reload --port 8001
```

**Virtual environment won't activate?**
```powershell
# Windows: Enable script execution
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

**npm install fails?**
```bash
# Clear cache and retry
npm cache clean --force
npm install
```

## 📁 Project Structure

```
samanvay/
├── frontend/          # React app (Port 5173)
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
├── backend/           # FastAPI (Port 8000)
│   ├── app/
│   │   ├── main.py
│   │   └── models.py
│   └── requirements.txt
└── README.md
```

## 🎨 Theme Colors

- **Saffron**: `#f97316` (Primary buttons, gradients)
- **Green**: `#15803d` (Success, prices)
- **Navy**: `#000080` (Borders, secondary text)

---

**Jai Hind – AI for Bharat 2026** 🇮🇳
