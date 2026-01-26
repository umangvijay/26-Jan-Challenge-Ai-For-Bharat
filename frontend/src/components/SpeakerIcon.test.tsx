/**
 * Unit tests for SpeakerIcon component
 * 
 * Tests specific examples and edge cases for the speaker icon functionality.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SpeakerIcon } from './SpeakerIcon';
import { Language } from '../types/index';

// Mock the useSpeechSynthesis hook
vi.mock('../hooks/useSpeechSynthesis', () => ({
  useSpeechSynthesis: vi.fn(),
}));

import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';

describe('SpeakerIcon Component', () => {
  const mockSpeak = vi.fn();
  const mockStop = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render speaker icon when speech synthesis is supported', () => {
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: false,
        speak: mockSpeak,
        stop: mockStop,
        error: null,
        isSupported: true,
      });

      render(<SpeakerIcon text="Hello" language="en" />);
      
      const button = screen.getByRole('button', { name: /play audio/i });
      expect(button).toBeInTheDocument();
      expect(button).not.toBeDisabled();
    });

    it('should render disabled icon when speech synthesis is not supported', () => {
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: false,
        speak: mockSpeak,
        stop: mockStop,
        error: null,
        isSupported: false,
      });

      render(<SpeakerIcon text="Hello" language="en" />);
      
      const button = screen.getByRole('button', { name: /speech synthesis not supported/i });
      expect(button).toBeInTheDocument();
      expect(button).toBeDisabled();
    });

    it('should apply custom className', () => {
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: false,
        speak: mockSpeak,
        stop: mockStop,
        error: null,
        isSupported: true,
      });

      const { container } = render(
        <SpeakerIcon text="Hello" language="en" className="custom-class" />
      );
      
      const button = container.querySelector('.custom-class');
      expect(button).toBeInTheDocument();
    });
  });

  describe('Playback Control', () => {
    it('should call speak() when clicked and not playing', () => {
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: false,
        speak: mockSpeak,
        stop: mockStop,
        error: null,
        isSupported: true,
      });

      render(<SpeakerIcon text="Hello World" language="en" />);
      
      const button = screen.getByRole('button', { name: /play audio/i });
      fireEvent.click(button);
      
      expect(mockSpeak).toHaveBeenCalledTimes(1);
      expect(mockSpeak).toHaveBeenCalledWith('Hello World', 'en');
      expect(mockStop).not.toHaveBeenCalled();
    });

    it('should call stop() when clicked while playing', () => {
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: true,
        speak: mockSpeak,
        stop: mockStop,
        error: null,
        isSupported: true,
      });

      render(<SpeakerIcon text="Hello World" language="en" />);
      
      const button = screen.getByRole('button', { name: /stop playback/i });
      fireEvent.click(button);
      
      expect(mockStop).toHaveBeenCalledTimes(1);
      expect(mockSpeak).not.toHaveBeenCalled();
    });

    it('should not call speak or stop when not supported', () => {
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: false,
        speak: mockSpeak,
        stop: mockStop,
        error: null,
        isSupported: false,
      });

      render(<SpeakerIcon text="Hello" language="en" />);
      
      const button = screen.getByRole('button', { name: /speech synthesis not supported/i });
      fireEvent.click(button);
      
      expect(mockSpeak).not.toHaveBeenCalled();
      expect(mockStop).not.toHaveBeenCalled();
    });
  });

  describe('Visual Feedback', () => {
    it('should show playing state with visual feedback', () => {
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: true,
        speak: mockSpeak,
        stop: mockStop,
        error: null,
        isSupported: true,
      });

      render(<SpeakerIcon text="Hello" language="en" />);
      
      const button = screen.getByRole('button', { name: /stop playback/i });
      expect(button).toHaveClass('bg-green-500', 'scale-110', 'animate-pulse');
      expect(button).toHaveAttribute('aria-pressed', 'true');
    });

    it('should show idle state when not playing', () => {
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: false,
        speak: mockSpeak,
        stop: mockStop,
        error: null,
        isSupported: true,
      });

      render(<SpeakerIcon text="Hello" language="en" />);
      
      const button = screen.getByRole('button', { name: /play audio/i });
      expect(button).toHaveClass('bg-blue-100');
      expect(button).toHaveAttribute('aria-pressed', 'false');
    });
  });

  describe('Error Handling', () => {
    it('should display error message when error occurs', () => {
      const errorMessage = 'Audio system is busy. Please try again.';
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: false,
        speak: mockSpeak,
        stop: mockStop,
        error: new Error(errorMessage),
        isSupported: true,
      });

      render(<SpeakerIcon text="Hello" language="en" />);
      
      const errorElement = screen.getByRole('alert');
      expect(errorElement).toBeInTheDocument();
      expect(errorElement).toHaveTextContent(errorMessage);
    });

    it('should not display error message when speaking', () => {
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: true,
        speak: mockSpeak,
        stop: mockStop,
        error: new Error('Some error'),
        isSupported: true,
      });

      render(<SpeakerIcon text="Hello" language="en" />);
      
      const errorElement = screen.queryByRole('alert');
      expect(errorElement).not.toBeInTheDocument();
    });

    it('should not display error message when no error', () => {
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: false,
        speak: mockSpeak,
        stop: mockStop,
        error: null,
        isSupported: true,
      });

      render(<SpeakerIcon text="Hello" language="en" />);
      
      const errorElement = screen.queryByRole('alert');
      expect(errorElement).not.toBeInTheDocument();
    });
  });

  describe('Language Support', () => {
    it('should work with Hindi language', () => {
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: false,
        speak: mockSpeak,
        stop: mockStop,
        error: null,
        isSupported: true,
      });

      render(<SpeakerIcon text="नमस्ते" language="hi" />);
      
      const button = screen.getByRole('button', { name: /play audio/i });
      fireEvent.click(button);
      
      expect(mockSpeak).toHaveBeenCalledWith('नमस्ते', 'hi');
    });

    it('should work with Tamil language', () => {
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: false,
        speak: mockSpeak,
        stop: mockStop,
        error: null,
        isSupported: true,
      });

      render(<SpeakerIcon text="வணக்கம்" language="ta" />);
      
      const button = screen.getByRole('button', { name: /play audio/i });
      fireEvent.click(button);
      
      expect(mockSpeak).toHaveBeenCalledWith('வணக்கம்', 'ta');
    });

    it('should work with all supported languages', () => {
      const languages: Language[] = ['hi', 'en', 'ta', 'mr', 'bn'];
      
      languages.forEach((lang) => {
        vi.clearAllMocks();
        vi.mocked(useSpeechSynthesis).mockReturnValue({
          isSpeaking: false,
          speak: mockSpeak,
          stop: mockStop,
          error: null,
          isSupported: true,
        });

        const { unmount } = render(<SpeakerIcon text="Test" language={lang} />);
        
        const button = screen.getByRole('button', { name: /play audio/i });
        fireEvent.click(button);
        
        expect(mockSpeak).toHaveBeenCalledWith('Test', lang);
        
        unmount();
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty text', () => {
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: false,
        speak: mockSpeak,
        stop: mockStop,
        error: null,
        isSupported: true,
      });

      render(<SpeakerIcon text="" language="en" />);
      
      const button = screen.getByRole('button', { name: /play audio/i });
      fireEvent.click(button);
      
      expect(mockSpeak).toHaveBeenCalledWith('', 'en');
    });

    it('should handle very long text', () => {
      const longText = 'A'.repeat(1000);
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: false,
        speak: mockSpeak,
        stop: mockStop,
        error: null,
        isSupported: true,
      });

      render(<SpeakerIcon text={longText} language="en" />);
      
      const button = screen.getByRole('button', { name: /play audio/i });
      fireEvent.click(button);
      
      expect(mockSpeak).toHaveBeenCalledWith(longText, 'en');
    });

    it('should handle special characters in text', () => {
      const specialText = '!@#$%^&*()_+-=[]{}|;:,.<>?';
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: false,
        speak: mockSpeak,
        stop: mockStop,
        error: null,
        isSupported: true,
      });

      render(<SpeakerIcon text={specialText} language="en" />);
      
      const button = screen.getByRole('button', { name: /play audio/i });
      fireEvent.click(button);
      
      expect(mockSpeak).toHaveBeenCalledWith(specialText, 'en');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels when not playing', () => {
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: false,
        speak: mockSpeak,
        stop: mockStop,
        error: null,
        isSupported: true,
      });

      render(<SpeakerIcon text="Hello" language="en" />);
      
      const button = screen.getByRole('button', { name: /play audio/i });
      expect(button).toHaveAttribute('aria-label', 'Play audio');
      expect(button).toHaveAttribute('aria-pressed', 'false');
      expect(button).toHaveAttribute('title', 'Click to play');
    });

    it('should have proper ARIA labels when playing', () => {
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: true,
        speak: mockSpeak,
        stop: mockStop,
        error: null,
        isSupported: true,
      });

      render(<SpeakerIcon text="Hello" language="en" />);
      
      const button = screen.getByRole('button', { name: /stop playback/i });
      expect(button).toHaveAttribute('aria-label', 'Stop playback');
      expect(button).toHaveAttribute('aria-pressed', 'true');
      expect(button).toHaveAttribute('title', 'Click to stop');
    });

    it('should have proper ARIA attributes for error messages', () => {
      vi.mocked(useSpeechSynthesis).mockReturnValue({
        isSpeaking: false,
        speak: mockSpeak,
        stop: mockStop,
        error: new Error('Test error'),
        isSupported: true,
      });

      render(<SpeakerIcon text="Hello" language="en" />);
      
      const errorElement = screen.getByRole('alert');
      expect(errorElement).toHaveAttribute('aria-live', 'polite');
    });
  });
});
