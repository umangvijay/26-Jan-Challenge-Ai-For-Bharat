import React from 'react';
import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
  onSpeakerClick: (text: string) => void;
}

/**
 * MessageBubble Component
 * 
 * Displays translated text prominently (large font)
 * Displays original text below (small, gray font)
 * Implements flip animation with Framer Motion
 * Applies alignment based on sender (right for user, left for other)
 * Includes speaker icon for TTS
 * 
 * Requirements: 6.1, 7.2, 7.3, 7.4, 7.5
 */
export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onSpeakerClick }) => {
  const isUser = message.sender === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div
        className={`
          max-w-[75%] rounded-lg p-4 shadow-md
          ${
            isUser
              ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white'
              : 'bg-white text-gray-800 border border-gray-200'
          }
        `}
      >
        {/* Translated Text (Prominent) */}
        <div className="flex items-start gap-2 mb-2">
          <p className="text-lg font-semibold flex-1">{message.translatedText}</p>
          
          {/* Speaker Icon */}
          <button
            onClick={() => onSpeakerClick(message.translatedText)}
            className={`
              p-1 rounded-full transition-colors duration-200
              ${
                isUser
                  ? 'hover:bg-orange-700'
                  : 'hover:bg-gray-100'
              }
              ${message.isPlaying ? 'animate-pulse' : ''}
            `}
            aria-label="Play text-to-speech"
            title="Play text-to-speech"
          >
            <Volume2 
              className={`w-5 h-5 ${isUser ? 'text-white' : 'text-gray-600'}`}
            />
          </button>
        </div>

        {/* Original Text (Small, Gray) */}
        <p
          className={`
            text-sm italic
            ${isUser ? 'text-orange-100' : 'text-gray-500'}
          `}
        >
          {message.originalText}
        </p>

        {/* Timestamp */}
        <p
          className={`
            text-xs mt-2
            ${isUser ? 'text-orange-200' : 'text-gray-400'}
          `}
        >
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
    </motion.div>
  );
};
