# Samanvay - Multilingual Mandi Platform

A Progressive Web App enabling real-time multilingual negotiation between farmers and traders in Indian agricultural markets.

## 🚀 How to Run

### Quick Start
1. Open VS Code terminal: `Ctrl + ``
2. Run: `.\run-simple.ps1`
3. Open browser: **http://localhost:5173**

Two PowerShell windows will open (backend + frontend). Close them to stop.

**Note**: The app will work even if the backend fails to start - it uses mock translations as a fallback.

### Alternative: Run in VS Code Terminal
Open 2 terminals in VS Code:
- Terminal 1: `.\run-backend.ps1`
- Terminal 2: `.\run-frontend.ps1`

Then open: **http://localhost:5173**

---

## Prerequisites

- **Node.js** (v18+) - [Download](https://nodejs.org/)
- **Python** (v3.9+) - [Download](https://www.python.org/downloads/)

---

## Project Structure

```
samanvay/
├── frontend/          # React + Vite + TypeScript
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── types/
│   └── package.json
├── backend/           # FastAPI + Python
│   ├── app/
│   │   ├── main.py
│   │   ├── models.py
│   │   └── services/
│   └── requirements.txt
└── README.md
```

---

## Features

- **Two Purchase Options**:
  - **Buy Now**: Purchase directly without negotiation
  - **Start Negotiation**: Negotiate price before purchase
- Real-time speech-to-text and text-to-speech
- Multilingual translation (Hindi, English, Tamil, Marathi, Bengali)
- Market rate display
- Smart reply suggestions
- Deal celebration effects
- Complete Purchase button after negotiation
- Offline support (PWA)
- Responsive design

---

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Framer Motion, Axios
- **Backend**: Python, FastAPI, Pydantic
- **Testing**: Vitest, fast-check (property-based testing), Pytest, Hypothesis

---

## Theme

Republic Day themed colors:
- **Saffron**: `#f97316` (orange-500/600)
- **Green**: `#15803d` (green-700)
- **Navy Blue**: `#000080`

---

## Troubleshooting

### "npm is not recognized"
- Install Node.js from https://nodejs.org/
- Restart VS Code

### "python is not recognized"
- Try `python3` or `py` instead
- Edit `run-backend.ps1` and change `python` to `python3`

### White screen in browser
- Wait 10 seconds for servers to start
- Refresh the page (F5)
- Check both PowerShell windows are running

### No reply when typing messages
- Make sure backend is running (check PowerShell window)
- Look for "Application startup complete" message
- Check browser console for errors (F12)

---

## URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

---

Built for Republic Day Hackathon 2026 - "Digital Swaraj"
