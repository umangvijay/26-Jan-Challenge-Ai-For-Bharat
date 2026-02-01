# 🇮🇳 Samanvay Mandi - Complete User Guide

## Quick Start

### Starting the Application
```bash
START.bat
```
Wait 25 seconds, browser opens automatically at `http://localhost:5173`

### Stopping the Application
```bash
STOP.bat
```

---

## Features Overview

### 1. 🎤 Voice Input (Speech Recognition)
- Press and hold mic button to speak
- Release to stop recording
- Supports multiple Indian languages
- AI transcription indicator shows when listening

### 2. 🤖 AI Price Coach
- Appears when you mention a price
- Compares your price to market rates
- Gives smart suggestions (Good Deal / Too High / Too Low)
- Auto-dismisses after 10 seconds

### 3. 📄 WhatsApp Invoice
- Appears after completing purchase
- Shows full invoice with all details
- Share directly on WhatsApp
- Includes product, quantity, rate, total

### 4. 💳 Payment Methods
- Cash payment (traditional)
- UPI payment (digital)
- Card payment (credit/debit)
- Select on Dashboard before starting

### 5. 📊 Automatic Market Rates
- Fetches today's market rates
- Uses as fallback if no price negotiated
- Shows price comparison
- Never shows ₹0.00 anymore

### 6. 🌍 Multiple Languages
- English, Hindi, Tamil, Marathi, Bengali
- Bhojpuri, Haryanvi (new!)
- Real-time translation
- Voice input in any language

---

## Complete Workflow

### Step 1: Dashboard Configuration
1. Select your role (Farmer or Trader)
2. Choose product (Onion, Potato, Wheat, Rice, Tomato)
3. Enter quantity in Kg
4. Select your language
5. Select other person's language
6. Choose payment method
7. Optionally detect location
8. Click "Start Negotiation"

### Step 2: Negotiation Room

**Option A: With Price Negotiation**
```
1. Type or speak: "40 rupees"
2. AI Coach appears with market comparison
3. Continue negotiating
4. Type: "deal pakki"
5. Confetti plays (celebration)
6. Click "Complete Purchase"
7. See comparison popup
8. Click OK
9. Invoice appears with your price
```

**Option B: Without Price Negotiation**
```
1. Chat without mentioning price
2. Type: "deal pakki"
3. Confetti plays
4. Click "Complete Purchase"
5. See "Using Market Rate" popup
6. Click OK
7. Invoice appears with market rate
```

### Step 3: Invoice & Sharing
1. Full invoice displays on screen
2. Shows: Product, Quantity, Rate, Total, Role, Status
3. Click "Share Invoice on WhatsApp"
4. WhatsApp opens with pre-filled message
5. Send to anyone!

---

## Market Rates (Today)

| Product | Rate/kg |
|---------|---------|
| Onion   | ₹45     |
| Potato  | ₹20     |
| Wheat   | ₹25     |
| Rice    | ₹40     |
| Tomato  | ₹35     |

*Rates vary ±5% for realism*

---

## Price Comparison Examples

### Great Deal (Below Market)
```
✅ Great Deal!

Your Price: ₹18/kg
Market Rate: ₹20/kg
Difference: -10%

You saved money!
```

### Fair Price (At Market)
```
✓ Fair Price

Your Price: ₹20/kg
Market Rate: ₹20/kg
Difference: 0%

Standard market rate
```

### Above Market
```
⚠️ Above Market

Your Price: ₹25/kg
Market Rate: ₹20/kg
Difference: +25%

Consider negotiating lower
```

---

## Testing Guide

### Test 1: Complete Workflow
1. Start negotiation with Potato
2. Type: "18 rupees"
3. See AI Coach suggestion
4. Type: "deal pakki"
5. See confetti
6. Click "Complete Purchase"
7. See "Great Deal! -10%" popup
8. Click OK
9. See invoice with ₹18/kg, Total ₹89.64
10. Share on WhatsApp

### Test 2: Market Rate Fallback
1. Start negotiation with Potato
2. Don't type any price
3. Click "Complete Purchase"
4. See "Using Market Rate ₹20/kg"
5. Click OK
6. See invoice with ₹20/kg, Total ₹99.60

### Test 3: Voice Input
1. Start negotiation
2. Press and hold mic button
3. Speak: "forty rupees"
4. Release mic button
5. See text appear
6. AI Coach appears
7. Continue with purchase

### Test 4: Different Languages
1. Select Hindi as your language
2. Select Tamil as their language
3. Type in Hindi
4. See translation in Tamil
5. Complete purchase

---

## Troubleshooting

### Blank Page
**Solution**: Press **Ctrl + Shift + R** (hard refresh)

### "Failed to load API definition"
**Solution**: 
1. Run `STOP.bat`
2. Wait 5 seconds
3. Run `START.bat`
4. Wait 25 seconds

### Speech Recognition Not Working
**Solution**:
- Allow microphone permission in browser
- Use Chrome or Edge (best support)
- Check microphone is working

### Invoice Shows ₹0.00
**Solution**: Hard refresh browser (Ctrl + Shift + R)

### AI Coach Not Appearing
**Solution**: Type a price with number (e.g., "40 rupees")

### WhatsApp Invoice Not Showing
**Solution**: 
1. Type a price first
2. Click "Complete Purchase"
3. Scroll down to see invoice

---

## Tips & Tricks

### 💡 Negotiation Tips
1. Check AI Coach suggestions
2. Negotiate below market rate for savings
3. Use voice input for faster communication
4. Say "deal pakki" to celebrate agreement

### 💡 Best Practices
1. Always mention a price for better deals
2. Compare with market rate before agreeing
3. Use your preferred language
4. Share invoice for record keeping

### 💡 Price Formats
All these work:
- "40 rupees"
- "₹50"
- "45 per kg"
- "I want 60"
- "50 rupees per kg"

---

## Keyboard Shortcuts

- **Ctrl + Shift + R**: Hard refresh (clears cache)
- **Enter**: Send message
- **F12**: Open developer tools (for debugging)

---

## File Structure

### Essential Files
- `START.bat` - Start servers
- `STOP.bat` - Stop servers
- `README.md` - Project overview
- `run.py` - Python launcher script

### Documentation
- `USER_GUIDE.md` - This file
- `FEATURES_GUIDE.md` - Detailed features
- `IMPROVEMENTS.md` - Future enhancements
- `TROUBLESHOOTING.md` - Common issues
- `QUICK_TEST.txt` - Quick testing steps
- `MARKET_RATE_FEATURE.txt` - Market rate details
- `FINAL_WORKFLOW.txt` - Complete workflow

### Code
- `backend/` - Python FastAPI backend
- `frontend/` - React TypeScript frontend

---

## Support

### Common Issues
1. **Servers not starting**: Check Python and Node.js installed
2. **Port already in use**: Run `STOP.bat` first
3. **Browser cache**: Always hard refresh after updates
4. **API errors**: Check backend is running on port 8000

### Getting Help
1. Check `TROUBLESHOOTING.md`
2. Check `FEATURES_GUIDE.md`
3. Review error messages in browser console (F12)

---

## Version Information

**Version**: Samanvay 2.0 (Winning Edition)
**Release**: Republic Day 2026 Special
**Theme**: Digital Swaraj - AI for Bharat

---

## Credits

🇮🇳 **Jai Hind - AI for Bharat 2026**

Empowering farmers and traders with AI-powered multilingual communication.

---

*For detailed feature documentation, see `FEATURES_GUIDE.md`*
*For troubleshooting, see `TROUBLESHOOTING.md`*
*For quick testing, see `QUICK_TEST.txt`*
