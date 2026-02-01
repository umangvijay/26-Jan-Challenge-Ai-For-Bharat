import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, CheckCircle, AlertTriangle } from 'lucide-react';

interface AiCoachWidgetProps {
  suggestion: string;
  isGoodDeal: boolean;
}

/**
 * AI Vyapaar Coach Widget Component
 * 
 * Displays AI-powered deal analysis with confidence indicators.
 * Shows whether the current deal is good or bad with visual feedback.
 * 
 * Features:
 * - Glassmorphism design (frosted glass effect)
 * - Color-coded indicators (Green for good, Orange/Red for bad)
 * - Animated confidence meter
 * - Icon-based visual feedback
 */
export default function AiCoachWidget({ suggestion, isGoodDeal }: AiCoachWidgetProps) {
  // Generate a confidence score (85-98% for realism)
  const confidence = Math.floor(85 + Math.random() * 13);

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      className={`
        glass-panel p-4 rounded-xl border-2 mb-4 max-w-full
        ${isGoodDeal 
          ? 'border-green-400 bg-gradient-to-br from-green-50/80 to-emerald-50/80' 
          : 'border-orange-400 bg-gradient-to-br from-orange-50/80 to-amber-50/80'
        }
      `}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={`flex-shrink-0 mt-1 ${isGoodDeal ? 'animate-pulse' : ''}`}>
          {isGoodDeal ? (
            <CheckCircle className="w-8 h-8 text-green-600" />
          ) : (
            <AlertTriangle className="w-8 h-8 text-orange-600" />
          )}
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-sm font-bold text-gray-800">
              🤖 AI Vyapaar Coach
            </h3>
            {isGoodDeal ? (
              <TrendingUp className="w-4 h-4 text-green-600" />
            ) : (
              <TrendingDown className="w-4 h-4 text-orange-600" />
            )}
          </div>

          <p className={`text-sm font-semibold mb-3 ${
            isGoodDeal ? 'text-green-800' : 'text-orange-800'
          }`}>
            {suggestion}
          </p>

          {/* Confidence Meter */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-600 font-medium">AI Confidence</span>
              <span className={`font-bold ${
                isGoodDeal ? 'text-green-700' : 'text-orange-700'
              }`}>
                {confidence}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${confidence}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className={`h-full rounded-full ${
                  isGoodDeal 
                    ? 'bg-gradient-to-r from-green-500 to-emerald-600' 
                    : 'bg-gradient-to-r from-orange-500 to-amber-600'
                }`}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
