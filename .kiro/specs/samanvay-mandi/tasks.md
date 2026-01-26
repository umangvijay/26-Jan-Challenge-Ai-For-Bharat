# Implementation Plan: Samanvay - Multilingual Mandi Platform

## Overview

This implementation plan breaks down the Samanvay PWA into discrete, incremental coding tasks. The approach follows a bottom-up strategy: establishing the backend API first, then building frontend components from shared utilities to complex features, and finally integrating everything with PWA capabilities. Each task builds on previous work, ensuring no orphaned code.

## Tasks

- [x] 1. Set up project structure and development environment
  - Create React + Vite frontend project with TypeScript
  - Create FastAPI backend project with Python virtual environment
  - Configure Tailwind CSS with Republic Day theme colors (saffron, green, navy)
  - Install dependencies: framer-motion, lucide-react, react-confetti, axios
  - Install backend dependencies: fastapi, uvicorn, pydantic, python-multipart
  - Set up ESLint, Prettier for frontend; Black, mypy for backend
  - Create basic folder structure: components/, hooks/, services/, utils/
  - _Requirements: All (foundational setup)_

- [ ] 2. Implement backend API endpoints
  - [x] 2.1 Create FastAPI application with CORS middleware
    - Set up main.py with FastAPI app instance
    - Configure CORS to allow localhost:5173 (Vite dev server)
    - Add request logging middleware
    - _Requirements: 9.1, 10.1_
  
  - [x] 2.2 Implement POST /negotiate endpoint
    - Create NegotiateRequest and NegotiateResponse Pydantic models
    - Implement mock translation service with keyword mapping
    - Implement sentiment analysis (keyword detection for "Deal", "Done", "Agreed", "Pakki")
    - Set celebration_flag based on keyword presence
    - Add input validation (language codes, text length < 1000 chars)
    - _Requirements: 9.1, 9.2, 9.3, 9.4_
  
  - [x] 2.3 Write property test for /negotiate endpoint
    - **Property 20: Backend Negotiate Response Structure**
    - **Property 21: Celebration Flag Keyword Detection**
    - **Validates: Requirements 9.3, 9.4**
  
  - [x] 2.4 Implement GET /market-rates endpoint
    - Create MarketRatesResponse Pydantic model
    - Return mock prices for all 5 products (Onion, Potato, Wheat, Rice, Tomato)
    - Add small random variation (±5%) for realism
    - Include timestamp in response
    - _Requirements: 10.1, 10.2, 10.3_
  
  - [x] 2.5 Write property test for /market-rates endpoint
    - **Property 22: Market Rates Product Coverage**
    - **Property 23: Market Rates Data Type**
    - **Validates: Requirements 10.2, 10.3**
  
  - [x] 2.6 Write unit tests for backend error handling
    - Test invalid language codes return 400
    - Test text length > 1000 returns 400
    - Test missing parameters return 422
    - _Requirements: 13.2_

- [ ] 3. Create shared frontend components and utilities
  - [x] 3.1 Create AshokaChakraLoader component
    - Implement CSS animation with 24 spokes
    - Use navy blue color (#000080)
    - Support size variants (sm, md, lg)
    - Add rotation animation
    - _Requirements: 12.4_
  
  - [x] 3.2 Create ThemeFooter component
    - Display "Jai Hind – AI for Bharat 2026" text
    - Add faded Preamble snippet as background
    - Style with Republic Day theme
    - _Requirements: 12.5_
  
  - [x] 3.3 Create API client service with Axios
    - Configure base URL (localhost:8000)
    - Add request/response interceptors
    - Implement negotiate() function
    - Implement getMarketRates() function
    - Add error handling and retry logic (max 3 retries)
    - Set timeouts (5s for negotiate, 3s for market-rates)
    - _Requirements: 9.1, 10.1, 13.2_
  
  - [x] 3.4 Create type definitions
    - Define Language, Product, Role types
    - Define SessionConfig interface
    - Define Message interface
    - Define API request/response types
    - _Requirements: All (foundational)_

- [ ] 4. Implement Web Speech API hooks
  - [x] 4.1 Create useSpeechRecognition hook
    - Wrap Web Speech API SpeechRecognition
    - Implement browser compatibility check
    - Manage recognition lifecycle (start, stop, error)
    - Return transcript, isListening, error state
    - Handle language configuration
    - _Requirements: 5.2, 5.3, 5.4, 5.5, 5.6_
  
  - [x] 4.2 Write property tests for useSpeechRecognition
    - **Property 9: Speech Recognition Activation**
    - **Property 10: Speech-to-Text Conversion**
    - **Property 11: Speech Recognition Error Handling**
    - **Validates: Requirements 5.2, 5.3, 5.4, 5.5, 5.6**
  
  - [x] 4.3 Create useSpeechSynthesis hook
    - Wrap window.speechSynthesis API
    - Implement voice selection by language
    - Manage playback state (isSpeaking)
    - Implement speak() and stop() functions
    - Handle voice loading and errors
    - _Requirements: 6.2, 6.3, 6.5_
  
  - [x] 4.4 Write property tests for useSpeechSynthesis
    - **Property 13: Text-to-Speech Playback**
    - **Property 14: TTS Playback Control**
    - **Validates: Requirements 6.2, 6.3, 6.5**
  
  - [x] 4.5 Create useMarketRates hook
    - Fetch rates from API on mount
    - Cache rates in localStorage with expiration
    - Implement fallback to cached data on error
    - Auto-refresh every 5 minutes
    - Return rates, isLoading, error state
    - _Requirements: 4.1, 4.5_
  
  - [x] 4.6 Write property test for useMarketRates
    - **Property 8: Market Rate Fallback**
    - **Validates: Requirements 4.5**

- [ ] 5. Build Dashboard component and sub-components
  - [x] 5.1 Create RoleToggle component
    - Implement binary toggle UI (Farmer/Trader)
    - Style with saffron gradient for selected state
    - Handle role selection and state update
    - _Requirements: 1.1, 1.2, 1.3, 1.4_
  
  - [x] 5.2 Create ProductGrid component
    - Display 5 product cards with Lucide icons
    - Implement selection state with visual feedback
    - Apply scale and color transitions on selection
    - Use Framer Motion for animations
    - _Requirements: 2.1, 2.2, 16.4_
  
  - [x] 5.3 Write property tests for ProductGrid
    - **Property 2: Product Card Selection Feedback**
    - **Property 39: Product Card Selection Animation**
    - **Validates: Requirements 2.2, 16.4**
  
  - [x] 5.4 Create QuantityInput component
    - Implement numeric input with validation
    - Display "Kg" suffix
    - Validate positive numbers only
    - Show error message for invalid input
    - _Requirements: 2.3, 2.4, 2.5_
  
  - [x] 5.5 Write property tests for QuantityInput
    - **Property 3: Quantity Display Formatting**
    - **Property 4: Positive Quantity Validation**
    - **Validates: Requirements 2.4, 2.5**
  
  - [x] 5.6 Create LanguageSelector component
    - Implement dropdown with 5 language options
    - Prevent same language selection for both dropdowns
    - Style with Republic Day theme
    - _Requirements: 3.1, 3.2, 3.3_
  
  - [x] 5.7 Write property test for LanguageSelector
    - **Property 5: Language Selection Uniqueness**
    - **Validates: Requirements 3.3**
  
  - [x] 5.8 Create MarketRateTicker component
    - Display rates from useMarketRates hook
    - Style prices in green (text-green-700)
    - Format with currency symbol and "per Kg"
    - Show AshokaChakraLoader while loading
    - Display error message on failure
    - _Requirements: 4.2, 4.3, 4.4_
  
  - [x] 5.9 Write property test for MarketRateTicker
    - **Property 7: Market Rate Formatting**
    - **Validates: Requirements 4.3, 4.4**
  
  - [x] 5.10 Assemble Dashboard component
    - Integrate all sub-components
    - Manage dashboard state (role, product, quantity, languages)
    - Validate configuration before allowing navigation
    - Implement "Start Negotiation" button
    - Pass configuration to parent on start
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 3.5_

- [ ] 6. Checkpoint - Verify Dashboard functionality
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 7. Build NegotiationRoom component and sub-components
  - [x] 7.1 Create MessageBubble component
    - Display translated text prominently (large font)
    - Display original text below (small, gray font)
    - Implement flip animation with Framer Motion
    - Apply alignment based on sender (right for user, left for other)
    - Include speaker icon for TTS
    - _Requirements: 6.1, 7.2, 7.3, 7.4, 7.5_
  
  - [x] 7.2 Write property tests for MessageBubble
    - **Property 12: Speaker Icon Presence**
    - **Property 16: Message Display Structure**
    - **Property 17: Message Alignment by Sender**
    - **Validates: Requirements 6.1, 7.2, 7.3, 7.5**
  
  - [x] 7.3 Create SpeechButton component
    - Implement microphone button with press-and-hold behavior
    - Integrate useSpeechRecognition hook
    - Show recording state with visual feedback
    - Populate input field with transcript on release
    - Handle errors with user-friendly messages
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_
  
  - [x] 7.4 Create SpeakerIcon component
    - Implement clickable speaker icon
    - Integrate useSpeechSynthesis hook
    - Show playing state with visual feedback
    - Stop playback on second click
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_
  
  - [x] 7.5 Create SmartReplyBar component
    - Display 3 chip buttons with predefined phrases
    - Phrases: "Isse kam nahi hoga", "Deal Pakki!", "Thoda aur badhao"
    - Style as chips with Republic Day theme colors
    - Trigger immediate message send on click
    - _Requirements: 8.1, 8.2, 8.3, 8.5_
  
  - [x] 7.6 Write property tests for SmartReplyBar
    - **Property 18: Smart Reply Immediate Send**
    - **Property 19: Smart Reply Translation**
    - **Validates: Requirements 8.3, 8.4**
  
  - [x] 7.7 Create ChatInput component
    - Implement text input field
    - Integrate SpeechButton
    - Add send button
    - Handle Enter key for send
    - Clear input after send
    - _Requirements: 5.1, 7.1_
  
  - [x] 7.8 Implement message translation logic
    - Call API client negotiate() function
    - Handle loading state with AshokaChakraLoader
    - Handle errors with error display
    - Update message list with translated result
    - _Requirements: 7.1, 9.2, 9.3, 13.1, 13.2_
  
  - [~] 7.9 Write property tests for translation logic
    - **Property 6: Translation Language Consistency**
    - **Property 15: Message Translation Round Trip**
    - **Validates: Requirements 3.4, 7.1**
  
  - [x] 7.10 Implement confetti celebration effect
    - Detect celebration_flag from API response
    - Trigger react-confetti on flag true
    - Auto-stop after 5 seconds
    - Ensure non-blocking (chat remains interactive)
    - Implement idempotence (once per deal)
    - _Requirements: 11.1, 11.3, 11.4, 11.5_
  
  - [~] 7.11 Write property tests for confetti effect
    - **Property 24: Confetti Trigger on Celebration**
    - **Property 25: Confetti Auto-Stop Timing**
    - **Property 26: Confetti Non-Blocking Interaction**
    - **Property 27: Confetti Idempotence**
    - **Validates: Requirements 11.1, 11.3, 11.4, 11.5**
  
  - [x] 7.12 Assemble NegotiationRoom component
    - Integrate all sub-components
    - Manage chat state (messages, input, recording, sending)
    - Implement message send flow
    - Apply page transition animation on mount
    - Add "End Session" button to return to dashboard
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 6.1, 6.2, 6.3, 6.4, 6.5, 7.1, 7.2, 7.3, 7.4, 7.5, 8.1, 8.2, 8.3, 8.4, 8.5_
  
  - [~] 7.13 Write property test for message animations
    - **Property 37: Message Animation Presence**
    - **Validates: Requirements 16.2**

- [ ] 8. Checkpoint - Verify NegotiationRoom functionality
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Implement App component and routing
  - [x] 9.1 Create App component with view state management
    - Manage currentView state (dashboard | negotiation)
    - Manage sessionConfig state
    - Implement startNegotiation() function
    - Implement resetSession() function
    - Render Dashboard or NegotiationRoom based on state
    - _Requirements: All (integration)_
  
  - [x] 9.2 Add page transition animations
    - Use Framer Motion AnimatePresence
    - Apply fade and slide transitions between views
    - Ensure animations complete within 300ms
    - _Requirements: 16.3_
  
  - [~] 9.3 Write property test for navigation transitions
    - **Property 38: Navigation Transition Animation**
    - **Validates: Requirements 16.3**
  
  - [x] 9.4 Add ThemeFooter to App layout
    - Position footer at bottom of viewport
    - Ensure visibility on all views
    - _Requirements: 12.5_

- [ ] 10. Implement error handling and loading states
  - [~] 10.1 Add global error boundary
    - Catch React errors
    - Display user-friendly error page
    - Log errors to console
    - Provide "Reload" button
    - _Requirements: 13.5_
  
  - [~] 10.2 Implement loading states across components
    - Show AshokaChakraLoader during API calls
    - Show loading state during speech recognition
    - Show loading state during TTS
    - _Requirements: 12.4, 13.1_
  
  - [~] 10.3 Write property tests for error handling
    - **Property 29: API Error Display**
    - **Property 30: Speech Recognition Error Recovery**
    - **Property 31: Error Logging**
    - **Validates: Requirements 13.2, 13.3, 13.5**

- [ ] 11. Implement PWA capabilities
  - [~] 11.1 Create web manifest file
    - Define app name, short_name, description
    - Add icons (192x192, 512x512)
    - Set display mode to "standalone"
    - Set theme_color to saffron (#f97316)
    - Set background_color to white
    - _Requirements: 14.1_
  
  - [~] 11.2 Implement service worker
    - Cache static assets (HTML, CSS, JS, images)
    - Implement cache-first strategy for assets
    - Implement network-first strategy for API calls
    - Handle offline scenarios
    - _Requirements: 14.2_
  
  - [~] 11.3 Implement offline message queueing
    - Detect offline state with navigator.onLine
    - Queue messages in localStorage when offline
    - Display offline indicator in UI
    - _Requirements: 14.3_
  
  - [~] 11.4 Write property test for offline queueing
    - **Property 32: Offline Message Queueing**
    - **Validates: Requirements 14.3**
  
  - [~] 11.5 Implement queue processing on reconnection
    - Listen for online event
    - Send all queued messages in order
    - Remove from queue after successful send
    - Handle send failures gracefully
    - _Requirements: 14.4_
  
  - [~] 11.6 Write property test for queue processing
    - **Property 33: Offline Queue Processing**
    - **Validates: Requirements 14.4**

- [ ] 12. Implement responsive design and accessibility
  - [~] 12.1 Add responsive breakpoints with Tailwind
    - Configure mobile (< 768px), tablet (768-1024px), desktop (> 1024px)
    - Test layouts at 320px, 768px, 1024px, 1920px
    - Ensure no horizontal scrolling
    - _Requirements: 15.1_
  
  - [~] 12.2 Write property test for responsive rendering
    - **Property 34: Responsive Layout Rendering**
    - **Validates: Requirements 15.1**
  
  - [~] 12.3 Ensure touch target sizing on mobile
    - Set minimum 44px height/width for all interactive elements
    - Add padding to small buttons
    - Increase tap target for icons
    - _Requirements: 15.2_
  
  - [~] 12.4 Write property test for touch targets
    - **Property 35: Touch Target Sizing**
    - **Validates: Requirements 15.2**
  
  - [~] 12.5 Test orientation support
    - Verify layout in portrait and landscape
    - Adjust chat height for landscape mode
    - _Requirements: 15.5_
  
  - [~] 12.6 Write property test for orientation support
    - **Property 36: Orientation Support**
    - **Validates: Requirements 15.5**
  
  - [~] 12.7 Add keyboard navigation support
    - Ensure all interactive elements are focusable
    - Add visible focus indicators
    - Support Tab, Enter, Escape keys
    - Test keyboard-only navigation
    - _Requirements: Accessibility (implicit)_
  
  - [~] 12.8 Add ARIA labels and roles
    - Label all form inputs
    - Add roles to custom components
    - Provide alt text for icons
    - Add live regions for dynamic content
    - _Requirements: Accessibility (implicit)_

- [ ] 13. Final integration and polish
  - [~] 13.1 Integrate all theme colors consistently
    - Verify saffron gradient on primary buttons
    - Verify green text on prices and success states
    - Verify navy blue on borders and secondary text
    - _Requirements: 12.1, 12.2, 12.3_
  
  - [~] 13.2 Write property tests for theme consistency
    - **Property 28: Loading Indicator During API Calls**
    - **Validates: Requirements 12.4, 13.1**
  
  - [~] 13.3 Add session history tracking
    - Store completed sessions in localStorage
    - Track message count and deal completion
    - Display session history on dashboard (optional)
    - _Requirements: State management (implicit)_
  
  - [~] 13.4 Optimize bundle size
    - Implement code splitting for routes
    - Lazy load heavy components
    - Optimize images and icons
    - Run bundle analyzer
    - Target < 500KB gzipped
    - _Requirements: Performance (implicit)_
  
  - [~] 13.5 Add performance monitoring
    - Log API response times
    - Monitor render times
    - Track animation frame rates
    - Add Lighthouse audit
    - _Requirements: Performance (implicit)_

- [ ] 14. Final checkpoint - End-to-end testing
  - Run full test suite (unit + property tests)
  - Test complete user flow: Dashboard → Configuration → Negotiation → Deal
  - Test speech-to-text → translation → text-to-speech cycle
  - Test offline/online transitions
  - Test responsive design on multiple devices
  - Test PWA installation
  - Run Lighthouse audit (target score > 90)
  - Run accessibility audit with axe-core
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- All tasks are required for comprehensive implementation
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at key milestones
- Property tests validate universal correctness properties with 100+ iterations
- Unit tests validate specific examples, edge cases, and error conditions
- The implementation follows a bottom-up approach: backend → utilities → components → integration
- All code should be production-ready with proper error handling and logging
- Republic Day theme should be consistently applied throughout the UI
