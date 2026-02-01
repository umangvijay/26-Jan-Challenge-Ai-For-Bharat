/**
 * SpeechButton Component
 * 
 * Microphone button with press-and-hold behavior for speech-to-text input.
 * Integrates with useSpeechRecognition hook and provides visual feedback.
 * 
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6
 */

import { useEffect, useRef } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import VoiceWave from './VoiceWave';
import { Language } from '../types';

export interface SpeechButtonProps {
  language: Language;
  onTranscriptChange: (transcript: string) => void;
  disabled?: boolean;
  onListeningChange?: (isListening: boolean) => void;
}

/**
 * SpeechButton component for voice input
 * 
 * @param {SpeechButtonProps} props - Component props
 * @returns {JSX.Element} Rendered component
 */
export function SpeechButton({ 
  language, 
  onTranscriptChange, 
  disabled = false,
  onListeningChange
}: SpeechButtonProps): JSX.Element {
  const { 
    isListening, 
    transcript, 
    startListening, 
    stopListening, 
    error, 
    isSupported 
  } = useSpeechRecognition();

  const isPressingRef = useRef(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Notify parent when listening state changes
  useEffect(() => {
    if (onListeningChange) {
      onListeningChange(isListening);
    }
  }, [isListening, onListeningChange]);

  // Update parent component when transcript changes
  useEffect(() => {
    if (transcript && !isListening) {
      onTranscriptChange(transcript);
    }
  }, [transcript, isListening, onTranscriptChange]);

  /**
   * Handle mouse/touch down - start recording
   */
  const handlePressStart = () => {
    if (disabled || !isSupported) return;
    
    isPressingRef.current = true;
    startListening(language);
  };

  /**
   * Handle mouse/touch up - stop recording
   */
  const handlePressEnd = () => {
    if (!isPressingRef.current) return;
    
    isPressingRef.current = false;
    stopListening();
  };

  /**
   * Handle mouse/touch leave - stop recording if was pressing
   */
  const handlePressCancel = () => {
    if (isPressingRef.current) {
      isPressingRef.current = false;
      stopListening();
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isPressingRef.current) {
        stopListening();
      }
    };
  }, [stopListening]);

  // Show error message if speech recognition is not supported
  if (!isSupported) {
    return (
      <div className="flex items-center gap-2">
        <button
          ref={buttonRef}
          disabled
          className="p-3 rounded-full bg-gray-300 cursor-not-allowed"
          aria-label="Speech recognition not supported"
          title="Speech recognition is not supported in this browser"
        >
          <MicOff className="w-5 h-5 text-gray-500" />
        </button>
        <span className="text-xs text-red-600">
          Speech not supported
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative">
        <button
          ref={buttonRef}
          disabled={disabled}
          onMouseDown={handlePressStart}
          onMouseUp={handlePressEnd}
          onMouseLeave={handlePressCancel}
          onTouchStart={handlePressStart}
          onTouchEnd={handlePressEnd}
          onTouchCancel={handlePressCancel}
          className={`
            p-3 rounded-full transition-all duration-200 relative z-10
            ${isListening 
              ? 'bg-red-500 scale-110' 
              : 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer active:scale-95'}
            shadow-lg
          `}
          aria-label={isListening ? 'Recording... Release to stop' : 'Press and hold to record'}
          aria-pressed={isListening}
          title={isListening ? 'Recording... Release to stop' : 'Press and hold to record'}
        >
          {isListening ? (
            <Mic className="w-5 h-5 text-white" />
          ) : (
            <Mic className="w-5 h-5 text-white" />
          )}
        </button>
        
        {/* Pulsing ring animation when listening */}
        {isListening && (
          <div className="absolute inset-0 rounded-full border-4 border-orange-300 pulse-ring" />
        )}
      </div>
      
      {/* Voice Wave Visualizer */}
      {isListening && (
        <div className="mt-2">
          <VoiceWave isListening={isListening} />
        </div>
      )}
      
      {/* Visual feedback for recording state */}
      {isListening && (
        <span className="text-xs text-red-600 font-semibold animate-pulse">
          Recording...
        </span>
      )}
      
      {/* Error message display */}
      {error && !isListening && (
        <span 
          className="text-xs text-red-600 max-w-[200px] text-center"
          role="alert"
          aria-live="polite"
        >
          {error.message}
        </span>
      )}
    </div>
  );
}
