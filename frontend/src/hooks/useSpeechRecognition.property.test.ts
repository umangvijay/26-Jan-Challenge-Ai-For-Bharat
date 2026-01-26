/**
 * Property-Based Tests for useSpeechRecognition hook
 * 
 * Tests universal properties that should hold across all valid inputs
 * using fast-check for property-based testing.
 * 
 * Feature: samanvay-mandi
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as fc from 'fast-check';
import { useSpeechRecognition } from './useSpeechRecognition';
import type { Language } from '../types';
import { LANGUAGE_CODES } from '../types';

// Mock SpeechRecognition API
class MockSpeechRecognition {
  continuous = false;
  interimResults = false;
  lang = '';
  maxAlternatives = 1;
  onstart: ((ev: Event) => void) | null = null;
  onend: ((ev: Event) => void) | null = null;
  onerror: ((ev: any) => void) | null = null;
  onresult: ((ev: any) => void) | null = null;

  start() {
    if (this.onstart) {
      this.onstart(new Event('start'));
    }
  }

  stop() {
    if (this.onend) {
      this.onend(new Event('end'));
    }
  }

  abort() {
    if (this.onend) {
      this.onend(new Event('end'));
    }
  }

  // Helper method to simulate speech result
  simulateResult(transcript: string, isFinal: boolean = true) {
    if (this.onresult) {
      const event = {
        results: [
          {
            0: { transcript, confidence: 0.9 },
            isFinal,
            length: 1,
            item: (index: number) => ({ transcript, confidence: 0.9 }),
          },
        ],
        resultIndex: 0,
      };
      this.onresult(event as any);
    }
  }

  // Helper method to simulate error
  simulateError(errorType: string) {
    if (this.onerror) {
      this.onerror({ error: errorType, message: errorType } as any);
    }
  }
}

// Arbitrary for Language type
const languageArbitrary = fc.constantFrom<Language>('hi', 'en', 'ta', 'mr', 'bn');

// Arbitrary for speech recognition error types
const errorTypeArbitrary = fc.constantFrom(
  'no-speech',
  'audio-capture',
  'not-allowed',
  'network',
  'service-not-allowed',
  'bad-grammar',
  'language-not-supported'
);

describe('useSpeechRecognition - Property-Based Tests', () => {
  let mockRecognition: MockSpeechRecognition;

  beforeEach(() => {
    mockRecognition = new MockSpeechRecognition();
    (window as any).SpeechRecognition = vi.fn(() => mockRecognition);
  });

  afterEach(() => {
    delete (window as any).SpeechRecognition;
    delete (window as any).webkitSpeechRecognition;
    vi.clearAllMocks();
  });

  /**
   * Property 9: Speech Recognition Activation
   * 
   * **Validates: Requirements 5.2, 5.3**
   * 
   * For any microphone button press-and-hold action (simulated by startListening),
   * the Web Speech API should be activated with the configured source language,
   * and visual feedback should indicate recording status (isListening = true).
   */
  describe('Property 9: Speech Recognition Activation', () => {
    it('should activate Web Speech API with correct language for any valid language', async () => {
      await fc.assert(
        fc.asyncProperty(languageArbitrary, async (language) => {
          const { result, unmount } = renderHook(() => useSpeechRecognition());

          // Wait for hook to initialize
          await waitFor(() => {
            expect(result.current.isSupported).toBe(true);
          });

          // Start listening with the generated language
          act(() => {
            result.current.startListening(language);
          });

          // Property: isListening should be true (visual feedback)
          await waitFor(() => {
            expect(result.current.isListening).toBe(true);
          });

          // Property: language should be set correctly
          expect(mockRecognition.lang).toBe(LANGUAGE_CODES[language]);

          // Cleanup
          act(() => {
            result.current.stopListening();
          });
          unmount();
        }),
        { numRuns: 100 }
      );
    });

    it('should provide visual feedback (isListening=true) immediately after activation for any language', async () => {
      await fc.assert(
        fc.asyncProperty(languageArbitrary, async (language) => {
          const { result, unmount } = renderHook(() => useSpeechRecognition());

          await waitFor(() => {
            expect(result.current.isSupported).toBe(true);
          });

          // Initially not listening
          expect(result.current.isListening).toBe(false);

          // Start listening
          act(() => {
            result.current.startListening(language);
          });

          // Property: Visual feedback should be provided (isListening becomes true)
          await waitFor(() => {
            expect(result.current.isListening).toBe(true);
          });

          // Cleanup
          act(() => {
            result.current.stopListening();
          });
          unmount();
        }),
        { numRuns: 100 }
      );
    });

    it('should reset transcript when starting new recognition session for any language', async () => {
      await fc.assert(
        fc.asyncProperty(
          languageArbitrary,
          fc.string({ minLength: 1, maxLength: 100 }),
          languageArbitrary,
          async (lang1, transcript, lang2) => {
            const { result, unmount } = renderHook(() => useSpeechRecognition());

            await waitFor(() => {
              expect(result.current.isSupported).toBe(true);
            });

            // First session
            act(() => {
              result.current.startListening(lang1);
            });

            await waitFor(() => {
              expect(result.current.isListening).toBe(true);
            });

            // Simulate result
            act(() => {
              mockRecognition.simulateResult(transcript, true);
            });

            await waitFor(() => {
              expect(result.current.transcript).toBe(transcript);
            });

            // Stop first session
            act(() => {
              result.current.stopListening();
            });

            await waitFor(() => {
              expect(result.current.isListening).toBe(false);
            });

            // Start new session
            act(() => {
              result.current.startListening(lang2);
            });

            // Property: Transcript should be reset to empty string
            await waitFor(() => {
              expect(result.current.transcript).toBe('');
            });

            // Cleanup
            act(() => {
              result.current.stopListening();
            });
            unmount();
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  /**
   * Property 10: Speech-to-Text Conversion
   * 
   * **Validates: Requirements 5.4, 5.5**
   * 
   * For any successful speech recognition session, when the microphone button
   * is released (simulated by stop), the transcribed text should populate
   * the input field (transcript state).
   */
  describe('Property 10: Speech-to-Text Conversion', () => {
    it('should populate transcript with any recognized text', async () => {
      await fc.assert(
        fc.asyncProperty(
          languageArbitrary,
          fc.string({ minLength: 1, maxLength: 500 }),
          async (language, recognizedText) => {
            const { result, unmount } = renderHook(() => useSpeechRecognition());

            await waitFor(() => {
              expect(result.current.isSupported).toBe(true);
            });

            // Start listening
            act(() => {
              result.current.startListening(language);
            });

            await waitFor(() => {
              expect(result.current.isListening).toBe(true);
            });

            // Simulate speech recognition result
            act(() => {
              mockRecognition.simulateResult(recognizedText, true);
            });

            // Property: Transcript should contain the recognized text
            await waitFor(() => {
              expect(result.current.transcript).toBe(recognizedText);
            });

            // Stop listening (release button)
            act(() => {
              result.current.stopListening();
            });

            // Property: Transcript should persist after stopping
            expect(result.current.transcript).toBe(recognizedText);

            // Cleanup
            unmount();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should handle interim results for any partial transcript', async () => {
      await fc.assert(
        fc.asyncProperty(
          languageArbitrary,
          fc.string({ minLength: 1, maxLength: 100 }),
          async (language, partialText) => {
            const { result, unmount } = renderHook(() => useSpeechRecognition());

            await waitFor(() => {
              expect(result.current.isSupported).toBe(true);
            });

            act(() => {
              result.current.startListening(language);
            });

            await waitFor(() => {
              expect(result.current.isListening).toBe(true);
            });

            // Simulate interim result (not final)
            act(() => {
              mockRecognition.simulateResult(partialText, false);
            });

            // Property: Interim results should also populate transcript
            await waitFor(() => {
              expect(result.current.transcript).toBe(partialText);
            });

            // Cleanup
            act(() => {
              result.current.stopListening();
            });
            unmount();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should preserve final transcript over interim results', async () => {
      await fc.assert(
        fc.asyncProperty(
          languageArbitrary,
          fc.string({ minLength: 1, maxLength: 100 }),
          fc.string({ minLength: 1, maxLength: 100 }),
          async (language, interimText, finalText) => {
            // Skip if texts are the same to ensure we're testing the override
            fc.pre(interimText !== finalText);

            const { result, unmount } = renderHook(() => useSpeechRecognition());

            await waitFor(() => {
              expect(result.current.isSupported).toBe(true);
            });

            act(() => {
              result.current.startListening(language);
            });

            await waitFor(() => {
              expect(result.current.isListening).toBe(true);
            });

            // Simulate interim result first
            act(() => {
              mockRecognition.simulateResult(interimText, false);
            });

            await waitFor(() => {
              expect(result.current.transcript).toBe(interimText);
            });

            // Simulate final result
            act(() => {
              mockRecognition.simulateResult(finalText, true);
            });

            // Property: Final result should replace interim result
            await waitFor(() => {
              expect(result.current.transcript).toBe(finalText);
            });

            // Cleanup
            act(() => {
              result.current.stopListening();
            });
            unmount();
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  /**
   * Property 11: Speech Recognition Error Handling
   * 
   * **Validates: Requirements 5.6**
   * 
   * For any speech recognition failure, the system should display an error
   * message (error state is set) and keep the text input field enabled
   * (isListening becomes false, allowing manual entry).
   */
  describe('Property 11: Speech Recognition Error Handling', () => {
    it('should set error state for any error type', async () => {
      await fc.assert(
        fc.asyncProperty(
          languageArbitrary,
          errorTypeArbitrary,
          async (language, errorType) => {
            // Skip 'aborted' as it's not treated as an error
            fc.pre(errorType !== 'aborted');

            const { result, unmount } = renderHook(() => useSpeechRecognition());

            await waitFor(() => {
              expect(result.current.isSupported).toBe(true);
            });

            act(() => {
              result.current.startListening(language);
            });

            await waitFor(() => {
              expect(result.current.isListening).toBe(true);
            });

            // Simulate error
            act(() => {
              mockRecognition.simulateError(errorType);
            });

            // Property: Error should be set
            await waitFor(() => {
              expect(result.current.error).not.toBeNull();
              expect(result.current.error?.message).toBeTruthy();
            });

            // Property: isListening should be false (enables manual text entry)
            expect(result.current.isListening).toBe(false);

            // Cleanup
            unmount();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should stop listening (enable manual entry) on any error', async () => {
      await fc.assert(
        fc.asyncProperty(
          languageArbitrary,
          errorTypeArbitrary,
          async (language, errorType) => {
            fc.pre(errorType !== 'aborted');

            const { result, unmount } = renderHook(() => useSpeechRecognition());

            await waitFor(() => {
              expect(result.current.isSupported).toBe(true);
            });

            act(() => {
              result.current.startListening(language);
            });

            await waitFor(() => {
              expect(result.current.isListening).toBe(true);
            });

            // Simulate error
            act(() => {
              mockRecognition.simulateError(errorType);
            });

            // Property: Should stop listening to allow manual text entry
            await waitFor(() => {
              expect(result.current.isListening).toBe(false);
            });

            // Cleanup
            unmount();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should clear previous errors when starting new recognition session', async () => {
      await fc.assert(
        fc.asyncProperty(
          languageArbitrary,
          errorTypeArbitrary,
          languageArbitrary,
          async (lang1, errorType, lang2) => {
            fc.pre(errorType !== 'aborted');

            const { result, unmount } = renderHook(() => useSpeechRecognition());

            await waitFor(() => {
              expect(result.current.isSupported).toBe(true);
            });

            // First session with error
            act(() => {
              result.current.startListening(lang1);
            });

            await waitFor(() => {
              expect(result.current.isListening).toBe(true);
            });

            act(() => {
              mockRecognition.simulateError(errorType);
            });

            await waitFor(() => {
              expect(result.current.error).not.toBeNull();
            });

            // Start new session
            act(() => {
              result.current.startListening(lang2);
            });

            // Property: Error should be cleared when starting new session
            await waitFor(() => {
              expect(result.current.error).toBeNull();
            });

            // Cleanup
            act(() => {
              result.current.stopListening();
            });
            unmount();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should provide user-friendly error messages for known error types', async () => {
      const knownErrors = fc.constantFrom(
        'no-speech',
        'audio-capture',
        'not-allowed',
        'network'
      );

      await fc.assert(
        fc.asyncProperty(languageArbitrary, knownErrors, async (language, errorType) => {
          const { result, unmount } = renderHook(() => useSpeechRecognition());

          await waitFor(() => {
            expect(result.current.isSupported).toBe(true);
          });

          act(() => {
            result.current.startListening(language);
          });

          await waitFor(() => {
            expect(result.current.isListening).toBe(true);
          });

          act(() => {
            mockRecognition.simulateError(errorType);
          });

          // Property: Error message should be user-friendly (not just the error code)
          await waitFor(() => {
            expect(result.current.error).not.toBeNull();
            const errorMessage = result.current.error?.message || '';
            
            // Should not just be the error type itself
            expect(errorMessage).not.toBe(errorType);
            
            // Should contain helpful information
            expect(errorMessage.length).toBeGreaterThan(errorType.length);
          });

          // Cleanup
          unmount();
        }),
        { numRuns: 100 }
      );
    });

    it('should handle aborted recognition without setting error', async () => {
      await fc.assert(
        fc.asyncProperty(languageArbitrary, async (language) => {
          const { result, unmount } = renderHook(() => useSpeechRecognition());

          await waitFor(() => {
            expect(result.current.isSupported).toBe(true);
          });

          act(() => {
            result.current.startListening(language);
          });

          await waitFor(() => {
            expect(result.current.isListening).toBe(true);
          });

          // Simulate aborted (user stopped, not an error)
          act(() => {
            mockRecognition.simulateError('aborted');
          });

          // Property: Aborted should not set error (it's intentional user action)
          await waitFor(() => {
            expect(result.current.error).toBeNull();
          });

          // Cleanup
          unmount();
        }),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Additional Property: Language Configuration Consistency
   * 
   * For any language, the hook should consistently use the correct language code
   * from LANGUAGE_CODES mapping.
   */
  describe('Additional Property: Language Configuration Consistency', () => {
    it('should always use correct language code from LANGUAGE_CODES for any language', async () => {
      await fc.assert(
        fc.asyncProperty(languageArbitrary, async (language) => {
          const { result, unmount } = renderHook(() => useSpeechRecognition());

          await waitFor(() => {
            expect(result.current.isSupported).toBe(true);
          });

          act(() => {
            result.current.startListening(language);
          });

          // Property: Language code should match LANGUAGE_CODES mapping
          expect(mockRecognition.lang).toBe(LANGUAGE_CODES[language]);

          // Cleanup
          act(() => {
            result.current.stopListening();
          });
          unmount();
        }),
        { numRuns: 100 }
      );
    });
  });
});
