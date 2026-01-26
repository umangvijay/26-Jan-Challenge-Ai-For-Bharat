# Design Document: Samanvay - Multilingual Mandi Platform

## Overview

Samanvay is a Progressive Web App that enables real-time multilingual negotiation between farmers and traders in Indian agricultural markets. The system architecture follows a client-server model with a React-based frontend communicating with a FastAPI backend. The application leverages browser-native Web Speech API for speech recognition and synthesis, eliminating external API dependencies and ensuring low latency.

The design emphasizes simplicity, performance, and cultural relevance through Republic Day themed UI elements. The architecture supports offline-first capabilities through service workers and provides graceful degradation when network connectivity is limited.

## Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Browser (Client)                         │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              React Application (Vite)                   │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │ │
│  │  │  Dashboard   │  │ Negotiation  │  │   Shared     │ │ │
│  │  │  Component   │  │    Room      │  │  Components  │ │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘ │ │
│  │  ┌──────────────────────────────────────────────────┐ │ │
│  │  │         State Management (React Context)          │ │ │
│  │  └──────────────────────────────────────────────────┘ │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │ │
│  │  │ Web Speech   │  │   API Client │  │   Service    │ │ │
│  │  │   Hooks      │  │   (Axios)    │  │   Worker     │ │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘ │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP/REST
                            ▼
┌─────────────────────────────────────────────────────────────┐
│              FastAPI Backend (localhost:8000)                │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                    API Endpoints                        │ │
│  │  ┌──────────────┐  ┌──────────────┐                   │ │
│  │  │ POST         │  │ GET          │                   │ │
│  │  │ /negotiate   │  │ /market-rates│                   │ │
│  │  └──────────────┘  └──────────────┘                   │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              Business Logic Layer                       │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │ │
│  │  │ Translation  │  │  Sentiment   │  │   Market     │ │ │
│  │  │   Service    │  │   Analysis   │  │   Rates      │ │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘ │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack

**Frontend:**
- React 18+ with Vite for fast development and optimized builds
- Tailwind CSS for utility-first styling with Republic Day theme
- Framer Motion for declarative animations
- Lucide React for consistent iconography
- react-confetti for celebration effects
- Axios for HTTP client with interceptors

**Backend:**
- FastAPI for high-performance async API endpoints
- Pydantic for request/response validation
- CORS middleware for cross-origin requests
- Mock translation service (extensible to real translation APIs)

**Browser APIs:**
- Web Speech API (SpeechRecognition) for STT
- Web Speech API (SpeechSynthesis) for TTS
- Service Worker API for PWA capabilities
- LocalStorage for offline data persistence

### Communication Flow

1. **User Input Flow:**
   - User speaks → Web Speech API → Text transcription → React state
   - User types → Input field → React state
   - User clicks smart reply → Predefined text → React state

2. **Translation Flow:**
   - Message text + languages → POST /negotiate → Backend translation
   - Backend response → React state → UI update with translated text
   - Celebration flag → Trigger confetti animation

3. **TTS Flow:**
   - User clicks speaker icon → Extract translated text
   - window.speechSynthesis.speak() → Audio output
   - Visual feedback during playback

## Components and Interfaces

### Frontend Components

#### 1. App Component (Root)
**Responsibility:** Application shell, routing, global state provider

**State:**
```typescript
interface AppState {
  currentView: 'dashboard' | 'negotiation';
  sessionConfig: SessionConfig | null;
}

interface SessionConfig {
  role: 'farmer' | 'trader';
  product: Product;
  quantity: number;
  myLanguage: Language;
  theirLanguage: Language;
}
```

**Methods:**
- `startNegotiation(config: SessionConfig): void` - Navigate to negotiation room
- `resetSession(): void` - Return to dashboard

#### 2. Dashboard Component
**Responsibility:** Initial configuration interface

**Props:**
```typescript
interface DashboardProps {
  onStartNegotiation: (config: SessionConfig) => void;
}
```

**State:**
```typescript
interface DashboardState {
  selectedRole: 'farmer' | 'trader';
  selectedProduct: Product | null;
  quantity: number;
  myLanguage: Language;
  theirLanguage: Language;
  marketRates: Record<Product, number>;
  isLoadingRates: boolean;
}
```

**Sub-components:**
- `RoleToggle` - Binary toggle for farmer/trader selection
- `ProductGrid` - Grid of product cards with icons
- `QuantityInput` - Numeric input with validation
- `LanguageSelector` - Dropdown for language selection
- `MarketRateTicker` - Scrolling display of current rates

#### 3. NegotiationRoom Component
**Responsibility:** Main chat interface for multilingual communication

**Props:**
```typescript
interface NegotiationRoomProps {
  sessionConfig: SessionConfig;
  onEndSession: () => void;
}
```

**State:**
```typescript
interface NegotiationRoomState {
  messages: Message[];
  inputText: string;
  isRecording: boolean;
  isSending: boolean;
  showCelebration: boolean;
}

interface Message {
  id: string;
  originalText: string;
  translatedText: string;
  sender: 'user' | 'other';
  timestamp: Date;
  sentimentScore?: number;
}
```

**Sub-components:**
- `MessageBubble` - Individual message display with flip animation
- `SpeechButton` - Microphone button with recording state
- `SpeakerIcon` - TTS trigger button
- `SmartReplyBar` - Quick action buttons
- `ChatInput` - Text input with send button

#### 4. Custom Hooks

**useSpeechRecognition:**
```typescript
interface UseSpeechRecognitionReturn {
  isListening: boolean;
  transcript: string;
  startListening: (language: Language) => void;
  stopListening: () => void;
  error: Error | null;
}

function useSpeechRecognition(): UseSpeechRecognitionReturn;
```

**Implementation:**
- Wraps Web Speech API SpeechRecognition
- Handles browser compatibility checks
- Manages recognition lifecycle
- Provides error handling

**useSpeechSynthesis:**
```typescript
interface UseSpeechSynthesisReturn {
  isSpeaking: boolean;
  speak: (text: string, language: Language) => void;
  stop: () => void;
  error: Error | null;
}

function useSpeechSynthesis(): UseSpeechSynthesisReturn;
```

**Implementation:**
- Wraps window.speechSynthesis API
- Selects appropriate voice for language
- Manages playback state
- Handles voice loading and errors

**useMarketRates:**
```typescript
interface UseMarketRatesReturn {
  rates: Record<Product, number>;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

function useMarketRates(): UseMarketRatesReturn;
```

**Implementation:**
- Fetches rates from GET /market-rates
- Caches rates in localStorage
- Provides fallback to cached data on error
- Auto-refreshes every 5 minutes

#### 5. Shared Components

**AshokaChakraLoader:**
```typescript
interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
}
```
- Custom CSS animation with 24 spokes
- Blue color (#000080)
- Rotation animation

**ThemeFooter:**
- Static component with patriotic text
- Faded Preamble snippet background
- "Jai Hind – AI for Bharat 2026" text

### Backend API Interfaces

#### POST /negotiate

**Request:**
```python
class NegotiateRequest(BaseModel):
    text: str
    source_lang: str  # 'hi', 'en', 'ta', 'mr', 'bn'
    target_lang: str
```

**Response:**
```python
class NegotiateResponse(BaseModel):
    translated_text: str
    sentiment_score: float  # -1.0 to 1.0
    celebration_flag: bool
```

**Logic:**
1. Validate input languages are supported
2. Perform mock translation (for hackathon: simple keyword mapping)
3. Analyze sentiment: check for positive keywords
4. Set celebration_flag if text contains: "Deal", "Done", "Agreed", "Pakki"
5. Return response within 2 seconds

#### GET /market-rates

**Response:**
```python
class MarketRatesResponse(BaseModel):
    rates: Dict[str, float]
    timestamp: datetime
```

**Example:**
```json
{
  "rates": {
    "Onion": 45.0,
    "Potato": 20.0,
    "Wheat": 25.0,
    "Rice": 40.0,
    "Tomato": 35.0
  },
  "timestamp": "2026-01-26T10:30:00Z"
}
```

**Logic:**
1. Return mock data with realistic price ranges
2. Add small random variation (±5%) on each request for realism
3. Include timestamp for cache validation

## Data Models

### Frontend Data Models

**Language Enum:**
```typescript
type Language = 'hi' | 'en' | 'ta' | 'mr' | 'bn';

const LANGUAGE_NAMES: Record<Language, string> = {
  hi: 'Hindi',
  en: 'English',
  ta: 'Tamil',
  mr: 'Marathi',
  bn: 'Bengali'
};

const LANGUAGE_CODES: Record<Language, string> = {
  hi: 'hi-IN',
  en: 'en-IN',
  ta: 'ta-IN',
  mr: 'mr-IN',
  bn: 'bn-IN'
};
```

**Product Enum:**
```typescript
type Product = 'Onion' | 'Potato' | 'Wheat' | 'Rice' | 'Tomato';

const PRODUCT_ICONS: Record<Product, string> = {
  Onion: 'onion-icon',
  Potato: 'potato-icon',
  Wheat: 'wheat-icon',
  Rice: 'rice-icon',
  Tomato: 'tomato-icon'
};
```

**Message Model:**
```typescript
interface Message {
  id: string;
  originalText: string;
  translatedText: string;
  sender: 'user' | 'other';
  timestamp: Date;
  sentimentScore?: number;
  isPlaying?: boolean; // TTS playback state
}
```

**SessionConfig Model:**
```typescript
interface SessionConfig {
  role: 'farmer' | 'trader';
  product: Product;
  quantity: number;
  myLanguage: Language;
  theirLanguage: Language;
}
```

### Backend Data Models

**Translation Cache:**
```python
class TranslationCache:
    """In-memory cache for translation results"""
    cache: Dict[str, str]  # key: f"{text}_{source}_{target}"
    max_size: int = 1000
    
    def get(self, text: str, source: str, target: str) -> Optional[str]:
        pass
    
    def set(self, text: str, source: str, target: str, result: str) -> None:
        pass
```

**Mock Translation Dictionary:**
```python
MOCK_TRANSLATIONS = {
    'hi_en': {
        'नमस्ते': 'Hello',
        'कितना': 'How much',
        'डील पक्की': 'Deal confirmed',
        # ... more mappings
    },
    'en_hi': {
        'Hello': 'नमस्ते',
        'How much': 'कितना',
        'Deal confirmed': 'डील पक्की',
        # ... more mappings
    },
    # ... other language pairs
}
```

### LocalStorage Schema

**Cached Market Rates:**
```typescript
interface CachedMarketRates {
  rates: Record<Product, number>;
  timestamp: number;
  expiresAt: number;
}

// Key: 'samanvay_market_rates'
```

**Session History:**
```typescript
interface SessionHistory {
  sessions: Array<{
    id: string;
    config: SessionConfig;
    messageCount: number;
    dealCompleted: boolean;
    timestamp: number;
  }>;
}

// Key: 'samanvay_session_history'
```

**Offline Message Queue:**
```typescript
interface OfflineQueue {
  messages: Array<{
    id: string;
    text: string;
    sourceLang: Language;
    targetLang: Language;
    timestamp: number;
  }>;
}

// Key: 'samanvay_offline_queue'
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property Reflection

After analyzing all acceptance criteria, I've identified several areas where properties can be consolidated:

**Consolidation Opportunities:**
1. **State Persistence (1.3, 3.5)**: Both test that configuration persists during session - can be combined into one comprehensive property
2. **Display Formatting (7.2, 7.3)**: Both test message display format - can be combined into one property about message structure
3. **Color Theming (12.1, 12.2, 12.3)**: All test color usage - can be combined into one property about theme consistency
4. **Loading States (12.4, 13.1)**: Both test loader display during API calls - redundant, keep one
5. **Error Handling Display (13.2, 13.4)**: Both test error UI - can be combined into comprehensive error handling property
6. **Animation Presence (16.2, 16.3, 16.4)**: All test that animations occur - can be combined into one property about animation application

**Properties to Keep Separate:**
- Input validation properties (2.5, 3.3) - different validation rules
- Speech API properties (5.2-5.6, 6.1-6.5) - distinct STT vs TTS behaviors
- Backend contract properties (9.2-9.4, 10.2-10.3) - different endpoints
- Offline behavior (14.3, 14.4) - sequential behaviors, not redundant

### Correctness Properties

Property 1: Role Selection Persistence
*For any* session configuration, once a role is selected, that role value should remain unchanged throughout the entire negotiation session lifecycle.
**Validates: Requirements 1.3, 3.5**

Property 2: Product Card Selection Feedback
*For any* product card in the dashboard, clicking it should result in a visual state change that distinguishes it from unselected cards.
**Validates: Requirements 2.2**

Property 3: Quantity Display Formatting
*For any* numeric quantity value entered, the displayed text should include the value followed by the "Kg" suffix.
**Validates: Requirements 2.4**

Property 4: Positive Quantity Validation
*For any* quantity input, if the value is less than or equal to zero, the system should prevent navigation to the negotiation room and display a validation error.
**Validates: Requirements 2.5**

Property 5: Language Selection Uniqueness
*For any* language configuration, if "My Language" and "Their Language" have the same value, the system should mark the configuration as invalid and prevent session start.
**Validates: Requirements 3.3**

Property 6: Translation Language Consistency
*For any* translation operation during a session, the source and target languages used should match the configured "My Language" and "Their Language" values.
**Validates: Requirements 3.4**

Property 7: Market Rate Formatting
*For any* market rate display, the rendered text should include a currency symbol, the numeric price value, and the unit "per Kg", and should be styled with green color (text-green-700).
**Validates: Requirements 4.3, 4.4**

Property 8: Market Rate Fallback
*For any* market rate fetch failure, the system should either display cached rates from localStorage or show a fallback message, never leaving the rate display empty.
**Validates: Requirements 4.5**

Property 9: Speech Recognition Activation
*For any* microphone button press-and-hold action, the Web Speech API should be activated with the configured source language, and visual feedback should indicate recording status.
**Validates: Requirements 5.2, 5.3**

Property 10: Speech-to-Text Conversion
*For any* successful speech recognition session, when the microphone button is released, the transcribed text should populate the input field.
**Validates: Requirements 5.4, 5.5**

Property 11: Speech Recognition Error Handling
*For any* speech recognition failure, the system should display an error message and keep the text input field enabled for manual entry.
**Validates: Requirements 5.6**

Property 12: Speaker Icon Presence
*For any* translated message displayed in the negotiation room, a speaker icon should be rendered as part of the message bubble.
**Validates: Requirements 6.1**

Property 13: Text-to-Speech Playback
*For any* speaker icon click, the system should invoke window.speechSynthesis.speak() with the translated text and a voice matching the target language.
**Validates: Requirements 6.2, 6.3**

Property 14: TTS Playback Control
*For any* active TTS playback, clicking the speaker icon again should immediately stop the speech synthesis and reset the playback state.
**Validates: Requirements 6.5**

Property 15: Message Translation Round Trip
*For any* message sent by the user, the system should send it to the backend with source and target languages, receive a translated version, and display both the original and translated text in the UI.
**Validates: Requirements 7.1**

Property 16: Message Display Structure
*For any* translated message bubble, the translated text should be displayed prominently in large font at the top, and the original text should be displayed below in smaller gray font.
**Validates: Requirements 7.2, 7.3**

Property 17: Message Alignment by Sender
*For any* message in the chat, if the sender is "user" it should be right-aligned, and if the sender is "other" it should be left-aligned.
**Validates: Requirements 7.5**

Property 18: Smart Reply Immediate Send
*For any* smart reply button click, the system should immediately create and send a message with that button's text, without requiring additional user confirmation.
**Validates: Requirements 8.3**

Property 19: Smart Reply Translation
*For any* smart reply message sent, the system should translate it using the configured language settings before displaying it in the chat.
**Validates: Requirements 8.4**

Property 20: Backend Negotiate Response Structure
*For any* POST request to /negotiate with valid parameters, the response should contain exactly three fields: translated_text (string), sentiment_score (float), and celebration_flag (boolean).
**Validates: Requirements 9.3**

Property 21: Celebration Flag Keyword Detection
*For any* text input to /negotiate endpoint, if the text contains any of the keywords "Deal", "Done", "Agreed", or "Pakki" (case-insensitive), the celebration_flag in the response should be true.
**Validates: Requirements 9.4**

Property 22: Market Rates Product Coverage
*For any* GET request to /market-rates, the response should include price entries for all five products: Onion, Potato, Wheat, Rice, and Tomato.
**Validates: Requirements 10.2**

Property 23: Market Rates Data Type
*For any* price value in the /market-rates response, the value should be a numeric type (float or integer) representing rupees per kilogram.
**Validates: Requirements 10.3**

Property 24: Confetti Trigger on Celebration
*For any* backend response where celebration_flag is true, the system should trigger a full-screen confetti animation.
**Validates: Requirements 11.1**

Property 25: Confetti Auto-Stop Timing
*For any* confetti animation triggered, the animation should automatically stop after exactly 5 seconds without user intervention.
**Validates: Requirements 11.3**

Property 26: Confetti Non-Blocking Interaction
*For any* active confetti animation, user interactions with the chat interface (typing, sending messages, clicking buttons) should continue to function normally.
**Validates: Requirements 11.4**

Property 27: Confetti Idempotence
*For any* deal confirmation event, the confetti effect should play exactly once, and subsequent celebration flags for the same deal should not trigger additional confetti.
**Validates: Requirements 11.5**

Property 28: Loading Indicator During API Calls
*For any* API call in progress (negotiate or market-rates), the Ashoka Chakra loader should be visible in the UI with 24 spokes and blue coloring.
**Validates: Requirements 12.4, 13.1**

Property 29: API Error Display
*For any* failed API call, the system should display an error message in the UI and provide a retry option or alternative action.
**Validates: Requirements 13.2, 13.4**

Property 30: Speech Recognition Error Recovery
*For any* speech recognition failure, the system should provide both a retry button and ensure the text input field remains functional for manual entry.
**Validates: Requirements 13.3**

Property 31: Error Logging
*For any* error that occurs in the application (API failures, speech recognition errors, validation errors), the error details should be logged to the browser console.
**Validates: Requirements 13.5**

Property 32: Offline Message Queueing
*For any* message send attempt while the user is offline, the message should be added to a queue in localStorage and not lost.
**Validates: Requirements 14.3**

Property 33: Offline Queue Processing
*For any* queued messages in localStorage, when network connectivity is restored, all queued messages should be automatically sent to the backend in order.
**Validates: Requirements 14.4**

Property 34: Responsive Layout Rendering
*For any* screen width between 320px and 1920px, all UI elements should be visible, properly sized, and functional without horizontal scrolling.
**Validates: Requirements 15.1**

Property 35: Touch Target Sizing
*For any* interactive element (buttons, inputs, cards) on mobile viewports (width < 768px), the tap target should be at least 44px in both width and height.
**Validates: Requirements 15.2**

Property 36: Orientation Support
*For any* device orientation (portrait or landscape), the UI should render correctly with all elements visible and properly positioned.
**Validates: Requirements 15.5**

Property 37: Message Animation Presence
*For any* message added to the chat (sent or received), the message should animate into view using Framer Motion transitions.
**Validates: Requirements 16.2**

Property 38: Navigation Transition Animation
*For any* navigation between Dashboard and Negotiation Room, a page transition animation should be applied to the view change.
**Validates: Requirements 16.3**

Property 39: Product Card Selection Animation
*For any* product card selection, scale and color transition effects should be applied to provide visual feedback.
**Validates: Requirements 16.4**

## Error Handling

### Frontend Error Handling

**Speech Recognition Errors:**
- Browser compatibility check on component mount
- Graceful degradation to text-only input if Web Speech API unavailable
- User-friendly error messages for microphone permission denials
- Automatic fallback to text input on recognition failures
- Retry mechanism with exponential backoff for transient failures

**Speech Synthesis Errors:**
- Voice availability check before TTS attempts
- Fallback to default voice if language-specific voice unavailable
- Silent failure with visual indicator if synthesis fails
- Stop mechanism to prevent overlapping speech

**API Communication Errors:**
- Axios interceptors for global error handling
- Retry logic with exponential backoff (max 3 retries)
- Timeout configuration (5 seconds for negotiate, 3 seconds for market-rates)
- Offline detection and queue management
- User-friendly error messages with actionable guidance

**Validation Errors:**
- Real-time input validation with immediate feedback
- Prevent form submission with invalid data
- Clear error messages next to invalid fields
- Highlight invalid fields with red borders

**State Management Errors:**
- Try-catch blocks around localStorage operations
- Fallback to in-memory state if localStorage unavailable
- State recovery on page reload
- Validation of loaded state structure

### Backend Error Handling

**Request Validation:**
```python
@app.post("/negotiate")
async def negotiate(request: NegotiateRequest):
    try:
        # Validate language codes
        if request.source_lang not in SUPPORTED_LANGUAGES:
            raise HTTPException(status_code=400, detail="Unsupported source language")
        if request.target_lang not in SUPPORTED_LANGUAGES:
            raise HTTPException(status_code=400, detail="Unsupported target language")
        
        # Validate text length
        if len(request.text) > 1000:
            raise HTTPException(status_code=400, detail="Text too long (max 1000 chars)")
        
        # Process translation
        result = translate_text(request.text, request.source_lang, request.target_lang)
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Translation error: {str(e)}")
        raise HTTPException(status_code=500, detail="Translation service error")
```

**CORS Configuration:**
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**Logging:**
- Structured logging with timestamps
- Request/response logging for debugging
- Error stack traces in development mode
- Performance metrics logging

## Testing Strategy

### Dual Testing Approach

The testing strategy employs both unit tests and property-based tests to ensure comprehensive coverage:

**Unit Tests:**
- Specific examples demonstrating correct behavior
- Edge cases (empty inputs, boundary values, special characters)
- Error conditions and error handling paths
- Integration points between components
- Mock API responses and error scenarios

**Property-Based Tests:**
- Universal properties that hold for all inputs
- Randomized input generation for comprehensive coverage
- Minimum 100 iterations per property test
- Each test tagged with feature name and property number

### Frontend Testing

**Testing Library:** Vitest + React Testing Library + fast-check (for property-based testing)

**Component Tests:**
```typescript
// Example unit test
describe('Dashboard Component', () => {
  it('should display exactly 5 product cards', () => {
    render(<Dashboard onStartNegotiation={jest.fn()} />);
    const productCards = screen.getAllByRole('button', { name: /product/i });
    expect(productCards).toHaveLength(5);
  });
});

// Example property test
describe('Quantity Input Validation', () => {
  it('should reject non-positive quantities', () => {
    fc.assert(
      fc.property(fc.integer({ max: 0 }), (quantity) => {
        // Feature: samanvay-mandi, Property 4: Positive Quantity Validation
        const result = validateQuantity(quantity);
        expect(result.isValid).toBe(false);
        expect(result.error).toBeDefined();
      }),
      { numRuns: 100 }
    );
  });
});
```

**Hook Tests:**
- useSpeechRecognition: Mock Web Speech API, test lifecycle
- useSpeechSynthesis: Mock speechSynthesis, test playback control
- useMarketRates: Mock fetch, test caching and error handling

**Integration Tests:**
- Full user flow: Dashboard → Configuration → Negotiation → Deal
- Offline/online transitions
- Speech-to-text → Translation → Text-to-speech flow

### Backend Testing

**Testing Library:** pytest + Hypothesis (for property-based testing)

**API Endpoint Tests:**
```python
# Example unit test
def test_negotiate_endpoint_returns_correct_structure():
    response = client.post("/negotiate", json={
        "text": "Hello",
        "source_lang": "en",
        "target_lang": "hi"
    })
    assert response.status_code == 200
    data = response.json()
    assert "translated_text" in data
    assert "sentiment_score" in data
    assert "celebration_flag" in data

# Example property test
@given(text=st.text(min_size=1, max_size=1000))
def test_negotiate_handles_any_text(text):
    """Feature: samanvay-mandi, Property 20: Backend Negotiate Response Structure"""
    response = client.post("/negotiate", json={
        "text": text,
        "source_lang": "en",
        "target_lang": "hi"
    })
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data["translated_text"], str)
    assert isinstance(data["sentiment_score"], float)
    assert isinstance(data["celebration_flag"], bool)
```

**Property Tests:**
- Celebration flag detection with various keyword combinations
- Market rates always return all 5 products
- Response structure consistency across all inputs
- Error handling for invalid language codes

### End-to-End Testing

**Testing Library:** Playwright

**Test Scenarios:**
1. Complete negotiation flow from dashboard to deal confirmation
2. Speech input → Translation → Speech output cycle
3. Offline message queueing and sync on reconnection
4. Responsive design across multiple viewport sizes
5. PWA installation and offline functionality

### Performance Testing

**Metrics to Monitor:**
- API response times (negotiate < 2s, market-rates < 1s)
- Frontend render times (< 100ms for component updates)
- Animation frame rates (60fps target)
- Bundle size (< 500KB gzipped)
- Time to Interactive (< 3s on 3G)

**Tools:**
- Lighthouse for PWA and performance audits
- Chrome DevTools Performance profiler
- Bundle analyzer for code splitting optimization

### Accessibility Testing

**Requirements:**
- WCAG 2.1 Level AA compliance
- Keyboard navigation support
- Screen reader compatibility
- Color contrast ratios (4.5:1 for text)
- Touch target sizes (44px minimum)

**Tools:**
- axe-core for automated accessibility testing
- Manual testing with screen readers (NVDA, VoiceOver)
- Keyboard-only navigation testing

### Test Coverage Goals

- Unit test coverage: > 80% for business logic
- Property test coverage: 100% of correctness properties
- Integration test coverage: All critical user paths
- E2E test coverage: Primary user flows and error scenarios

### Continuous Integration

**CI Pipeline:**
1. Lint and format check (ESLint, Prettier, Black)
2. Type checking (TypeScript, mypy)
3. Unit tests (frontend and backend)
4. Property-based tests (100 iterations minimum)
5. Integration tests
6. Build verification
7. Bundle size check

**Pre-deployment Checks:**
- All tests passing
- No TypeScript errors
- Lighthouse score > 90
- Accessibility audit passing
- Security audit (npm audit, safety)
