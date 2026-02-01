import { useState } from 'react';
import { Send, Mic } from 'lucide-react';
import { SpeechButton } from './SpeechButton';
import { Language } from '../types';

interface ChatInputProps {
  onSend: (text: string) => void;
  language: Language;
  disabled?: boolean;
}

export function ChatInput({ onSend, language, disabled = false }: ChatInputProps) {
  const [input, setInput] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isUserEditing, setIsUserEditing] = useState(false);

  const handleSend = () => {
    if (input.trim() && !disabled) {
      onSend(input.trim());
      setInput('');
      setIsUserEditing(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    setIsUserEditing(true); // User is manually editing
  };

  const handleTranscriptChange = (text: string) => {
    // Only update if user is not manually editing
    if (!isUserEditing) {
      setInput(text);
    }
    setIsTranscribing(false);
  };

  const handleListeningStart = () => {
    setIsTranscribing(true);
    setIsUserEditing(false); // Reset editing flag when starting speech
  };

  return (
    <div className="bg-white border-t">
      {/* Transcription Indicator */}
      {isTranscribing && (
        <div className="px-4 py-2 bg-blue-50 border-b border-blue-200 flex items-center gap-2">
          <Mic className="w-4 h-4 text-blue-600 animate-pulse" />
          <span className="text-sm text-blue-700 font-medium">
            🎤 AI Transcribing... Speak now
          </span>
          <div className="flex gap-1 ml-2">
            <span className="w-1 h-4 bg-blue-500 animate-pulse" style={{ animationDelay: '0ms' }}></span>
            <span className="w-1 h-4 bg-blue-500 animate-pulse" style={{ animationDelay: '150ms' }}></span>
            <span className="w-1 h-4 bg-blue-500 animate-pulse" style={{ animationDelay: '300ms' }}></span>
          </div>
        </div>
      )}
      
      <div className="flex items-center gap-2 p-4">
        <input
          type="text"
          value={input}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          placeholder={isTranscribing ? "Listening..." : "Type your message or use voice..."}
          disabled={disabled}
          className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
        <SpeechButton
          language={language}
          onTranscriptChange={handleTranscriptChange}
          disabled={disabled}
          onListeningChange={handleListeningStart}
        />
        <button
          onClick={handleSend}
          disabled={disabled || !input.trim()}
          className="p-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
