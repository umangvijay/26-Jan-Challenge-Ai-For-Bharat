/**
 * Unit tests for useSpeechRecognition hook
 * 
 * Tests browser compatibility, lifecycle management, and error handling
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { useSpeechRecognition } from './useSpeechRecognition';
import type { Language } from '../types';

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

describe('useSpeechRecognition', () => {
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

  describe('Browser Compatibility', () => {
    it('should detect when SpeechRecognition is supported', () => {
      const { result } = renderHook(() => useSpeechRecognition());
      expect(result.current.isSupported).toBe(true);
    });

    it('should detect when SpeechRecognition is not supported', () => {
      delete (window as any).SpeechRecognition;
      const { result } = renderHook(() => useSpeechRecognition());
      
      expect(result.current.isSupported).toBe(false);
      expect(result.current.error).toBeTruthy();
      expect(result.current.error?.message).toContain('not supported');
    });

    it('should support webkit prefixed API', () => {
      delete (window as any).SpeechRecognition;
      (window as any).webkitSpeechRecognition = vi.fn(() => mockRecognition);
      
      const { result } = renderHook(() => useSpeechRecognition());
      expect(result.current.isSupported).toBe(true);
    });
  });

  describe('Recognition Lifecycle', () => {
    it('should start listening when startListening is called', async () => {
      const { result } = renderHook(() => useSpeechRecognition());
      
      expect(result.current.isListening).toBe(false);
      
      act(() => {
        result.current.startListening('en');
      });

      await waitFor(() => {
        expect(result.current.isListening).toBe(true);
      });
    });

    it('should stop listening when stopListening is called', async () => {
      const { result } = renderHook(() => useSpeechRecognition());
      
      act(() => {
        result.current.startListening('en');
      });

      await waitFor(() => {
        expect(result.current.isListening).toBe(true);
      });

      act(() => {
        result.current.stopListening();
      });

      await waitFor(() => {
        expect(result.current.isListening).toBe(false);
      });
    });

    it('should set the correct language code', () => {
      const { result } = renderHook(() => useSpeechRecognition());
      
      act(() => {
        result.current.startListening('hi');
      });

      expect(mockRecognition.lang).toBe('hi-IN');
    });

    it('should configure recognition with correct settings', () => {
      renderHook(() => useSpeechRecognition());
      
      expect(mockRecognition.continuous).toBe(false);
      expect(mockRecognition.interimResults).toBe(true);
      expect(mockRecognition.maxAlternatives).toBe(1);
    });
  });

  describe('Transcript Handling', () => {
    it('should update transcript with final results', async () => {
      const { result } = renderHook(() => useSpeechRecognition());
      
      act(() => {
        result.current.startListening('en');
      });

      act(() => {
        mockRecognition.simulateResult('Hello world', true);
      });

      await waitFor(() => {
        expect(result.current.transcript).toBe('Hello world');
      });
    });

    it('should update transcript with interim results', async () => {
      const { result } = renderHook(() => useSpeechRecognition());
      
      act(() => {
        result.current.startListening('en');
      });

      act(() => {
        mockRecognition.simulateResult('Hello', false);
      });

      await waitFor(() => {
        expect(result.current.transcript).toBe('Hello');
      });
    });

    it('should reset transcript when starting new recognition', async () => {
      const { result } = renderHook(() => useSpeechRecognition());
      
      act(() => {
        result.current.startListening('en');
      });

      act(() => {
        mockRecognition.simulateResult('First message', true);
      });

      await waitFor(() => {
        expect(result.current.transcript).toBe('First message');
      });

      act(() => {
        result.current.stopListening();
      });

      act(() => {
        result.current.startListening('en');
      });

      await waitFor(() => {
        expect(result.current.transcript).toBe('');
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle no-speech error', async () => {
      const { result } = renderHook(() => useSpeechRecognition());
      
      act(() => {
        result.current.startListening('en');
      });

      act(() => {
        mockRecognition.simulateError('no-speech');
      });

      await waitFor(() => {
        expect(result.current.error).toBeTruthy();
        expect(result.current.error?.message).toContain('No speech detected');
        expect(result.current.isListening).toBe(false);
      });
    });

    it('should handle audio-capture error', async () => {
      const { result } = renderHook(() => useSpeechRecognition());
      
      act(() => {
        result.current.startListening('en');
      });

      act(() => {
        mockRecognition.simulateError('audio-capture');
      });

      await waitFor(() => {
        expect(result.current.error).toBeTruthy();
        expect(result.current.error?.message).toContain('Microphone not available');
      });
    });

    it('should handle not-allowed (permission denied) error', async () => {
      const { result } = renderHook(() => useSpeechRecognition());
      
      act(() => {
        result.current.startListening('en');
      });

      act(() => {
        mockRecognition.simulateError('not-allowed');
      });

      await waitFor(() => {
        expect(result.current.error).toBeTruthy();
        expect(result.current.error?.message).toContain('permission denied');
      });
    });

    it('should handle network error', async () => {
      const { result } = renderHook(() => useSpeechRecognition());
      
      act(() => {
        result.current.startListening('en');
      });

      act(() => {
        mockRecognition.simulateError('network');
      });

      await waitFor(() => {
        expect(result.current.error).toBeTruthy();
        expect(result.current.error?.message).toContain('Network error');
      });
    });

    it('should not set error for aborted recognition', async () => {
      const { result } = renderHook(() => useSpeechRecognition());
      
      act(() => {
        result.current.startListening('en');
      });

      act(() => {
        mockRecognition.simulateError('aborted');
      });

      await waitFor(() => {
        expect(result.current.error).toBeNull();
      });
    });

    it('should clear error when starting new recognition', async () => {
      const { result } = renderHook(() => useSpeechRecognition());
      
      act(() => {
        result.current.startListening('en');
      });

      act(() => {
        mockRecognition.simulateError('no-speech');
      });

      await waitFor(() => {
        expect(result.current.error).toBeTruthy();
      });

      act(() => {
        result.current.startListening('en');
      });

      await waitFor(() => {
        expect(result.current.error).toBeNull();
      });
    });
  });

  describe('Language Configuration', () => {
    const languages: Language[] = ['hi', 'en', 'ta', 'mr', 'bn'];
    const expectedCodes: Record<Language, string> = {
      hi: 'hi-IN',
      en: 'en-IN',
      ta: 'ta-IN',
      mr: 'mr-IN',
      bn: 'bn-IN',
    };

    languages.forEach((lang) => {
      it(`should set correct language code for ${lang}`, () => {
        const { result } = renderHook(() => useSpeechRecognition());
        
        act(() => {
          result.current.startListening(lang);
        });

        expect(mockRecognition.lang).toBe(expectedCodes[lang]);
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle startListening when not supported', () => {
      delete (window as any).SpeechRecognition;
      const { result } = renderHook(() => useSpeechRecognition());
      
      act(() => {
        result.current.startListening('en');
      });

      expect(result.current.error).toBeTruthy();
      expect(result.current.error?.message).toContain('not available');
      expect(result.current.isListening).toBe(false);
    });

    it('should handle stopListening when not listening', () => {
      const { result } = renderHook(() => useSpeechRecognition());
      
      expect(() => {
        act(() => {
          result.current.stopListening();
        });
      }).not.toThrow();
    });

    it('should cleanup on unmount', () => {
      const abortSpy = vi.spyOn(mockRecognition, 'abort');
      const { unmount } = renderHook(() => useSpeechRecognition());
      
      unmount();
      
      expect(abortSpy).toHaveBeenCalled();
    });

    it('should handle multiple rapid start/stop calls', async () => {
      const { result } = renderHook(() => useSpeechRecognition());
      
      act(() => {
        result.current.startListening('en');
        result.current.stopListening();
        result.current.startListening('hi');
        result.current.stopListening();
      });

      // Should not throw and should end in stopped state
      await waitFor(() => {
        expect(result.current.isListening).toBe(false);
      });
    });
  });
});
