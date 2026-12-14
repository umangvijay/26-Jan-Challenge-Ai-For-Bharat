# 🇮🇳 Samanvay Mandi - Multilingual Agricultural Platform

A Progressive Web App enabling real-time multilingual negotiation between farmers and traders in Indian agricultural markets with AI-powered price coaching.

## Run locally

Use Python and Node.js with npm. Start the backend and frontend in separate terminals, each beginning at the repository root. The commands below use a POSIX shell.

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

On Windows, activate the environment with `.venv\Scripts\Activate.ps1` in PowerShell.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Use the URL printed by Vite. The [Python launcher](run.py) references a machine-specific Windows interpreter path. Starting the services separately avoids that requirement.

## 🌐 Access URLs

- **Frontend**: http://localhost:5173 (Main App)
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

---

## 🎮 How to Use

1. **Dashboard**: Select role (Farmer/Trader), product, quantity, languages
2. **Click "Detect My Location"** 📍 - Auto-detects your mandi
3. **Start Negotiation** - Enter the negotiation room
4. **Type "40 rupees"** - AI Price Coach appears with suggestions! 🤖
5. **Say "deal pakki"** - Complete deal and get WhatsApp Invoice! 📄

---

## ✨ Features (Samanvay 2.0)

### Smart Features
- 🤖 **AI Price Coach** - Real-time price analysis with confidence meter
  - Compares your offer vs market rate
  - Suggests optimal pricing
  - 85-98% confidence scoring

### Language Support
- 🗣️ **7 Languages**: Hindi, English, Tamil, Marathi, Bengali, **Bhojpuri**, **Haryanvi**
- 🎤 **Voice Input/Output** with wave animation
- 📱 **Speech-to-Text & Text-to-Speech**

### Viral Features
- 📄 **WhatsApp Invoice** - Share deals instantly
- 🎉 **Confetti Celebration** on deal completion
- 📍 **Location Auto-Detect** - Mock mandi detection

### UI/UX
- ✨ **Glassmorphism Design** - Modern frosted glass effects
- 🎨 **Republic Day Theme** - Saffron, Green, Navy colors
- 📱 **Mobile Responsive** - Works on Galaxy Fold, iPhone SE, tablets, desktop
- 🔄 **Ashoka Chakra Loader** - Custom loading animation

---

## Running tests

Use Ctrl+C in each terminal to stop the development servers. In the backend terminal, keep the virtual environment active and run `python -m pytest tests/ -v`. The test suite includes property-based checks using Hypothesis. In the frontend terminal run `npm run test` for Vitest.

## 📁 Project Structure

```
samanvay/
├── START.bat          ← Windows launcher
├── run.py             ← Python launcher
├── backend/           ← FastAPI backend
│   ├── app/
│   │   ├── main.py           # API endpoints
│   │   ├── models.py         # Pydantic models
│   │   └── services/
│   │       ├── translation.py  # AI Price Coach logic
│   │       └── market_rates.py
│   └── tests/         # Backend test suite
└── frontend/          ← React + Vite frontend
    ├── src/
    │   ├── components/
    │   │   ├── AiCoachWidget.tsx    # AI Price Coach UI
    │   │   ├── WhatsAppInvoice.tsx  # Invoice sharing
    │   │   ├── VoiceWave.tsx        # Voice animation
    │   │   └── Dashboard.tsx        # Main dashboard
    │   ├── hooks/
    │   │   ├── useSpeechRecognition.ts
    │   │   └── useSpeechSynthesis.ts
    │   └── services/
    │       └── api.ts           # Backend integration
    └── package.json
```

---

## 🆘 Troubleshooting

### Port Already in Use
```bash
# Check what's using the port
netstat -ano | findstr :8000
netstat -ano | findstr :5173

# Kill the process (replace XXXX with PID)
taskkill /PID XXXX /F
```

### Servers Not Starting
```bash
# Verify installations
python --version  # Should be 3.12+
node --version    # Should be 18+

# Reinstall dependencies
cd backend
python -m pip install -r requirements.txt

cd frontend
npm install
```

### Browser Doesn't Open
Manually open: http://localhost:5173

---

## 🔧 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** - Fast build tool
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Animations
- **Axios** - HTTP client
- **Vitest** - Testing framework
- **fast-check** - Property-based testing

### Backend
- **FastAPI** - Modern Python web framework
- **Pydantic** - Data validation
- **Uvicorn** - ASGI server
- **Pytest** - Testing framework
- **Hypothesis** - Property-based testing

---

## 🎨 Design Theme

Republic Day themed colors:
- **Saffron**: `#f97316` (orange-500/600)
- **Green**: `#15803d` (green-700)
- **Navy Blue**: `#000080`
- **Glassmorphism**: Frosted glass effects with backdrop blur

---

## 📊 Implementation Status

### Project checklist
- [x] Project setup with dependencies
- [x] Backend API with AI Price Coach
- [x] Bhojpuri & Haryanvi language support
- [x] Frontend components with glassmorphism
- [x] Voice wave animation
- [x] Location auto-detect
- [x] AI Coach popup widget
- [x] WhatsApp invoice sharing
- [x] Mobile responsive design
- [x] Final polish & testing

---

## 🇮🇳 Built For

**Republic Day Hackathon 2026 - "Digital Swaraj"**

**AI for Bharat 2026** - Empowering farmers with AI! 🚜🤖

**Jai Hind!** 🇮🇳
