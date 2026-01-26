/**
 * useSpeechRecognition Hook
 * 
 * Wraps the Web Speech API SpeechRecognition for speech-to-text functionality.
 * Provides browser compatibility checking, lifecycle management, and error handling.
 * 
 * Requirements: 5.2, 5.3, 5.4, 5.5, 5.6
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { Language, LANGUAGE_CODES } from '../types';

// Type definitions for Web Speech API (not in TypeScript by default)
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
  isFinal: boolean;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => any) | null;
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognition;
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export interface UseSpeechRecognitionReturn {
  isListening: boolean;
  transcript: string;
  startListening: (language: Language) => void;
  stopListening: () => void;
  error: Error | null;
  isSupported: boolean;
}

/**
 * Custom hook for speech recognition using Web Speech API
 * 
 * @returns {UseSpeechRecognitionReturn} Speech recognition state and controls
 */
export function useSpeechRecognition(): UseSpeechRecognitionReturn {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<Error | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const currentLanguageRef = useRef<Language | null>(null);

  // Check browser compatibility on mount
  useEffect(() => {
    const SpeechRecognitionAPI = 
      window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognitionAPI) {
      setIsSupported(true);
      recognitionRef.current = new SpeechRecognitionAPI();
      
      // Configure recognition
      if (recognitionRef.current) {
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.maxAlternatives = 1;
      }
    } else {
      setIsSupported(false);
      setError(new Error('Speech recognition is not supported in this browser'));
    }

    // Cleanup on unmount
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          // Ignore errors during cleanup
        }
      }
    };
  }, []);

  /**
   * Start listening for speech input
   * 
   * @param {Language} language - The language code for recognition
   */
  const startListening = useCallback((language: Language) => {
    if (!recognitionRef.current) {
      setError(new Error('Speech recognition is not available'));
      return;
    }

    try {
      // Reset state
      setTranscript('');
      setError(null);
      currentLanguageRef.current = language;

      // Set language
      recognitionRef.current.lang = LANGUAGE_CODES[language];

      // Set up event handlers
      recognitionRef.current.onstart = () => {
        setIsListening(true);
      };

      recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const transcriptPart = result[0].transcript;

          if (result.isFinal) {
            finalTranscript += transcriptPart;
          } else {
            interimTranscript += transcriptPart;
          }
        }

        // Update transcript with final or interim results
        if (finalTranscript) {
          setTranscript(finalTranscript);
        } else if (interimTranscript) {
          setTranscript(interimTranscript);
        }
      };

      recognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
        setIsListening(false);
        
        // Map error types to user-friendly messages
        let errorMessage = 'Speech recognition error';
        
        switch (event.error) {
          case 'no-speech':
            errorMessage = 'No speech detected. Please try again.';
            break;
          case 'audio-capture':
            errorMessage = 'Microphone not available. Please check your device.';
            break;
          case 'not-allowed':
            errorMessage = 'Microphone permission denied. Please allow microphone access.';
            break;
          case 'network':
            errorMessage = 'Network error. Please check your connection.';
            break;
          case 'aborted':
            // User stopped recording, not an error
            return;
          default:
            errorMessage = `Speech recognition error: ${event.error}`;
        }
        
        setError(new Error(errorMessage));
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      // Start recognition
      recognitionRef.current.start();
    } catch (err) {
      setIsListening(false);
      setError(err instanceof Error ? err : new Error('Failed to start speech recognition'));
    }
  }, []);

  /**
   * Stop listening for speech input
   */
  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to stop speech recognition'));
      }
    }
  }, [isListening]);

  return {
    isListening,
    transcript,
    startListening,
    stopListening,
    error,
    isSupported,
  };
}
