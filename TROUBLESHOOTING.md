# 🔧 Troubleshooting Guide

## Issue: Browser Shows "This site can't be reached"

### Solution 1: Wait Longer
The servers take 15-20 seconds to start. Wait and then refresh the page (F5).

### Solution 2: Manually Open Browser
1. Double-click `START.bat`
2. Wait 20 seconds
3. Manually open: http://localhost:5173

### Solution 3: Check if Servers are Running
```bash
netstat -ano | findstr ":8000 :5173"
```

You should see:
```
TCP    0.0.0.0:5173    ...    LISTENING
TCP    0.0.0.0:8000    ...    LISTENING
```

If not, the servers didn't start. Check the command windows for errors.

---

## Issue: Command Windows Close Immediately

### Solution: Check Python Path
Edit `START.bat` and verify the Python path:
```
D:\envs\myenv\Scripts\python.exe
```

If your Python is elsewhere, update the path.

---

## Issue: "npm is not recognized"

### Solution: Install Node.js
1. Download from: https://nodejs.org/
2. Install it
3. Restart your computer
4. Try again

---

## Issue: Port Already in Use

### Solution: Kill Existing Process
```bash
# Find what's using the port
netstat -ano | findstr ":5173"
netstat -ano | findstr ":8000"

# Kill the process (replace XXXX with PID from above)
taskkill /PID XXXX /F
```

---

## Quick Test

### Test if Backend is Running:
Open: http://localhost:8000/docs

You should see the API documentation page.

### Test if Frontend is Running:
Open: http://localhost:5173

You should see the Samanvay dashboard.

---

## Still Not Working?

### Manual Start (Guaranteed to Work):

**Terminal 1 - Backend:**
```bash
cd backend
D:\envs\myenv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Wait for: "Application startup complete"

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Wait for: "Local: http://localhost:5173/"

Then open: http://localhost:5173

---

## Contact

If nothing works, check:
1. Python is installed: `python --version`
2. Node.js is installed: `node --version`
3. Dependencies are installed:
   - Backend: `cd backend && D:\envs\myenv\Scripts\pip list`
   - Frontend: `cd frontend && npm list`
