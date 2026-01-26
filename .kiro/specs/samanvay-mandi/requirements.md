# Requirements Document: Samanvay - Multilingual Mandi Platform

## Introduction

Samanvay is a Progressive Web App (PWA) designed to bridge linguistic barriers in Indian agricultural markets. The platform enables seamless negotiation between farmers and traders who speak different languages, leveraging real-time speech-to-text, text-to-speech, and translation capabilities. Built for Republic Day Hackathon 2026, the application embodies the theme of "Digital Swaraj" by empowering rural farmers through technology.

## Glossary

- **Mandi**: Traditional Indian agricultural marketplace where farmers sell produce to traders
- **PWA**: Progressive Web App - a web application that functions like a native mobile app
- **STT**: Speech-to-Text conversion
- **TTS**: Text-to-Speech synthesis
- **Negotiation_Room**: The chat interface where buyer and seller communicate
- **Dashboard**: The initial configuration screen for setting up a negotiation session
- **Web_Speech_API**: Browser-native API for speech recognition and synthesis
- **Celebration_Flag**: Backend signal indicating a successful deal completion
- **Smart_Reply**: Pre-configured contextual response buttons
- **Ashoka_Chakra_Loader**: Custom loading animation featuring India's national emblem wheel

## Requirements

### Requirement 1: User Role Selection

**User Story:** As a user, I want to select my role as either a farmer or trader, so that the system can customize the interface and terminology appropriately.

#### Acceptance Criteria

1. WHEN the Dashboard loads, THE System SHALL display a toggle control for role selection
2. THE System SHALL provide exactly two role options: "Farmer (Seller)" and "Trader (Buyer)"
3. WHEN a user selects a role, THE System SHALL persist this selection throughout the negotiation session
4. THE System SHALL display the selected role prominently on the Dashboard

### Requirement 2: Product and Quantity Configuration

**User Story:** As a user, I want to select agricultural products and specify quantities, so that I can initiate negotiations about specific commodities.

#### Acceptance Criteria

1. THE Dashboard SHALL display product cards for: Onion, Potato, Wheat, Rice, and Tomato
2. WHEN a user clicks a product card, THE System SHALL mark it as selected with visual feedback
3. THE System SHALL provide a numeric input field for quantity specification
4. WHEN quantity is entered, THE System SHALL display the unit "Kg" as a suffix
5. THE System SHALL validate that quantity is a positive number before allowing negotiation to start

### Requirement 3: Language Configuration

**User Story:** As a user, I want to configure my language and my counterpart's language, so that the system can provide accurate bidirectional translation.

#### Acceptance Criteria

1. THE Dashboard SHALL provide two language dropdown selectors: "My Language" and "Their Language"
2. WHEN a dropdown is opened, THE System SHALL display options for: Hindi, English, Tamil, Marathi, and Bengali
3. THE System SHALL prevent users from selecting the same language for both dropdowns
4. WHEN languages are configured, THE System SHALL use these settings for all translation operations
5. THE System SHALL persist language settings throughout the negotiation session

### Requirement 4: Market Rate Display

**User Story:** As a user, I want to see current market rates for agricultural products, so that I can make informed negotiation decisions.

#### Acceptance Criteria

1. WHEN the Dashboard loads, THE System SHALL fetch market rates from the backend
2. THE System SHALL display market rates in a ticker or prominent display area
3. WHEN market rates are displayed, THE System SHALL show prices in green text (text-green-700)
4. THE System SHALL display prices with the currency symbol and "per Kg" unit
5. IF market rate fetching fails, THEN THE System SHALL display cached rates or a fallback message

### Requirement 5: Speech-to-Text Input

**User Story:** As a user, I want to speak my negotiation messages, so that I can communicate naturally without typing.

#### Acceptance Criteria

1. THE Negotiation_Room SHALL display a microphone button next to the text input field
2. WHEN a user presses and holds the microphone button, THE System SHALL activate the Web_Speech_API for recording
3. WHILE the microphone is active, THE System SHALL provide visual feedback indicating recording status
4. WHEN the user releases the microphone button, THE System SHALL convert the recorded speech to text
5. WHEN speech conversion completes, THE System SHALL populate the input field with the transcribed text
6. IF speech recognition fails, THEN THE System SHALL display an error message and allow manual text entry

### Requirement 6: Text-to-Speech Output

**User Story:** As a user, I want to hear translated messages spoken aloud, so that I can understand communications even if I cannot read the translated language.

#### Acceptance Criteria

1. WHEN a translated message is received, THE System SHALL display a speaker icon on the message bubble
2. WHEN a user clicks the speaker icon, THE System SHALL use window.speechSynthesis to read the translated text aloud
3. THE System SHALL use the appropriate voice for the target language
4. WHILE speech is playing, THE System SHALL provide visual feedback on the speaker icon
5. WHEN a user clicks the speaker icon during playback, THE System SHALL stop the current speech synthesis

### Requirement 7: Message Translation and Display

**User Story:** As a user, I want to see both the original and translated versions of messages, so that I can verify translation accuracy and learn phrases in the other language.

#### Acceptance Criteria

1. WHEN a user sends a message, THE System SHALL translate it from the source language to the target language
2. WHEN a translated message is displayed, THE System SHALL show the translated text prominently in large font
3. WHEN a translated message is displayed, THE System SHALL show the original text below in smaller gray font
4. THE System SHALL apply flip animation or split-view styling to message bubbles
5. THE System SHALL distinguish between sent messages (right-aligned) and received messages (left-aligned)

### Requirement 8: Smart Reply Suggestions

**User Story:** As a user, I want quick-action buttons for common negotiation phrases, so that I can respond rapidly during time-sensitive negotiations.

#### Acceptance Criteria

1. THE Negotiation_Room SHALL display three contextual quick-action buttons above the input bar
2. THE System SHALL provide these default smart replies: "Isse kam nahi hoga" (Can't go lower), "Deal Pakki!" (Deal Confirmed), "Thoda aur badhao" (Increase a bit)
3. WHEN a user clicks a smart reply button, THE System SHALL immediately send that text as a message
4. WHEN a smart reply is sent, THE System SHALL translate it according to the configured language settings
5. THE System SHALL style smart reply buttons as chips with appropriate Republic Day theme colors

### Requirement 9: Backend Translation Service

**User Story:** As a system, I need to provide translation services with sentiment analysis, so that the frontend can deliver accurate multilingual communication.

#### Acceptance Criteria

1. THE Backend SHALL expose a POST endpoint at /negotiate
2. WHEN the /negotiate endpoint receives a request, THE System SHALL accept parameters: text, source_lang, target_lang
3. WHEN translation is requested, THE System SHALL return: translated_text, sentiment_score, celebration_flag
4. WHEN the input text contains keywords "Deal", "Done", or "Agreed", THE System SHALL set celebration_flag to true
5. THE Backend SHALL respond within 2 seconds for typical translation requests

### Requirement 10: Market Rate Backend Service

**User Story:** As a system, I need to provide current market rates for agricultural products, so that users can make informed decisions.

#### Acceptance Criteria

1. THE Backend SHALL expose a GET endpoint at /market-rates
2. WHEN the /market-rates endpoint is called, THE System SHALL return prices for: Onion, Potato, Wheat, Rice, Tomato
3. THE System SHALL return prices as numeric values representing rupees per kilogram
4. THE Backend SHALL respond within 1 second for market rate requests
5. THE System SHALL provide mock data with realistic price ranges for the hackathon demonstration

### Requirement 11: Deal Celebration Effect

**User Story:** As a user, I want visual celebration when a deal is confirmed, so that I receive positive feedback for successful negotiations.

#### Acceptance Criteria

1. WHEN the backend returns celebration_flag as true, THE System SHALL trigger a full-screen confetti animation
2. THE System SHALL use the react-confetti library for the celebration effect
3. THE Confetti SHALL display for 5 seconds before automatically stopping
4. WHILE confetti is active, THE System SHALL allow continued interaction with the chat interface
5. THE System SHALL play the confetti effect only once per deal confirmation

### Requirement 12: Republic Day Themed UI

**User Story:** As a user, I want the interface to reflect Indian patriotic themes, so that the application celebrates Republic Day and national pride.

#### Acceptance Criteria

1. THE System SHALL use a saffron gradient (from-orange-500 to-orange-600) for primary UI elements
2. THE System SHALL use India green (text-green-700) for prices and success indicators
3. THE System SHALL use navy blue for borders and secondary text
4. WHEN API calls are in progress, THE System SHALL display an Ashoka Chakra loader with 24 spokes
5. THE System SHALL display a footer with text "Jai Hind – AI for Bharat 2026" and a faded Preamble snippet

### Requirement 13: Loading States and Error Handling

**User Story:** As a user, I want clear feedback during loading and errors, so that I understand the system status and can take appropriate action.

#### Acceptance Criteria

1. WHEN an API call is in progress, THE System SHALL display the Ashoka Chakra loader animation
2. WHEN an API call fails, THE System SHALL display an error message with retry options
3. WHEN speech recognition fails, THE System SHALL allow the user to retry or switch to text input
4. WHEN translation fails, THE System SHALL display the original message with an error indicator
5. THE System SHALL log errors to the console for debugging purposes

### Requirement 14: Progressive Web App Capabilities

**User Story:** As a user, I want the application to work offline and install like a native app, so that I can use it in areas with poor connectivity.

#### Acceptance Criteria

1. THE System SHALL provide a web manifest file for PWA installation
2. THE System SHALL implement a service worker for offline functionality
3. WHEN the user is offline, THE System SHALL display cached content and queue outgoing messages
4. WHEN connectivity is restored, THE System SHALL automatically send queued messages
5. THE System SHALL be installable on mobile devices through the browser's "Add to Home Screen" feature

### Requirement 15: Responsive Design

**User Story:** As a user, I want the application to work seamlessly on mobile devices, so that I can negotiate from anywhere in the mandi.

#### Acceptance Criteria

1. THE System SHALL render correctly on screen sizes from 320px to 1920px width
2. WHEN viewed on mobile devices, THE System SHALL use touch-optimized controls with minimum 44px tap targets
3. THE System SHALL use responsive Tailwind CSS classes for layout adaptation
4. WHEN the keyboard appears on mobile, THE System SHALL adjust the viewport to keep the input field visible
5. THE System SHALL support both portrait and landscape orientations

### Requirement 16: Animation and Transitions

**User Story:** As a user, I want smooth animations and transitions, so that the interface feels polished and professional.

#### Acceptance Criteria

1. THE System SHALL use Framer Motion for UI transitions
2. WHEN messages are sent or received, THE System SHALL animate them into view
3. WHEN the user navigates between Dashboard and Negotiation_Room, THE System SHALL apply page transition animations
4. WHEN product cards are selected, THE System SHALL apply scale and color transition effects
5. THE System SHALL ensure all animations complete within 300ms for responsive feel
