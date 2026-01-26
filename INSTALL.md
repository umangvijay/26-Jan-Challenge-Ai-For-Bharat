# Installation Guide - Samanvay

## Prerequisites

You need to install these before running the project:

### 1. Install Node.js (for Frontend)

**Download and install Node.js v18 or higher:**
- Visit: https://nodejs.org/
- Download the LTS version (recommended)
- Run the installer and follow the instructions
- Restart your terminal/PowerShell after installation

**Verify installation:**
```powershell
node --version
npm --version
```

### 2. Python is Already Installed

Your Python is working (you successfully installed backend dependencies).

## Setup Steps

### Step 1: Install Frontend Dependencies

```powershell
cd frontend
npm install
cd ..
```

### Step 2: Run the Application

```powershell
.\start.ps1
```

This will start:
- Backend API at http://localhost:8000
- Frontend UI at http://localhost:5173

## Troubleshooting

### If npm is not recognized
- Make sure Node.js is installed
- Restart your terminal/PowerShell
- Check if Node.js is in your PATH

### If Python is not recognized
- Use `python3` instead of `python`
- Or use `py` command on Windows

## Quick Start (After Installing Node.js)

```powershell
# Install frontend dependencies
cd frontend
npm install
cd ..

# Start both servers
.\start.ps1
```

Visit http://localhost:5173 in your browser!
