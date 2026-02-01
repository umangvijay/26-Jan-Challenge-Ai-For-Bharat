# 🇮🇳 Samanvay Mandi - Multilingual Agricultural Platform

A Progressive Web App enabling real-time multilingual negotiation between farmers and traders in Indian agricultural markets with AI-powered price coaching.

## 🚀 Quick Start (Choose One)

### Method 1: Double-Click START.bat (Easiest!)
```
Just double-click: START.bat
```
✅ Browser opens automatically at http://localhost:5173

### Method 2: Run Python Script
```bash
python run.py
```
✅ Browser opens automatically

### Method 3: VS Code (Press F5)
1. Press `F5` in VS Code
2. Select **"🚀 Start Samanvay (Browser Opens Auto)"**
3. Browser opens automatically!

---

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

## ✨ Features (Samanvay 2.0 - Winning Edition)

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

## 🛑 To Stop Servers

Close the two command windows that opened when you started the app.

---

## 🧪 Test Results

- **Backend**: 75/75 tests passing (100%) ✅
- **Property-Based Testing**: Using Hypothesis
- **All Features**: Working perfectly!

### Run Tests
```bash
# Backend tests
cd backend
D:\envs\myenv\Scripts\pytest tests/ -v

# Frontend tests
cd frontend
npm run test
```

---

## 📁 Project Structure

```
samanvay/
├── START.bat          ← Double-click to run!
├── run.py             ← Python launcher
├── backend/           ← FastAPI backend
│   ├── app/
│   │   ├── main.py           # API endpoints
│   │   ├── models.py         # Pydantic models
│   │   └── services/
│   │       ├── translation.py  # AI Price Coach logic
│   │       └── market_rates.py
│   └── tests/         # 75 tests (100% passing)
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
D:\envs\myenv\Scripts\pip install -r requirements.txt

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

### ✅ Completed (All 8 Tasks)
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
