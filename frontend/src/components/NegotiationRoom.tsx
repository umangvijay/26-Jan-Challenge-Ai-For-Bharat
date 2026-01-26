import { useState } from 'react';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';
import { SmartReplyBar } from './SmartReplyBar';
import AshokaChakraLoader from './AshokaChakraLoader';
import { SessionConfig, Message } from '../types';
import { negotiate } from '../services/api';
import Confetti from 'react-confetti';
import { motion } from 'framer-motion';

interface NegotiationRoomProps {
  config: SessionConfig;
  onEndSession: () => void;
}

export function NegotiationRoom({ config, onEndSession }: NegotiationRoomProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isSending) return;

    setIsSending(true);

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      originalText: text,
      translatedText: text,
      sender: 'user',
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);

    try {
      // Call API to translate
      const response = await negotiate(
        text,
        config.myLanguage,
        config.theirLanguage
      );

      // Add translated response
      const otherMessage: Message = {
        id: (Date.now() + 1).toString(),
        originalText: text,
        translatedText: response.translated_text,
        sender: 'other',
        timestamp: new Date(),
        sentimentScore: response.sentiment_score,
      };
      setMessages(prev => [...prev, otherMessage]);

      // Show confetti if deal is made
      if (response.celebration_flag && !showConfetti) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 5000);
      }
    } catch (error) {
      console.error('Translation error:', error);
      
      // Fallback: Generate contextual responses based on role
      const textLower = text.toLowerCase().trim();
      let responseText = '';
      
      // Role-based responses
      if (config.role === 'farmer') {
        // User is farmer, so trader responds
        if (textLower.includes('kam nahi') || textLower.includes("can't go lower")) {
          responseText = 'Thik hai, main thoda aur de sakta hoon';
        } else if (textLower.includes('deal') || textLower.includes('pakki')) {
          responseText = 'Bahut achha! Deal pakki!';
        } else if (textLower.includes('badhao') || textLower.includes('increase')) {
          responseText = 'Nahi bhai, yeh final price hai';
        } else if (textLower.includes('hello') || textLower.includes('namaste')) {
          responseText = 'Namaste! Kya bhav chahiye?';
        } else if (textLower.includes('yes') || textLower.includes('haan')) {
          responseText = 'Theek hai, deal ho gayi!';
        } else if (textLower.includes('no') || textLower.includes('nahi')) {
          responseText = 'Koi baat nahi, aap sochiye';
        } else {
          responseText = 'Main samajh gaya, aap batao kya chahiye?';
        }
      } else {
        // User is trader, so farmer responds
        if (textLower.includes('kam nahi') || textLower.includes("can't go lower")) {
          responseText = 'Samajh gaya, par thoda kam karo';
        } else if (textLower.includes('deal') || textLower.includes('pakki')) {
          responseText = 'Haan ji! Deal pakki!';
        } else if (textLower.includes('badhao') || textLower.includes('increase')) {
          responseText = 'Theek hai, main thoda badha sakta hoon';
        } else if (textLower.includes('hello') || textLower.includes('namaste')) {
          responseText = 'Namaste ji! Aaj ka bhav achha hai';
        } else if (textLower.includes('yes') || textLower.includes('haan')) {
          responseText = 'Bahut achha! Shukriya!';
        } else if (textLower.includes('no') || textLower.includes('nahi')) {
          responseText = 'Koi dikkat nahi, aap phir aana';
        } else {
          responseText = 'Ji haan, main sun raha hoon';
        }
      }
      
      const isDeal = textLower.includes('deal') || textLower.includes('pakki');
      
      // Add mock response
      const otherMessage: Message = {
        id: (Date.now() + 1).toString(),
        originalText: text,
        translatedText: responseText,
        sender: 'other',
        timestamp: new Date(),
        sentimentScore: isDeal ? 1.0 : 0.5,
      };
      setMessages(prev => [...prev, otherMessage]);
      
      // Show confetti for deal keywords
      if (isDeal && !showConfetti) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 5000);
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleSpeakerClick = (messageId: string) => {
    setPlayingMessageId(messageId);
    // Speech synthesis will be handled by the hook
    setTimeout(() => setPlayingMessageId(null), 3000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex-1 flex flex-col h-screen"
    >
      {showConfetti && <Confetti recycle={false} numberOfPieces={500} />}

      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-4 shadow-lg">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold">Negotiation Room</h2>
            <p className="text-sm opacity-90">
              {config.role === 'farmer' ? 'Farmer' : 'Trader'} • {config.product} • {config.quantity} Kg
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                if (window.confirm(`Complete purchase of ${config.quantity} Kg ${config.product}?`)) {
                  alert(`✅ Purchase Completed!\n\nProduct: ${config.product}\nQuantity: ${config.quantity} Kg\nRole: ${config.role}\n\nThank you for your order!`);
                  onEndSession();
                }
              }}
              className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 hover:shadow-lg transition-all"
            >
              ✓ Complete Purchase
            </button>
            <button
              onClick={onEndSession}
              className="px-4 py-2 bg-white text-orange-600 rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              End Session
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>Start negotiating by typing a message or using voice input</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={{ ...message, isPlaying: playingMessageId === message.id }}
                onSpeakerClick={() => handleSpeakerClick(message.id)}
              />
            ))}
          </div>
        )}
        {isSending && (
          <div className="flex justify-center py-4">
            <AshokaChakraLoader size="md" />
          </div>
        )}
      </div>

      {/* Smart Reply Bar */}
      <SmartReplyBar onReplyClick={handleSendMessage} disabled={isSending} />

      {/* Chat Input */}
      <ChatInput
        onSend={handleSendMessage}
        language={config.myLanguage}
        disabled={isSending}
      />
    </motion.div>
  );
}
