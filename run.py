#!/usr/bin/env python3
"""
Samanvay Launcher - Simple Python Script to Start Everything
Just run: python run.py
"""

import subprocess
import time
import webbrowser
import sys
import os

def print_header():
    print("\n" + "="*50)
    print("   🇮🇳 Samanvay Mandi Platform Launcher")
    print("="*50 + "\n")

def start_backend():
    print("🚀 Starting Backend Server...")
    backend_cmd = [
        r"D:\envs\myenv\Scripts\python.exe",
        "-m", "uvicorn",
        "app.main:app",
        "--reload",
        "--host", "0.0.0.0",
        "--port", "8000"
    ]
    
    # Start backend in new window
    if sys.platform == "win32":
        subprocess.Popen(
            ["start", "cmd", "/k"] + backend_cmd,
            shell=True,
            cwd="backend"
        )
    else:
        subprocess.Popen(backend_cmd, cwd="backend")
    
    print("   ✅ Backend starting on http://localhost:8000")

def start_frontend():
    print("\n🚀 Starting Frontend Server...")
    frontend_cmd = ["npm", "run", "dev"]
    
    # Start frontend in new window
    if sys.platform == "win32":
        subprocess.Popen(
            ["start", "cmd", "/k"] + frontend_cmd,
            shell=True,
            cwd="frontend"
        )
    else:
        subprocess.Popen(frontend_cmd, cwd="frontend")
    
    print("   ✅ Frontend starting on http://localhost:5173")

def open_browser():
    print("\n🌐 Opening browser...")
    time.sleep(3)  # Wait for servers to start
    
    # Open frontend
    webbrowser.open("http://localhost:5173")
    print("   ✅ Opened http://localhost:5173")
    
    time.sleep(1)
    
    # Open API docs
    webbrowser.open("http://localhost:8000/docs")
    print("   ✅ Opened http://localhost:8000/docs")

def main():
    print_header()
    
    # Check if we're in the right directory
    if not os.path.exists("backend") or not os.path.exists("frontend"):
        print("❌ Error: Please run this script from the project root directory")
        print("   (The directory containing 'backend' and 'frontend' folders)")
        sys.exit(1)
    
    try:
        # Start servers
        start_backend()
        time.sleep(5)  # Wait for backend to initialize
        
        start_frontend()
        time.sleep(8)  # Wait for frontend to initialize
        
        # Open browser
        open_browser()
        
        # Success message
        print("\n" + "="*50)
        print("   ✅ Samanvay is Running!")
        print("="*50)
        print("\n📱 Access URLs:")
        print("   Frontend:  http://localhost:5173")
        print("   Backend:   http://localhost:8000")
        print("   API Docs:  http://localhost:8000/docs")
        print("\n💡 Two command windows are running the servers.")
        print("   Close those windows to stop the servers.")
        print("\n🇮🇳 Jai Hind - AI for Bharat 2026!\n")
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        print("   Please check if all dependencies are installed.")
        sys.exit(1)

if __name__ == "__main__":
    main()
