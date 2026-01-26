/**
 * Unit tests for SpeechButton component
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SpeechButton } from './SpeechButton';
import * as useSpeechRecognitionModule from '../hooks/useSpeechRecognition';

// Mock the useSpeechRecognition hook
vi.mock('../hooks/useSpeechRecognition');

describe('SpeechButton Component', () => {
  const mockOnTranscriptChange = vi.fn();
  const mockStartListening = vi.fn();
  const mockStopListening = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Default mock implementation - supported and not listening
    vi.mocked(useSpeechRecognitionModule.useSpeechRecognition).mockReturnValue({
      isListening: false,
      transcript: '',
      startListening: mockStartListening,
      stopListening: mockStopListening,
      error: null,
      isSupported: true,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render microphone button when supported', () => {
      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button', { name: /Press and hold to record/i });
      expect(button).toBeInTheDocument();
    });

    it('should show disabled state when speech recognition is not supported', () => {
      vi.mocked(useSpeechRecognitionModule.useSpeechRecognition).mockReturnValue({
        isListening: false,
        transcript: '',
        startListening: mockStartListening,
        stopListening: mockStopListening,
        error: null,
        isSupported: false,
      });

      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      expect(screen.getByText('Speech not supported')).toBeInTheDocument();
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
    });

    it('should be disabled when disabled prop is true', () => {
      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange}
          disabled={true}
        />
      );
      
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
    });
  });

  describe('Press-and-Hold Behavior', () => {
    it('should start listening on mouse down', () => {
      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.mouseDown(button);
      
      expect(mockStartListening).toHaveBeenCalledWith('en');
      expect(mockStartListening).toHaveBeenCalledTimes(1);
    });

    it('should stop listening on mouse up', () => {
      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.mouseDown(button);
      fireEvent.mouseUp(button);
      
      expect(mockStopListening).toHaveBeenCalledTimes(1);
    });

    it('should start listening on touch start', () => {
      render(
        <SpeechButton 
          language="hi" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.touchStart(button);
      
      expect(mockStartListening).toHaveBeenCalledWith('hi');
    });

    it('should stop listening on touch end', () => {
      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.touchStart(button);
      fireEvent.touchEnd(button);
      
      expect(mockStopListening).toHaveBeenCalledTimes(1);
    });

    it('should stop listening when mouse leaves while pressing', () => {
      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.mouseDown(button);
      fireEvent.mouseLeave(button);
      
      expect(mockStopListening).toHaveBeenCalledTimes(1);
    });

    it('should stop listening on touch cancel', () => {
      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.touchStart(button);
      fireEvent.touchCancel(button);
      
      expect(mockStopListening).toHaveBeenCalledTimes(1);
    });

    it('should not start listening when disabled', () => {
      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange}
          disabled={true}
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.mouseDown(button);
      
      expect(mockStartListening).not.toHaveBeenCalled();
    });

    it('should not start listening when not supported', () => {
      vi.mocked(useSpeechRecognitionModule.useSpeechRecognition).mockReturnValue({
        isListening: false,
        transcript: '',
        startListening: mockStartListening,
        stopListening: mockStopListening,
        error: null,
        isSupported: false,
      });

      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange}
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.mouseDown(button);
      
      expect(mockStartListening).not.toHaveBeenCalled();
    });
  });

  describe('Visual Feedback', () => {
    it('should show recording state when listening', () => {
      vi.mocked(useSpeechRecognitionModule.useSpeechRecognition).mockReturnValue({
        isListening: true,
        transcript: '',
        startListening: mockStartListening,
        stopListening: mockStopListening,
        error: null,
        isSupported: true,
      });

      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      expect(screen.getByText('Recording...')).toBeInTheDocument();
      const button = screen.getByRole('button', { name: /Recording/i });
      expect(button).toHaveAttribute('aria-pressed', 'true');
    });

    it('should apply recording styles when listening', () => {
      vi.mocked(useSpeechRecognitionModule.useSpeechRecognition).mockReturnValue({
        isListening: true,
        transcript: '',
        startListening: mockStartListening,
        stopListening: mockStopListening,
        error: null,
        isSupported: true,
      });

      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      expect(button.className).toContain('bg-red-500');
      expect(button.className).toContain('animate-pulse');
    });

    it('should apply normal styles when not listening', () => {
      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      expect(button.className).toContain('from-orange-500');
      expect(button.className).toContain('to-orange-600');
    });
  });

  describe('Transcript Handling', () => {
    it('should call onTranscriptChange when transcript is available and not listening', async () => {
      const { rerender } = render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );

      // Simulate recording and getting transcript
      vi.mocked(useSpeechRecognitionModule.useSpeechRecognition).mockReturnValue({
        isListening: false,
        transcript: 'Hello world',
        startListening: mockStartListening,
        stopListening: mockStopListening,
        error: null,
        isSupported: true,
      });

      rerender(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );

      await waitFor(() => {
        expect(mockOnTranscriptChange).toHaveBeenCalledWith('Hello world');
      });
    });

    it('should not call onTranscriptChange while still listening', () => {
      vi.mocked(useSpeechRecognitionModule.useSpeechRecognition).mockReturnValue({
        isListening: true,
        transcript: 'Hello',
        startListening: mockStartListening,
        stopListening: mockStopListening,
        error: null,
        isSupported: true,
      });

      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );

      expect(mockOnTranscriptChange).not.toHaveBeenCalled();
    });

    it('should not call onTranscriptChange when transcript is empty', () => {
      vi.mocked(useSpeechRecognitionModule.useSpeechRecognition).mockReturnValue({
        isListening: false,
        transcript: '',
        startListening: mockStartListening,
        stopListening: mockStopListening,
        error: null,
        isSupported: true,
      });

      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );

      expect(mockOnTranscriptChange).not.toHaveBeenCalled();
    });
  });

  describe('Error Handling', () => {
    it('should display error message when error occurs', () => {
      const testError = new Error('Microphone permission denied');
      
      vi.mocked(useSpeechRecognitionModule.useSpeechRecognition).mockReturnValue({
        isListening: false,
        transcript: '',
        startListening: mockStartListening,
        stopListening: mockStopListening,
        error: testError,
        isSupported: true,
      });

      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      expect(screen.getByText('Microphone permission denied')).toBeInTheDocument();
    });

    it('should not display error message while listening', () => {
      const testError = new Error('Some error');
      
      vi.mocked(useSpeechRecognitionModule.useSpeechRecognition).mockReturnValue({
        isListening: true,
        transcript: '',
        startListening: mockStartListening,
        stopListening: mockStopListening,
        error: testError,
        isSupported: true,
      });

      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      expect(screen.queryByText('Some error')).not.toBeInTheDocument();
    });

    it('should have proper ARIA attributes for error messages', () => {
      const testError = new Error('Network error');
      
      vi.mocked(useSpeechRecognitionModule.useSpeechRecognition).mockReturnValue({
        isListening: false,
        transcript: '',
        startListening: mockStartListening,
        stopListening: mockStopListening,
        error: testError,
        isSupported: true,
      });

      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const errorElement = screen.getByRole('alert');
      expect(errorElement).toHaveAttribute('aria-live', 'polite');
      expect(errorElement).toHaveTextContent('Network error');
    });
  });

  describe('Language Configuration', () => {
    it('should pass correct language to startListening for Hindi', () => {
      render(
        <SpeechButton 
          language="hi" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.mouseDown(button);
      
      expect(mockStartListening).toHaveBeenCalledWith('hi');
    });

    it('should pass correct language to startListening for Tamil', () => {
      render(
        <SpeechButton 
          language="ta" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.mouseDown(button);
      
      expect(mockStartListening).toHaveBeenCalledWith('ta');
    });

    it('should pass correct language to startListening for Marathi', () => {
      render(
        <SpeechButton 
          language="mr" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.mouseDown(button);
      
      expect(mockStartListening).toHaveBeenCalledWith('mr');
    });

    it('should pass correct language to startListening for Bengali', () => {
      render(
        <SpeechButton 
          language="bn" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.mouseDown(button);
      
      expect(mockStartListening).toHaveBeenCalledWith('bn');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA label when not recording', () => {
      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-label', 'Press and hold to record');
    });

    it('should have proper ARIA label when recording', () => {
      vi.mocked(useSpeechRecognitionModule.useSpeechRecognition).mockReturnValue({
        isListening: true,
        transcript: '',
        startListening: mockStartListening,
        stopListening: mockStopListening,
        error: null,
        isSupported: true,
      });

      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-label', 'Recording... Release to stop');
    });

    it('should have aria-pressed attribute reflecting recording state', () => {
      const { rerender } = render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      let button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-pressed', 'false');

      // Simulate recording state
      vi.mocked(useSpeechRecognitionModule.useSpeechRecognition).mockReturnValue({
        isListening: true,
        transcript: '',
        startListening: mockStartListening,
        stopListening: mockStopListening,
        error: null,
        isSupported: true,
      });

      rerender(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );

      button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-pressed', 'true');
    });

    it('should have proper title attribute', () => {
      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('title', 'Press and hold to record');
    });
  });

  describe('Edge Cases', () => {
    it('should handle rapid press and release', () => {
      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      
      // Rapid clicks
      fireEvent.mouseDown(button);
      fireEvent.mouseUp(button);
      fireEvent.mouseDown(button);
      fireEvent.mouseUp(button);
      
      expect(mockStartListening).toHaveBeenCalledTimes(2);
      expect(mockStopListening).toHaveBeenCalledTimes(2);
    });

    it('should handle mouse leave without prior mouse down', () => {
      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.mouseLeave(button);
      
      // Should not crash or call stopListening
      expect(mockStopListening).not.toHaveBeenCalled();
    });

    it('should handle mouse up without prior mouse down', () => {
      render(
        <SpeechButton 
          language="en" 
          onTranscriptChange={mockOnTranscriptChange} 
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.mouseUp(button);
      
      // Should not crash or call stopListening
      expect(mockStopListening).not.toHaveBeenCalled();
    });
  });
});
