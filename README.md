# Samanvay - Multilingual Mandi Platform

A Progressive Web App enabling real-time multilingual negotiation between farmers and traders in Indian agricultural markets.

## Prerequisites

Before setting up the project, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **Python** (v3.9 or higher) - [Download](https://www.python.org/downloads/)
- **npm** (comes with Node.js)
- **pip** (comes with Python)

## Project Structure

```
samanvay/
├── frontend/          # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
├── backend/           # FastAPI backend
│   ├── app/
│   │   ├── main.py
│   │   ├── models.py
│   │   └── services/
│   ├── requirements.txt
│   └── venv/
└── README.md
```

## Setup Instructions

### Frontend Setup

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

The frontend will be available at `http://localhost:5173`

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   - Windows: `venv\Scripts\activate`
   - macOS/Linux: `source venv/bin/activate`

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Start the FastAPI server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

The backend API will be available at `http://localhost:8000`

## Development

- Frontend runs on port 5173 (Vite default)
- Backend runs on port 8000 (FastAPI)
- CORS is configured to allow communication between frontend and backend

## Theme

The application uses Republic Day themed colors:
- **Saffron**: `#f97316` (orange-500/600)
- **Green**: `#15803d` (green-700)
- **Navy Blue**: `#000080`

## Features

- Real-time speech-to-text and text-to-speech
- Multilingual translation (Hindi, English, Tamil, Marathi, Bengali)
- Market rate display
- Smart reply suggestions
- Deal celebration effects
- Offline support (PWA)
- Responsive design

## License

Built for Republic Day Hackathon 2026 - "Digital Swaraj"
