/**
 * SmartReplyBar Component
 * 
 * Displays 3 chip buttons with predefined phrases for quick responses.
 * Phrases: "Isse kam nahi hoga", "Deal Pakki!", "Thoda aur badhao"
 * Styled as chips with Republic Day theme colors
 * Triggers immediate message send on click
 * 
 * Requirements: 8.1, 8.2, 8.3, 8.5
 */

import React from 'react';

export interface SmartReplyBarProps {
  onReplyClick: (text: string) => void;
  disabled?: boolean;
}

// Predefined smart reply phrases
const SMART_REPLIES = [
  "Isse kam nahi hoga",  // Can't go lower
  "Deal Pakki!",          // Deal Confirmed
  "Thoda aur badhao"      // Increase a bit
] as const;

/**
 * SmartReplyBar component for quick contextual responses
 * 
 * @param {SmartReplyBarProps} props - Component props
 * @returns {JSX.Element} Rendered component
 */
export function SmartReplyBar({ 
  onReplyClick, 
  disabled = false 
}: SmartReplyBarProps): JSX.Element {
  
  const handleReplyClick = (phrase: string) => {
    if (disabled) return;
    onReplyClick(phrase);
  };

  const handleKeyDown = (e: React.KeyboardEvent, phrase: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleReplyClick(phrase);
    }
  };

  return (
    <div 
      className="flex flex-wrap gap-2 justify-center mb-3"
      role="group"
      aria-label="Smart reply suggestions"
    >
      {SMART_REPLIES.map((phrase, index) => (
        <button
          key={index}
          onClick={() => handleReplyClick(phrase)}
          onKeyDown={(e) => handleKeyDown(e, phrase)}
          disabled={disabled}
          className={`
            px-4 py-2 rounded-full text-sm font-medium
            transition-all duration-200
            ${disabled 
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
              : 'bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 active:scale-95 shadow-md hover:shadow-lg'
            }
          `}
          aria-label={`Send quick reply: ${phrase}`}
          title={phrase}
        >
          {phrase}
        </button>
      ))}
    </div>
  );
}
