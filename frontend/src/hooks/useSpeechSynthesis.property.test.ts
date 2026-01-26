/**
 * Property-Based Tests for useSpeechSynthesis hook
 * 
 * Tests universal properties that should hold across all valid inputs
 * using fast-check for property-based testing.
 * 
 * Feature: samanvay-mandi
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as fc from 'fast-check';
import { useSpeechSynthesis } from './useSpeechSynthesis';
import type { Language } from '../types';
import { LANGUAGE_CODES } from '../types';

// Mock SpeechSynthesisUtterance
class MockSpeechSynthesisUtterance {
  text: string;
  lang: string;
  voice: SpeechSynthesisVoice | null;
  onstart: ((event: SpeechSynthesisEvent) => void) | null;
  onend: ((event: SpeechSynthesisEvent) => void) | null;
  onerror: ((event: SpeechSynthesisErrorEvent) => void) | null;

  constructor(text: string) {
    this.text = text;
    this.lang = '';
    this.voice = null;
    this.onstart = null;
    this.onend = null;
    this.onerror = null;
  }

  // Helper method to simulate speech start
  simulateStart() {
    if (this.onstart) {
      this.onstart({} as SpeechSynthesisEvent);
    }
  }

  // Helper method to simulate speech end
  simulateEnd() {
    if (this.onend) {
      this.onend({} as SpeechSynthesisEvent);
    }
  }

  // Helper method to simulate error
  simulateError(errorType: SpeechSynthesisErrorCode) {
    if (this.onerror) {
      this.onerror({ error: errorType } as SpeechSynthesisErrorEvent);
    }
  }
}

// Mock SpeechSynthesisVoice
class MockSpeechSynthesisVoice implements SpeechSynthesisVoice {
  default: boolean;
  lang: string;
  localService: boolean;
  name: string;
  voiceURI: string;

  constructor(lang: string, name: string, isDefault = false) {
    this.lang = lang;
    this.name = name;
    this.default = isDefault;
    this.localService = true;
    this.voiceURI = name;
  }
}

// Mock voices for all supported languages
const mockVoices = [
  new MockSpeechSynthesisVoice('hi-IN', 'Hindi Voice'),
  new MockSpeechSynthesisVoice('en-IN', 'English Voice', true),
  new MockSpeechSynthesisVoice('ta-IN', 'Tamil Voice'),
  new MockSpeechSynthesisVoice('mr-IN', 'Marathi Voice'),
  new MockSpeechSynthesisVoice('bn-IN', 'Bengali Voice'),
];

// Arbitrary for Language type
const languageArbitrary = fc.constantFrom<Language>('hi', 'en', 'ta', 'mr', 'bn');

// Arbitrary for text to speak (non-empty strings)
const textArbitrary = fc.string({ minLength: 1, maxLength: 500 });

// Arbitrary for speech synthesis error types
const errorTypeArbitrary = fc.constantFrom<SpeechSynthesisErrorCode>(
  'canceled',
  'interrupted',
  'audio-busy',
  'audio-hardware',
  'network',
  'synthesis-unavailable',
  'synthesis-failed',
  'language-unavailable',
  'voice-unavailable',
  'text-too-long',
  'invalid-argument',
  'not-allowed'
);

describe('useSpeechSynthesis - Property-Based Tests', () => {
  let currentUtterance: MockSpeechSynthesisUtterance | null = null;
  let mockSpeechSynthesis: any;

  beforeEach(() => {
    currentUtterance = null;

    // Mock speechSynthesis
    mockSpeechSynthesis = {
      speak: vi.fn((utterance: MockSpeechSynthesisUtterance) => {
        currentUtterance = utterance;
        // Simulate async start
        setTimeout(() => {
          utterance.simulateStart();
        }, 0);
      }),
      cancel: vi.fn(() => {
        if (currentUtterance) {
          currentUtterance.simulateEnd();
          currentUtterance = null;
        }
      }),
      getVoices: vi.fn(() => mockVoices),
      speaking: false,
      pending: false,
      paused: false,
      onvoiceschanged: null as (() => void) | null,
    };

    Object.defineProperty(window, 'speechSynthesis', {
      writable: true,
      configurable: true,
      value: mockSpeechSynthesis,
    });

    // Mock SpeechSynthesisUtterance constructor
    (globalThis as any).SpeechSynthesisUtterance = vi.fn((text: string) => {
      return new MockSpeechSynthesisUtterance(text);
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
    currentUtterance = null;
  });

  /**
   * Property 13: Text-to-Speech Playback
   * 
   * **Validates: Requirements 6.2, 6.3**
   * 
   * For any speaker icon click (simulated by speak()), the system should invoke
   * window.speechSynthesis.speak() with the translated text and a voice matching
   * the target language.
   */
  describe('Property 13: Text-to-Speech Playback', () => {
    it('should invoke speechSynthesis.speak() for any non-empty text and language', async () => {
      await fc.assert(
        fc.asyncProperty(textArbitrary, languageArbitrary, async (text: string, language: Language) => {
          const { result, unmount } = renderHook(() => useSpeechSynthesis());

          await waitFor(() => {
            expect(result.current.isSupported).toBe(true);
          });

          // Speak the text
          act(() => {
            result.current.speak(text, language);
          });

          // Property: speechSynthesis.speak() should be called
          await waitFor(() => {
            expect(mockSpeechSynthesis.speak).toHaveBeenCalled();
          });

          // Property: The utterance should contain the correct text
          expect(currentUtterance?.text).toBe(text);

          // Cleanup
          act(() => {
            result.current.stop();
          });
          unmount();
        }),
        { numRuns: 100 }
      );
    });

    it('should use voice matching target language for any language', async () => {
      await fc.assert(
        fc.asyncProperty(textArbitrary, languageArbitrary, async (text: string, language: Language) => {
          const { result, unmount } = renderHook(() => useSpeechSynthesis());

          await waitFor(() => {
            expect(result.current.isSupported).toBe(true);
          });

          act(() => {
            result.current.speak(text, language);
          });

          await waitFor(() => {
            expect(mockSpeechSynthesis.speak).toHaveBeenCalled();
          });

          // Property: Language code should match LANGUAGE_CODES mapping
          expect(currentUtterance?.lang).toBe(LANGUAGE_CODES[language]);

          // Property: Voice should match the language (if available)
          if (currentUtterance?.voice) {
            const expectedLangCode = LANGUAGE_CODES[language];
            const voiceLang = currentUtterance.voice.lang;
            
            // Voice should either match exactly or start with the language prefix
            const languagePrefix = expectedLangCode.split('-')[0];
            expect(
              voiceLang === expectedLangCode || voiceLang.startsWith(languagePrefix)
            ).toBe(true);
          }

          // Cleanup
          act(() => {
            result.current.stop();
          });
          unmount();
        }),
        { numRuns: 100 }
      );
    });

    it('should set isSpeaking to true when playback starts for any text', async () => {
      await fc.assert(
        fc.asyncProperty(textArbitrary, languageArbitrary, async (text: string, language: Language) => {
          const { result, unmount } = renderHook(() => useSpeechSynthesis());

          await waitFor(() => {
            expect(result.current.isSupported).toBe(true);
          });

          // Initially not speaking
          expect(result.current.isSpeaking).toBe(false);

          act(() => {
            result.current.speak(text, language);
          });

          // Property: isSpeaking should become true when playback starts
          await waitFor(() => {
            expect(result.current.isSpeaking).toBe(true);
          });

          // Cleanup
          act(() => {
            result.current.stop();
          });
          unmount();
        }),
        { numRuns: 100 }
      );
    });

    it('should handle special characters in text for any language', async () => {
      const specialTextArbitrary = fc.string({
        minLength: 1,
        maxLength: 100,
      }).map((s: string) => s + '!@#$%^&*()_+-=[]{}|;:,.<>?');

      await fc.assert(
        fc.asyncProperty(specialTextArbitrary, languageArbitrary, async (text: string, language: Language) => {
          const { result, unmount } = renderHook(() => useSpeechSynthesis());

          await waitFor(() => {
            expect(result.current.isSupported).toBe(true);
          });

          act(() => {
            result.current.speak(text, language);
          });

          // Property: Should handle special characters without error
          await waitFor(() => {
            expect(mockSpeechSynthesis.speak).toHaveBeenCalled();
            expect(currentUtterance?.text).toBe(text);
          });

          // Cleanup
          act(() => {
            result.current.stop();
          });
          unmount();
        }),
        { numRuns: 50 }
      );
    });

    it('should cancel previous speech before starting new one for any text sequence', async () => {
      await fc.assert(
        fc.asyncProperty(
          textArbitrary,
          languageArbitrary,
          textArbitrary,
          languageArbitrary,
          async (text1: string, lang1: Language, text2: string, lang2: Language) => {
            const { result, unmount } = renderHook(() => useSpeechSynthesis());

            await waitFor(() => {
              expect(result.current.isSupported).toBe(true);
            });

            // Start first speech
            act(() => {
              result.current.speak(text1, lang1);
            });

            await waitFor(() => {
              expect(result.current.isSpeaking).toBe(true);
            });

            const cancelCallsBefore = mockSpeechSynthesis.cancel.mock.calls.length;

            // Start second speech
            act(() => {
              result.current.speak(text2, lang2);
            });

            // Property: cancel should be called to stop previous speech
            await waitFor(() => {
              expect(mockSpeechSynthesis.cancel.mock.calls.length).toBeGreaterThan(
                cancelCallsBefore
              );
            });

            // Cleanup
            act(() => {
              result.current.stop();
            });
            unmount();
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  /**
   * Property 14: TTS Playback Control
   * 
   * **Validates: Requirements 6.5**
   * 
   * For any active TTS playback, clicking the speaker icon again (simulated by stop())
   * should immediately stop the speech synthesis and reset the playback state
   * (isSpeaking becomes false).
   */
  describe('Property 14: TTS Playback Control', () => {
    it('should stop speech synthesis immediately for any active playback', async () => {
      await fc.assert(
        fc.asyncProperty(textArbitrary, languageArbitrary, async (text: string, language: Language) => {
          const { result, unmount } = renderHook(() => useSpeechSynthesis());

          await waitFor(() => {
            expect(result.current.isSupported).toBe(true);
          });

          // Start speaking
          act(() => {
            result.current.speak(text, language);
          });

          await waitFor(() => {
            expect(result.current.isSpeaking).toBe(true);
          });

          // Stop speaking
          act(() => {
            result.current.stop();
          });

          // Property: speechSynthesis.cancel() should be called
          expect(mockSpeechSynthesis.cancel).toHaveBeenCalled();

          // Cleanup
          unmount();
        }),
        { numRuns: 100 }
      );
    });

    it('should reset isSpeaking to false after stopping for any text', async () => {
      await fc.assert(
        fc.asyncProperty(textArbitrary, languageArbitrary, async (text: string, language: Language) => {
          const { result, unmount } = renderHook(() => useSpeechSynthesis());

          await waitFor(() => {
            expect(result.current.isSupported).toBe(true);
          });

          act(() => {
            result.current.speak(text, language);
          });

          await waitFor(() => {
            expect(result.current.isSpeaking).toBe(true);
          });

          act(() => {
            result.current.stop();
          });

          // Property: isSpeaking should be reset to false
          await waitFor(() => {
            expect(result.current.isSpeaking).toBe(false);
          });

          // Cleanup
          unmount();
        }),
        { numRuns: 100 }
      );
    });

    it('should handle stop() when not speaking without error', async () => {
      await fc.assert(
        fc.asyncProperty(async () => {
          const { result, unmount } = renderHook(() => useSpeechSynthesis());

          await waitFor(() => {
            expect(result.current.isSupported).toBe(true);
          });

          // Not speaking
          expect(result.current.isSpeaking).toBe(false);

          // Try to stop
          act(() => {
            result.current.stop();
          });

          // Property: Should not throw error or call cancel when not speaking
          expect(mockSpeechSynthesis.cancel).not.toHaveBeenCalled();
          expect(result.current.error).toBeNull();

          // Cleanup
          unmount();
        }),
        { numRuns: 100 }
      );
    });

    it('should handle rapid speak/stop cycles for any text', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(textArbitrary, { minLength: 2, maxLength: 5 }),
          languageArbitrary,
          async (texts: string[], language: Language) => {
            const { result, unmount } = renderHook(() => useSpeechSynthesis());

            await waitFor(() => {
              expect(result.current.isSupported).toBe(true);
            });

            // Perform rapid speak/stop cycles
            for (const text of texts) {
              act(() => {
                result.current.speak(text, language);
              });

              await waitFor(() => {
                expect(result.current.isSpeaking).toBe(true);
              });

              act(() => {
                result.current.stop();
              });

              await waitFor(() => {
                expect(result.current.isSpeaking).toBe(false);
              });
            }

            // Property: Should handle all cycles without error
            expect(result.current.error).toBeNull();

            // Cleanup
            unmount();
          }
        ),
        { numRuns: 20 }
      );
    });

    it('should reset isSpeaking when speech ends naturally for any text', async () => {
      await fc.assert(
        fc.asyncProperty(textArbitrary, languageArbitrary, async (text: string, language: Language) => {
          const { result, unmount } = renderHook(() => useSpeechSynthesis());

          await waitFor(() => {
            expect(result.current.isSupported).toBe(true);
          });

          // Mock speak to simulate natural end
          mockSpeechSynthesis.speak.mockImplementation(
            (utterance: MockSpeechSynthesisUtterance) => {
              currentUtterance = utterance;
              setTimeout(() => {
                utterance.simulateStart();
                // Simulate natural end after a short delay
                setTimeout(() => {
                  utterance.simulateEnd();
                }, 10);
              }, 0);
            }
          );

          act(() => {
            result.current.speak(text, language);
          });

          await waitFor(() => {
            expect(result.current.isSpeaking).toBe(true);
          });

          // Property: isSpeaking should become false when speech ends naturally
          await waitFor(
            () => {
              expect(result.current.isSpeaking).toBe(false);
            },
            { timeout: 100 }
          );

          // Cleanup
          unmount();
        }),
        { numRuns: 50 }
      );
    });
  });

  /**
   * Additional Property: Error Handling
   * 
   * For any synthesis error (except 'canceled'), the system should set error state
   * and reset isSpeaking to false.
   */
  describe('Additional Property: Error Handling', () => {
    it('should set error state for any synthesis error except canceled', async () => {
      await fc.assert(
        fc.asyncProperty(
          textArbitrary,
          languageArbitrary,
          errorTypeArbitrary,
          async (text: string, language: Language, errorType: SpeechSynthesisErrorCode) => {
            // Skip 'canceled' as it's not treated as an error
            fc.pre(errorType !== 'canceled');

            const { result, unmount } = renderHook(() => useSpeechSynthesis());

            await waitFor(() => {
              expect(result.current.isSupported).toBe(true);
            });

            // Mock speak to simulate error
            mockSpeechSynthesis.speak.mockImplementation(
              (utterance: MockSpeechSynthesisUtterance) => {
                currentUtterance = utterance;
                setTimeout(() => {
                  utterance.simulateStart();
                  setTimeout(() => {
                    utterance.simulateError(errorType);
                  }, 10);
                }, 0);
              }
            );

            act(() => {
              result.current.speak(text, language);
            });

            await waitFor(() => {
              expect(result.current.isSpeaking).toBe(true);
            });

            // Property: Error should be set
            await waitFor(
              () => {
                expect(result.current.error).not.toBeNull();
                expect(result.current.error?.message).toBeTruthy();
              },
              { timeout: 100 }
            );

            // Property: isSpeaking should be reset to false
            expect(result.current.isSpeaking).toBe(false);

            // Cleanup
            unmount();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should not set error for canceled synthesis', async () => {
      await fc.assert(
        fc.asyncProperty(textArbitrary, languageArbitrary, async (text: string, language: Language) => {
          const { result, unmount } = renderHook(() => useSpeechSynthesis());

          await waitFor(() => {
            expect(result.current.isSupported).toBe(true);
          });

          // Mock speak to simulate canceled
          mockSpeechSynthesis.speak.mockImplementation(
            (utterance: MockSpeechSynthesisUtterance) => {
              currentUtterance = utterance;
              setTimeout(() => {
                utterance.simulateStart();
                setTimeout(() => {
                  utterance.simulateError('canceled');
                }, 10);
              }, 0);
            }
          );

          act(() => {
            result.current.speak(text, language);
          });

          await waitFor(() => {
            expect(result.current.isSpeaking).toBe(true);
          });

          // Wait for canceled event
          await waitFor(
            () => {
              expect(result.current.isSpeaking).toBe(false);
            },
            { timeout: 100 }
          );

          // Property: Should not set error for canceled (intentional user action)
          expect(result.current.error).toBeNull();

          // Cleanup
          unmount();
        }),
        { numRuns: 50 }
      );
    });

    it('should clear previous errors when starting new speech for any text', async () => {
      await fc.assert(
        fc.asyncProperty(
          textArbitrary,
          languageArbitrary,
          errorTypeArbitrary,
          textArbitrary,
          languageArbitrary,
          async (text1: string, lang1: Language, errorType: SpeechSynthesisErrorCode, text2: string, lang2: Language) => {
            fc.pre(errorType !== 'canceled');

            const { result, unmount } = renderHook(() => useSpeechSynthesis());

            await waitFor(() => {
              expect(result.current.isSupported).toBe(true);
            });

            // First speech with error
            mockSpeechSynthesis.speak.mockImplementation(
              (utterance: MockSpeechSynthesisUtterance) => {
                currentUtterance = utterance;
                setTimeout(() => {
                  utterance.simulateStart();
                  setTimeout(() => {
                    utterance.simulateError(errorType);
                  }, 10);
                }, 0);
              }
            );

            act(() => {
              result.current.speak(text1, lang1);
            });

            await waitFor(
              () => {
                expect(result.current.error).not.toBeNull();
              },
              { timeout: 100 }
            );

            // Reset mock for second speech (no error)
            mockSpeechSynthesis.speak.mockImplementation(
              (utterance: MockSpeechSynthesisUtterance) => {
                currentUtterance = utterance;
                setTimeout(() => {
                  utterance.simulateStart();
                }, 0);
              }
            );

            // Start new speech
            act(() => {
              result.current.speak(text2, lang2);
            });

            // Property: Error should be cleared when starting new speech
            await waitFor(() => {
              expect(result.current.error).toBeNull();
            });

            // Cleanup
            act(() => {
              result.current.stop();
            });
            unmount();
          }
        ),
        { numRuns: 30 }
      );
    });
  });

  /**
   * Additional Property: Empty/Whitespace Text Handling
   * 
   * For any empty or whitespace-only text, the system should not invoke
   * speechSynthesis.speak() and should set an appropriate error.
   */
  describe('Additional Property: Empty/Whitespace Text Handling', () => {
    it('should not speak and set error for empty or whitespace-only text', async () => {
      const whitespaceArbitrary = fc
        .integer({ min: 0, max: 10 })
        .map((n: number) => ' '.repeat(n));

      await fc.assert(
        fc.asyncProperty(whitespaceArbitrary, languageArbitrary, async (text: string, language: Language) => {
          const { result, unmount } = renderHook(() => useSpeechSynthesis());

          await waitFor(() => {
            expect(result.current.isSupported).toBe(true);
          });

          act(() => {
            result.current.speak(text, language);
          });

          // Property: Should not call speechSynthesis.speak() for empty/whitespace text
          expect(mockSpeechSynthesis.speak).not.toHaveBeenCalled();

          // Property: Should set error
          expect(result.current.error).not.toBeNull();
          expect(result.current.error?.message).toContain('No text provided');

          // Cleanup
          unmount();
        }),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Additional Property: Language Code Consistency
   * 
   * For any language, the hook should consistently use the correct language code
   * from LANGUAGE_CODES mapping.
   */
  describe('Additional Property: Language Code Consistency', () => {
    it('should always use correct language code from LANGUAGE_CODES for any language', async () => {
      await fc.assert(
        fc.asyncProperty(textArbitrary, languageArbitrary, async (text: string, language: Language) => {
          const { result, unmount } = renderHook(() => useSpeechSynthesis());

          await waitFor(() => {
            expect(result.current.isSupported).toBe(true);
          });

          act(() => {
            result.current.speak(text, language);
          });

          await waitFor(() => {
            expect(mockSpeechSynthesis.speak).toHaveBeenCalled();
          });

          // Property: Language code should match LANGUAGE_CODES mapping
          expect(currentUtterance?.lang).toBe(LANGUAGE_CODES[language]);

          // Cleanup
          act(() => {
            result.current.stop();
          });
          unmount();
        }),
        { numRuns: 100 }
      );
    });
  });
});
