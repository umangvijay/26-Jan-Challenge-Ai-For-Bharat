/**
 * SpeakerIcon Component
 * 
 * Clickable speaker icon for text-to-speech playback.
 * Integrates with useSpeechSynthesis hook and provides visual feedback during playback.
 * 
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5
 */

import { Volume2, VolumeX } from 'lucide-react';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { Language } from '../types/index';

export interface SpeakerIconProps {
  text: string;
  language: Language;
  className?: string;
}

/**
 * SpeakerIcon component for text-to-speech playback
 * 
 * @param {SpeakerIconProps} props - Component props
 * @returns {JSX.Element} Rendered component
 */
export function SpeakerIcon({ 
  text, 
  language, 
  className = '' 
}: SpeakerIconProps): JSX.Element {
  const { isSpeaking, speak, stop, error, isSupported } = useSpeechSynthesis();

  /**
   * Handle speaker icon click
   * - If currently speaking, stop playback
   * - If not speaking, start playback
   */
  const handleClick = () => {
    if (!isSupported) {
      return;
    }

    if (isSpeaking) {
      stop();
    } else {
      speak(text, language);
    }
  };

  // Show disabled icon if speech synthesis is not supported
  if (!isSupported) {
    return (
      <button
        disabled
        className={`p-2 rounded-full bg-gray-200 cursor-not-allowed ${className}`}
        aria-label="Speech synthesis not supported"
        title="Speech synthesis is not supported in this browser"
      >
        <VolumeX className="w-4 h-4 text-gray-400" />
      </button>
    );
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        onClick={handleClick}
        className={`
          p-2 rounded-full transition-all duration-200
          ${isSpeaking 
            ? 'bg-green-500 scale-110 animate-pulse' 
            : 'bg-blue-100 hover:bg-blue-200'
          }
          cursor-pointer active:scale-95
          ${className}
        `}
        aria-label={isSpeaking ? 'Stop playback' : 'Play audio'}
        aria-pressed={isSpeaking}
        title={isSpeaking ? 'Click to stop' : 'Click to play'}
      >
        {isSpeaking ? (
          <Volume2 className="w-4 h-4 text-white" />
        ) : (
          <Volume2 className="w-4 h-4 text-blue-700" />
        )}
      </button>
      
      {/* Error message display */}
      {error && !isSpeaking && (
        <span 
          className="text-xs text-red-600 max-w-[150px] text-center"
          role="alert"
          aria-live="polite"
        >
          {error.message}
        </span>
      )}
    </div>
  );
}
