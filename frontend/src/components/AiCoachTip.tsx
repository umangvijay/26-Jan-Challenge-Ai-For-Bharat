import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, X } from 'lucide-react';
import { useState } from 'react';

interface AiCoachTipProps {
  suggestion: string;
  onDismiss?: () => void;
}

/**
 * AI Coach Tip Component
 * 
 * Displays AI-powered price coaching suggestions during negotiation.
 * Slides in from the right with a yellow/warning style.
 * 
 * Features:
 * - Slide-in animation from right
 * - Yellow warning-style design
 * - Dismissible with X button
 * - Lightbulb icon for visual appeal
 */
export default function AiCoachTip({ suggestion, onDismiss }: AiCoachTipProps) {
  const [isVisible, setIsVisible] = useState(true);

  const handleDismiss = () => {
    setIsVisible(false);
    if (onDismiss) {
      setTimeout(onDismiss, 300); // Wait for animation to complete
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="fixed right-4 top-20 z-50 max-w-sm"
        >
          <div className="bg-gradient-to-r from-yellow-400 to-amber-500 rounded-lg shadow-2xl p-4 border-2 border-yellow-600">
            <div className="flex items-start gap-3">
              {/* Lightbulb Icon */}
              <div className="flex-shrink-0 mt-1">
                <Lightbulb className="w-6 h-6 text-yellow-900 animate-pulse" />
              </div>

              {/* Content */}
              <div className="flex-1">
                <h3 className="text-sm font-bold text-yellow-900 mb-1">
                  💡 AI Price Coach
                </h3>
                <p className="text-sm text-yellow-900 font-medium">
                  {suggestion}
                </p>
              </div>

              {/* Dismiss Button */}
              <button
                onClick={handleDismiss}
                className="flex-shrink-0 text-yellow-900 hover:text-yellow-950 transition-colors"
                aria-label="Dismiss tip"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
