# Implementation Plan: Samanvay 2.0 (Winning Edition)

## Overview

This plan upgrades Samanvay from a basic MVP to a competitive "AI for Bharat" winner. It focuses on "Smart" features (Price Coach) and "Viral" features (WhatsApp Share), alongside the core Multilingual Mandi logic.

## Tasks

- [x] 1. Set up project structure and development environment
  - [x] Create React + Vite frontend and FastAPI backend
  - [x] Configure Tailwind with "Digital Swaraj" theme (Saffron/Green/Navy)
  - [x] Install dependencies: `framer-motion`, `lucide-react`, `react-confetti`, `axios`
  - [x] **NEW:** Install `html2canvas` and `jspdf` (for Invoice generation)

- [x] 2. Implement Backend API (Smart Logic)
  - [x] 2.1 Setup FastAPI with CORS
  - [x] 2.2 Implement POST `/negotiate` (Translation + Sentiment)
  - [x] **2.3 UPGRADE: Add "AI Price Coach" Logic**
    - Update `NegotiateResponse` to include `suggestion_text` (e.g., "Ask for ₹2 higher").
    - Logic: If Buyer offer < Market Rate, suggest "Reject". If Buyer offer > Market Rate, suggest "Accept".
  - [x] **2.4 UPGRADE: Expand Language Support**
    - Add `bh` (Bhojpuri) and `hr` (Haryanvi) to supported language codes.
    - Update mock dictionary to include basic Bhojpuri phrases (e.g., "Ka haal ba?").
  - [x] 2.5 Implement GET `/market-rates` with random fluctuation

- [x] 3. Frontend Core Components
  - [x] 3.1 AshokaChakraLoader (Custom CSS animation)
  - [x] 3.2 ThemeFooter (Preamble snippet)
  - [x] 3.3 Axios Service with Interceptors

- [x] 4. Advanced Web Speech Hooks
  - [x] 4.1 useSpeechRecognition
  - [x] **4.2 UPGRADE: Add "Audio Visualizer" State**
    - Expose `audioVolume` or `isSpeaking` state to drive a CSS wave animation.
  - [x] 4.3 useSpeechSynthesis (TTS)

- [x] 5. The "Smart" Dashboard
  - [x] 5.1 Role Toggle & Product Grid
  - [x] 5.2 Market Rate Ticker (Green text)
  - [x] **5.3 UPGRADE: "My Location" Auto-Detect**
    - Add a "Detect Location" button that fills a mock location (e.g., "Nashik Mandi").

- [x] 6. The Negotiation Room (The "Wow" Factor)
  - [x] 6.1 Message Bubbles with Flip Animation
  - [x] **6.2 UPGRADE: "AI Coach" Popup**
    - Create a distinct UI card that appears when the backend sends a `suggestion`.
    - Style: "Yellow/Warning" style (e.g., "💡 AI Tip: Market price is ₹45").
  - [x] **6.3 UPGRADE: Voice Wave Animation**
    - Replace static Mic button with a pulsing ring animation when recording.
  - [x] 6.4 Smart Reply Chips ("Isse kam nahi hoga")

- [x] 7. Deal & Viral Features
  - [x] 7.1 Confetti Logic
  - [x] **7.2 UPGRADE: The "WhatsApp Invoice"**
    - Create a `generateInvoice()` function.
    - On "Deal Pakki", show a modal: "Deal Signed! 📄".
    - Button: "Share on WhatsApp" (Links to `wa.me/?text=I sold 50kg Onion...`).

- [x] 8. Final Polish
  - [x] 8.1 Verify Bhojpuri translation works in mock mode.
  - [x] 8.2 Test the "AI Coach" tips appear during negotiation.
  - [x] 8.3 Mobile Responsiveness check (Galaxy Fold / iPhone SE sizes).

## Notes

- **Priority:** Focus on "AI Coach" (2.3) and "WhatsApp Share" (7.2) as differentiators
- **Demo Flow:** Dashboard → Select Product → Negotiate → AI Coach appears → Deal → WhatsApp Share
- All existing features from v1.0 are preserved and enhanced
- Republic Day theme should be consistently applied throughout the UI
