/**
 * Unit tests for useSpeechSynthesis hook
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { useSpeechSynthesis } from './useSpeechSynthesis';
import { Language } from '../types';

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

// Mock voices
const mockVoices = [
  new MockSpeechSynthesisVoice('hi-IN', 'Hindi Voice'),
  new MockSpeechSynthesisVoice('en-IN', 'English Voice', true),
  new MockSpeechSynthesisVoice('ta-IN', 'Tamil Voice'),
  new MockSpeechSynthesisVoice('mr-IN', 'Marathi Voice'),
  new MockSpeechSynthesisVoice('bn-IN', 'Bengali Voice'),
];

// Mock speechSynthesis
const mockSpeechSynthesis = {
  speak: vi.fn(),
  cancel: vi.fn(),
  pause: vi.fn(),
  resume: vi.fn(),
  getVoices: vi.fn(() => mockVoices),
  speaking: false,
  pending: false,
  paused: false,
  onvoiceschanged: null as (() => void) | null,
};

describe('useSpeechSynthesis', () => {
  let currentUtterance: MockSpeechSynthesisUtterance | null = null;

  beforeEach(() => {
    // Reset mocks
    vi.clearAllMocks();
    currentUtterance = null;

    // Mock window.speechSynthesis
    Object.defineProperty(window, 'speechSynthesis', {
      writable: true,
      configurable: true,
      value: mockSpeechSynthesis,
    });

    // Mock SpeechSynthesisUtterance constructor
    global.SpeechSynthesisUtterance = vi.fn((text: string) => {
      currentUtterance = new MockSpeechSynthesisUtterance(text);
      return currentUtterance as any;
    }) as any;

    // Reset mock implementations
    mockSpeechSynthesis.speak.mockImplementation((utterance: MockSpeechSynthesisUtterance) => {
      // Simulate async start
      setTimeout(() => {
        if (utterance.onstart) {
          utterance.onstart({} as SpeechSynthesisEvent);
        }
      }, 0);
    });

    mockSpeechSynthesis.cancel.mockImplementation(() => {
      if (currentUtterance && currentUtterance.onend) {
        currentUtterance.onend({} as SpeechSynthesisEvent);
      }
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Browser Support', () => {
    it('should detect speech synthesis support', () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      expect(result.current.isSupported).toBe(true);
    });

    it('should detect lack of speech synthesis support', () => {
      // Remove speechSynthesis from window
      Object.defineProperty(window, 'speechSynthesis', {
        writable: true,
        configurable: true,
        value: undefined,
      });

      const { result } = renderHook(() => useSpeechSynthesis());
      expect(result.current.isSupported).toBe(false);
      expect(result.current.error).toBeTruthy();
      expect(result.current.error?.message).toContain('not supported');
    });
  });

  describe('Voice Loading', () => {
    it('should load available voices on mount', async () => {
      renderHook(() => useSpeechSynthesis());
      
      await waitFor(() => {
        expect(mockSpeechSynthesis.getVoices).toHaveBeenCalled();
      });
    });

    it('should handle voiceschanged event', async () => {
      const { rerender } = renderHook(() => useSpeechSynthesis());
      
      // Trigger voiceschanged event
      act(() => {
        if (mockSpeechSynthesis.onvoiceschanged) {
          mockSpeechSynthesis.onvoiceschanged();
        }
      });

      rerender();
      
      await waitFor(() => {
        expect(mockSpeechSynthesis.getVoices).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('speak() function', () => {
    it('should speak text in the specified language', async () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      act(() => {
        result.current.speak('Hello', 'en');
      });

      await waitFor(() => {
        expect(mockSpeechSynthesis.speak).toHaveBeenCalled();
        expect(currentUtterance?.text).toBe('Hello');
        expect(currentUtterance?.lang).toBe('en-IN');
      });
    });

    it('should select appropriate voice for language', async () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      act(() => {
        result.current.speak('नमस्ते', 'hi');
      });

      await waitFor(() => {
        expect(currentUtterance?.voice?.lang).toBe('hi-IN');
        expect(currentUtterance?.voice?.name).toBe('Hindi Voice');
      });
    });

    it('should set isSpeaking to true when speaking starts', async () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      act(() => {
        result.current.speak('Hello', 'en');
      });

      await waitFor(() => {
        expect(result.current.isSpeaking).toBe(true);
      });
    });

    it('should handle empty text gracefully', () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      act(() => {
        result.current.speak('', 'en');
      });

      expect(result.current.error).toBeTruthy();
      expect(result.current.error?.message).toContain('No text provided');
      expect(mockSpeechSynthesis.speak).not.toHaveBeenCalled();
    });

    it('should handle whitespace-only text gracefully', () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      act(() => {
        result.current.speak('   ', 'en');
      });

      expect(result.current.error).toBeTruthy();
      expect(result.current.error?.message).toContain('No text provided');
      expect(mockSpeechSynthesis.speak).not.toHaveBeenCalled();
    });

    it('should cancel previous speech before starting new one', async () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      act(() => {
        result.current.speak('First message', 'en');
      });

      await waitFor(() => {
        expect(result.current.isSpeaking).toBe(true);
      });

      act(() => {
        result.current.speak('Second message', 'en');
      });

      expect(mockSpeechSynthesis.cancel).toHaveBeenCalled();
    });

    it('should handle all supported languages', async () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      const languages: Language[] = ['hi', 'en', 'ta', 'mr', 'bn'];
      
      for (const lang of languages) {
        act(() => {
          result.current.speak('Test', lang);
        });

        await waitFor(() => {
          expect(mockSpeechSynthesis.speak).toHaveBeenCalled();
        });

        mockSpeechSynthesis.speak.mockClear();
      }
    });

    it('should fallback to default voice if language voice not found', async () => {
      // Mock voices without specific language
      mockSpeechSynthesis.getVoices.mockReturnValue([
        new MockSpeechSynthesisVoice('en-US', 'US English', true),
      ]);

      const { result } = renderHook(() => useSpeechSynthesis());
      
      act(() => {
        result.current.speak('Test', 'hi');
      });

      await waitFor(() => {
        expect(mockSpeechSynthesis.speak).toHaveBeenCalled();
        expect(currentUtterance?.voice?.default).toBe(true);
      });
    });
  });

  describe('stop() function', () => {
    it('should stop ongoing speech', async () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      act(() => {
        result.current.speak('Hello', 'en');
      });

      await waitFor(() => {
        expect(result.current.isSpeaking).toBe(true);
      });

      act(() => {
        result.current.stop();
      });

      expect(mockSpeechSynthesis.cancel).toHaveBeenCalled();
    });

    it('should set isSpeaking to false after stopping', async () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      act(() => {
        result.current.speak('Hello', 'en');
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
    });

    it('should do nothing if not speaking', () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      act(() => {
        result.current.stop();
      });

      expect(mockSpeechSynthesis.cancel).not.toHaveBeenCalled();
    });
  });

  describe('Error Handling', () => {
    it('should handle synthesis errors', async () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      mockSpeechSynthesis.speak.mockImplementation((utterance: MockSpeechSynthesisUtterance) => {
        setTimeout(() => {
          if (utterance.onerror) {
            utterance.onerror({
              error: 'synthesis-failed',
            } as SpeechSynthesisErrorEvent);
          }
        }, 0);
      });

      act(() => {
        result.current.speak('Hello', 'en');
      });

      await waitFor(() => {
        expect(result.current.error).toBeTruthy();
        expect(result.current.error?.message).toContain('synthesis failed');
        expect(result.current.isSpeaking).toBe(false);
      });
    });

    it('should handle network errors', async () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      mockSpeechSynthesis.speak.mockImplementation((utterance: MockSpeechSynthesisUtterance) => {
        setTimeout(() => {
          if (utterance.onerror) {
            utterance.onerror({
              error: 'network',
            } as SpeechSynthesisErrorEvent);
          }
        }, 0);
      });

      act(() => {
        result.current.speak('Hello', 'en');
      });

      await waitFor(() => {
        expect(result.current.error).toBeTruthy();
        expect(result.current.error?.message).toContain('Network error');
      });
    });

    it('should handle language unavailable error', async () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      mockSpeechSynthesis.speak.mockImplementation((utterance: MockSpeechSynthesisUtterance) => {
        setTimeout(() => {
          if (utterance.onerror) {
            utterance.onerror({
              error: 'language-unavailable',
            } as SpeechSynthesisErrorEvent);
          }
        }, 0);
      });

      act(() => {
        result.current.speak('Hello', 'en');
      });

      await waitFor(() => {
        expect(result.current.error).toBeTruthy();
        expect(result.current.error?.message).toContain('not available');
      });
    });

    it('should not treat canceled error as an error', async () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      mockSpeechSynthesis.speak.mockImplementation((utterance: MockSpeechSynthesisUtterance) => {
        setTimeout(() => {
          if (utterance.onerror) {
            utterance.onerror({
              error: 'canceled',
            } as SpeechSynthesisErrorEvent);
          }
        }, 0);
      });

      act(() => {
        result.current.speak('Hello', 'en');
      });

      await waitFor(() => {
        expect(result.current.isSpeaking).toBe(false);
      });

      // Should not set error for canceled
      expect(result.current.error).toBeNull();
    });

    it('should handle speak() when not supported', () => {
      Object.defineProperty(window, 'speechSynthesis', {
        writable: true,
        configurable: true,
        value: undefined,
      });

      const { result } = renderHook(() => useSpeechSynthesis());
      
      act(() => {
        result.current.speak('Hello', 'en');
      });

      expect(result.current.error).toBeTruthy();
      expect(result.current.error?.message).toContain('not available');
    });
  });

  describe('Cleanup', () => {
    it('should cancel speech on unmount', () => {
      const { unmount } = renderHook(() => useSpeechSynthesis());
      
      unmount();

      expect(mockSpeechSynthesis.cancel).toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long text', async () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      const longText = 'a'.repeat(10000);
      
      act(() => {
        result.current.speak(longText, 'en');
      });

      await waitFor(() => {
        expect(mockSpeechSynthesis.speak).toHaveBeenCalled();
        expect(currentUtterance?.text).toBe(longText);
      });
    });

    it('should handle special characters in text', async () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      const specialText = 'Hello! @#$%^&*() 123 नमस्ते';
      
      act(() => {
        result.current.speak(specialText, 'en');
      });

      await waitFor(() => {
        expect(mockSpeechSynthesis.speak).toHaveBeenCalled();
        expect(currentUtterance?.text).toBe(specialText);
      });
    });

    it('should handle rapid speak/stop cycles', async () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      for (let i = 0; i < 5; i++) {
        act(() => {
          result.current.speak(`Message ${i}`, 'en');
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

      expect(mockSpeechSynthesis.speak).toHaveBeenCalledTimes(5);
      expect(mockSpeechSynthesis.cancel).toHaveBeenCalledTimes(5);
    });
  });

  describe('Speech Completion', () => {
    it('should set isSpeaking to false when speech ends naturally', async () => {
      const { result } = renderHook(() => useSpeechSynthesis());
      
      mockSpeechSynthesis.speak.mockImplementation((utterance: MockSpeechSynthesisUtterance) => {
        setTimeout(() => {
          if (utterance.onstart) {
            utterance.onstart({} as SpeechSynthesisEvent);
          }
          // Simulate speech ending
          setTimeout(() => {
            if (utterance.onend) {
              utterance.onend({} as SpeechSynthesisEvent);
            }
          }, 10);
        }, 0);
      });

      act(() => {
        result.current.speak('Hello', 'en');
      });

      await waitFor(() => {
        expect(result.current.isSpeaking).toBe(true);
      });

      await waitFor(() => {
        expect(result.current.isSpeaking).toBe(false);
      }, { timeout: 100 });
    });
  });
});
