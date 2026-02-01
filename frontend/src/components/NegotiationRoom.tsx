import { useState, useEffect } from 'react';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';
import { SmartReplyBar } from './SmartReplyBar';
import AshokaChakraLoader from './AshokaChakraLoader';
import AiCoachWidget from './AiCoachWidget';
import WhatsAppInvoice from './WhatsAppInvoice';
import { SessionConfig, Message } from '../types';
import { negotiate } from '../services/api';
import Confetti from 'react-confetti';
import { motion, AnimatePresence } from 'framer-motion';

interface NegotiationRoomProps {
  config: SessionConfig;
  onEndSession: () => void;
}

export function NegotiationRoom({ config, onEndSession }: NegotiationRoomProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [currentPrice, setCurrentPrice] = useState<number | null>(null);
  const [dealCompleted, setDealCompleted] = useState(false);
  const [lastMentionedPrice, setLastMentionedPrice] = useState<number | null>(null);
  const [marketRate, setMarketRate] = useState<number | null>(null);

  // Fetch market rate for the product on mount
  useEffect(() => {
    const fetchMarketRate = async () => {
      try {
        const response = await fetch('http://localhost:8000/market-rates');
        const data = await response.json();
        const rate = data.rates[config.product];
        if (rate) {
          setMarketRate(rate);
        }
      } catch (error) {
        console.error('Failed to fetch market rate:', error);
        // Fallback rates if API fails
        const fallbackRates: Record<string, number> = {
          'Onion': 45,
          'Potato': 20,
          'Wheat': 25,
          'Rice': 40,
          'Tomato': 35
        };
        setMarketRate(fallbackRates[config.product] || 30);
      }
    };
    fetchMarketRate();
  }, [config.product]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isSending) return;

    setIsSending(true);

    // Extract price from message if present (e.g., "40 rupees", "₹45", "50 per kg")
    const priceMatch = text.match(/₹?\s*(\d+(?:\.\d+)?)\s*(?:rupees?|per\s*kg)?/i);
    const extractedPrice = priceMatch ? parseFloat(priceMatch[1]) : null;
    
    if (extractedPrice) {
      setCurrentPrice(extractedPrice);
      setLastMentionedPrice(extractedPrice); // Track last mentioned price
    }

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
      // Call API to translate with AI Price Coach
      const response = await negotiate(
        text,
        config.myLanguage,
        config.theirLanguage,
        config.product,
        extractedPrice || currentPrice || undefined
      );

      // Update AI suggestion if provided
      if (response.ai_suggestion) {
        setAiSuggestion(response.ai_suggestion);
        // Auto-dismiss after 10 seconds
        setTimeout(() => setAiSuggestion(null), 10000);
      }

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
        setDealCompleted(true);
        setTimeout(() => setShowConfetti(false), 5000);
      }
      
      // Also check for deal keywords in user message
      const isDealMessage = text.toLowerCase().includes('deal') || 
                           text.toLowerCase().includes('pakki') ||
                           text.toLowerCase().includes('done') ||
                           text.toLowerCase().includes('yes');
      
      // Don't set dealCompleted here - only set a flag that deal was mentioned
      if (isDealMessage && !showConfetti) {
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
      
      // Show confetti for deal keywords but don't complete deal yet
      if (isDeal) {
        if (!showConfetti) {
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 5000);
        }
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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h2 className="text-xl font-bold">Negotiation Room</h2>
            <p className="text-sm opacity-90">
              {config.role === 'farmer' ? 'Farmer' : 'Trader'} • {config.product} • {config.quantity} Kg
            </p>
          </div>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <button
              onClick={() => {
                // Use last mentioned price, current price, or market rate as fallback
                const negotiatedPrice = currentPrice || lastMentionedPrice;
                const finalPrice = negotiatedPrice || marketRate || 0;
                
                if (finalPrice === 0) {
                  alert(
                    `⚠️ Unable to determine price!\n\n` +
                    `Market rate data is not available.\n` +
                    `Please try again or contact support.`
                  );
                  return;
                }
                
                const total = (finalPrice * config.quantity).toFixed(2);
                
                // Show comparison if user negotiated a price
                let confirmMessage = '';
                if (negotiatedPrice && marketRate) {
                  const difference = ((negotiatedPrice - marketRate) / marketRate * 100).toFixed(1);
                  const dealQuality = negotiatedPrice < marketRate ? '✅ Great Deal!' : 
                                     negotiatedPrice > marketRate ? '⚠️ Above Market' : 
                                     '✓ Fair Price';
                  
                  confirmMessage = `${dealQuality}\n\n` +
                    `Your Price: ₹${negotiatedPrice}/kg\n` +
                    `Market Rate: ₹${marketRate}/kg\n` +
                    `Difference: ${difference}%\n\n` +
                    `Product: ${config.product}\n` +
                    `Quantity: ${config.quantity} Kg\n` +
                    `Total: ₹${total}\n\n` +
                    `Complete this purchase?`;
                } else {
                  // No negotiated price - using market rate
                  confirmMessage = `📊 Using Today's Market Rate\n\n` +
                    `Product: ${config.product}\n` +
                    `Quantity: ${config.quantity} Kg\n` +
                    `Market Rate: ₹${marketRate}/kg\n` +
                    `Total: ₹${total}\n\n` +
                    `💡 Tip: Negotiate a price for better deals!\n\n` +
                    `Complete purchase at market rate?`;
                }
                
                if (window.confirm(confirmMessage)) {
                  // Set the final price and complete deal
                  setCurrentPrice(finalPrice);
                  setDealCompleted(true);
                  setShowConfetti(true);
                  setTimeout(() => setShowConfetti(false), 5000);
                  
                  // Show success message
                  const successMsg = negotiatedPrice ? 
                    `✅ Purchase Completed!\n\n` +
                    `📦 Product: ${config.product}\n` +
                    `⚖️ Quantity: ${config.quantity} Kg\n` +
                    `💰 Your Price: ₹${finalPrice}/kg\n` +
                    `📊 Market Rate: ₹${marketRate}/kg\n` +
                    `💵 Total: ₹${total}\n` +
                    `👤 Role: ${config.role}\n\n` +
                    `✨ Invoice is now available below!` :
                    `✅ Purchase Completed at Market Rate!\n\n` +
                    `📦 Product: ${config.product}\n` +
                    `⚖️ Quantity: ${config.quantity} Kg\n` +
                    `📊 Market Rate: ₹${finalPrice}/kg\n` +
                    `💵 Total: ₹${total}\n` +
                    `👤 Role: ${config.role}\n\n` +
                    `✨ Invoice is now available below!`;
                  
                  alert(successMsg);
                }
              }}
              className="flex-1 sm:flex-none px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 hover:shadow-lg transition-all text-sm"
            >
              ✓ Complete Purchase
            </button>
            <button
              onClick={onEndSession}
              className="flex-1 sm:flex-none px-4 py-2 bg-white text-orange-600 rounded-lg font-semibold hover:shadow-lg transition-all text-sm"
            >
              End Session
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
        {/* AI Coach Widget */}
        <AnimatePresence>
          {aiSuggestion && (
            <AiCoachWidget
              suggestion={aiSuggestion}
              isGoodDeal={aiSuggestion.includes('✅') || aiSuggestion.includes('Good')}
            />
          )}
        </AnimatePresence>

        {/* WhatsApp Invoice (shown after deal completion) */}
        <AnimatePresence>
          {dealCompleted && currentPrice && currentPrice > 0 && (
            <WhatsAppInvoice
              product={config.product}
              quantity={config.quantity}
              price={currentPrice}
              role={config.role}
            />
          )}
        </AnimatePresence>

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
