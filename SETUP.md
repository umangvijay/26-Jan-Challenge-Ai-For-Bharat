# Samanvay Setup Guide

This guide will help you set up the Samanvay development environment.

## Prerequisites

Before you begin, ensure you have the following installed on your system:

### Required Software

1. **Node.js** (v18 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`
   - npm comes bundled with Node.js

2. **Python** (v3.9 or higher)
   - Download from: https://www.python.org/downloads/
   - Verify installation: `python --version` or `python3 --version`
   - pip comes bundled with Python

## Quick Setup

### Option 1: Automated Setup (Recommended)

#### Windows (PowerShell)
```powershell
# Setup frontend
.\setup-frontend.ps1

# Setup backend (in a new terminal)
.\setup-backend.ps1
```

#### macOS/Linux (Bash)
```bash
# Make scripts executable
chmod +x setup-frontend.sh setup-backend.sh

# Setup frontend
./setup-frontend.sh

# Setup backend (in a new terminal)
./setup-backend.sh
```

### Option 2: Manual Setup

#### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will be available at: **http://localhost:5173**

#### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   # Windows
   python -m venv venv
   
   # macOS/Linux
   python3 -m venv venv
   ```

3. Activate the virtual environment:
   ```bash
   # Windows (PowerShell)
   .\venv\Scripts\Activate.ps1
   
   # Windows (Command Prompt)
   .\venv\Scripts\activate.bat
   
   # macOS/Linux
   source venv/bin/activate
   ```

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Start the development server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

The backend API will be available at: **http://localhost:8000**

## Verification

### Frontend Verification

1. Open your browser to http://localhost:5173
2. You should see the Samanvay landing page with a saffron gradient background
3. The page should display "Samanvay - Multilingual Mandi Platform"

### Backend Verification

1. Open your browser to http://localhost:8000
2. You should see a JSON response:
   ```json
   {
     "message": "Samanvay API",
     "version": "0.0.1",
     "status": "running"
   }
   ```

3. Check the API documentation at http://localhost:8000/docs

## Development Workflow

### Running Both Servers

You'll need two terminal windows:

**Terminal 1 - Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 2 - Backend:**
```bash
cd backend
# Activate venv first (see activation commands above)
uvicorn app.main:app --reload --port 8000
```

### Available Scripts

#### Frontend Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run preview` - Preview production build

#### Backend Scripts
- `uvicorn app.main:app --reload` - Start development server with auto-reload
- `black .` - Format code with Black
- `mypy app` - Type check with mypy
- `pytest` - Run tests

## Troubleshooting

### Node.js/npm Issues

**Problem:** `npm: command not found`
- **Solution:** Install Node.js from https://nodejs.org/

**Problem:** Permission errors during `npm install`
- **Solution:** Don't use `sudo`. If issues persist, clear npm cache: `npm cache clean --force`

### Python/pip Issues

**Problem:** `python: command not found`
- **Solution:** Install Python from https://www.python.org/downloads/
- On some systems, use `python3` instead of `python`

**Problem:** Virtual environment activation fails
- **Solution (Windows):** You may need to enable script execution:
  ```powershell
  Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
  ```

**Problem:** `pip: command not found`
- **Solution:** Ensure pip is installed: `python -m ensurepip --upgrade`

### Port Already in Use

**Problem:** Port 5173 or 8000 is already in use
- **Solution:** 
  - Find and kill the process using the port
  - Or change the port in the configuration:
    - Frontend: Edit `vite.config.ts` and change the `server.port` value
    - Backend: Use `--port` flag: `uvicorn app.main:app --reload --port 8001`

### CORS Issues

**Problem:** Frontend can't connect to backend
- **Solution:** Ensure backend CORS is configured correctly in `backend/app/main.py`
- The `allow_origins` should include `http://localhost:5173`

## Next Steps

After successful setup:

1. Review the project structure in `README.md`
2. Check the implementation tasks in `.kiro/specs/samanvay-mandi/tasks.md`
3. Start implementing features according to the task list

## Getting Help

If you encounter issues not covered here:

1. Check the error messages carefully
2. Ensure all prerequisites are installed correctly
3. Verify you're in the correct directory
4. Make sure virtual environment is activated (for backend)
5. Check that both servers are running on the correct ports

## Project Structure

```
samanvay/
├── frontend/              # React + Vite frontend
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── hooks/        # Custom hooks
│   │   ├── services/     # API clients
│   │   ├── utils/        # Utility functions
│   │   ├── App.tsx       # Main app component
│   │   └── main.tsx      # Entry point
│   ├── package.json      # Dependencies
│   └── vite.config.ts    # Vite configuration
├── backend/              # FastAPI backend
│   ├── app/
│   │   ├── main.py       # FastAPI app
│   │   ├── models.py     # Pydantic models
│   │   └── services/     # Business logic
│   ├── requirements.txt  # Python dependencies
│   └── venv/            # Virtual environment (created during setup)
└── README.md            # Project overview
```

Happy coding! 🚀 Jai Hind!
