/**
 * useSpeechSynthesis Hook
 * 
 * Wraps the Web Speech API SpeechSynthesis for text-to-speech functionality.
 * Provides voice selection by language, playback state management, and error handling.
 * 
 * Requirements: 6.2, 6.3, 6.5
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { Language, LANGUAGE_CODES } from '../types';

export interface UseSpeechSynthesisReturn {
  isSpeaking: boolean;
  speak: (text: string, language: Language) => void;
  stop: () => void;
  error: Error | null;
  isSupported: boolean;
}

/**
 * Custom hook for speech synthesis using Web Speech API
 * 
 * @returns {UseSpeechSynthesisReturn} Speech synthesis state and controls
 */
export function useSpeechSynthesis(): UseSpeechSynthesisReturn {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const availableVoicesRef = useRef<SpeechSynthesisVoice[]>([]);

  // Check browser compatibility and load voices on mount
  useEffect(() => {
    if ('speechSynthesis' in window) {
      setIsSupported(true);
      
      // Load available voices
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        availableVoicesRef.current = voices;
      };

      // Voices might load asynchronously
      loadVoices();
      
      // Some browsers fire this event when voices are loaded
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    } else {
      setIsSupported(false);
      setError(new Error('Speech synthesis is not supported in this browser'));
    }

    // Cleanup on unmount
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  /**
   * Select the best voice for the given language
   * 
   * @param {Language} language - The language code for voice selection
   * @returns {SpeechSynthesisVoice | null} The selected voice or null
   */
  const selectVoiceForLanguage = useCallback((language: Language): SpeechSynthesisVoice | null => {
    const languageCode = LANGUAGE_CODES[language];
    const voices = availableVoicesRef.current;

    if (voices.length === 0) {
      return null;
    }

    // Try to find a voice that matches the exact language code (e.g., 'hi-IN')
    let voice = voices.find((v: SpeechSynthesisVoice) => v.lang === languageCode);
    
    // If not found, try to find a voice that matches the language prefix (e.g., 'hi')
    if (!voice) {
      const languagePrefix = languageCode.split('-')[0];
      voice = voices.find((v: SpeechSynthesisVoice) => v.lang.startsWith(languagePrefix));
    }
    
    // If still not found, use the default voice
    if (!voice) {
      voice = voices.find((v: SpeechSynthesisVoice) => v.default) || voices[0];
    }

    return voice || null;
  }, []);

  /**
   * Speak the given text in the specified language
   * 
   * @param {string} text - The text to speak
   * @param {Language} language - The language code for speech
   */
  const speak = useCallback((text: string, language: Language) => {
    if (!isSupported) {
      setError(new Error('Speech synthesis is not available'));
      return;
    }

    if (!text.trim()) {
      setError(new Error('No text provided for speech synthesis'));
      return;
    }

    try {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      // Reset error state
      setError(null);

      // Create new utterance
      const utterance = new SpeechSynthesisUtterance(text);
      utteranceRef.current = utterance;

      // Select appropriate voice for language
      const voice = selectVoiceForLanguage(language);
      if (voice) {
        utterance.voice = voice;
      }
      
      // Set language
      utterance.lang = LANGUAGE_CODES[language];

      // Set up event handlers
      utterance.onstart = () => {
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        utteranceRef.current = null;
      };

      utterance.onerror = (event) => {
        setIsSpeaking(false);
        utteranceRef.current = null;
        
        // Map error types to user-friendly messages
        let errorMessage = 'Speech synthesis error';
        
        switch (event.error) {
          case 'canceled':
            // User stopped playback, not an error
            return;
          case 'interrupted':
            errorMessage = 'Speech was interrupted';
            break;
          case 'audio-busy':
            errorMessage = 'Audio system is busy. Please try again.';
            break;
          case 'audio-hardware':
            errorMessage = 'Audio hardware error. Please check your speakers.';
            break;
          case 'network':
            errorMessage = 'Network error during speech synthesis';
            break;
          case 'synthesis-unavailable':
            errorMessage = 'Speech synthesis is unavailable';
            break;
          case 'synthesis-failed':
            errorMessage = 'Speech synthesis failed';
            break;
          case 'language-unavailable':
            errorMessage = `Voice for ${language} is not available`;
            break;
          case 'voice-unavailable':
            errorMessage = 'Selected voice is not available';
            break;
          case 'text-too-long':
            errorMessage = 'Text is too long for speech synthesis';
            break;
          case 'invalid-argument':
            errorMessage = 'Invalid argument for speech synthesis';
            break;
          case 'not-allowed':
            errorMessage = 'Speech synthesis not allowed';
            break;
          default:
            errorMessage = `Speech synthesis error: ${event.error}`;
        }
        
        setError(new Error(errorMessage));
      };

      // Start speaking
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      setIsSpeaking(false);
      setError(err instanceof Error ? err : new Error('Failed to start speech synthesis'));
    }
  }, [isSupported, selectVoiceForLanguage]);

  /**
   * Stop any ongoing speech synthesis
   */
  const stop = useCallback(() => {
    if (window.speechSynthesis && isSpeaking) {
      try {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        utteranceRef.current = null;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to stop speech synthesis'));
      }
    }
  }, [isSpeaking]);

  return {
    isSpeaking,
    speak,
    stop,
    error,
    isSupported,
  };
}
