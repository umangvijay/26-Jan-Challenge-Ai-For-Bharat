import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface VoiceWaveProps {
  isListening: boolean;
}

/**
 * Voice Wave Visualizer Component
 * 
 * Displays animated audio bars when speech recognition is active.
 * Provides visual feedback that the system is "hearing" the user.
 * 
 * Features:
 * - 5 animated vertical bars
 * - Pulsing animation synchronized with voice
 * - Orange/saffron theme colors
 * - Smooth transitions
 */
export default function VoiceWave({ isListening }: VoiceWaveProps) {
  const [bars, setBars] = useState([0.3, 0.5, 0.7, 0.5, 0.3]);

  useEffect(() => {
    if (!isListening) {
      // Reset to default when not listening
      setBars([0.3, 0.5, 0.7, 0.5, 0.3]);
      return;
    }

    // Animate bars with random heights to simulate audio visualization
    const interval = setInterval(() => {
      setBars([
        0.2 + Math.random() * 0.8,
        0.3 + Math.random() * 0.7,
        0.4 + Math.random() * 0.6,
        0.3 + Math.random() * 0.7,
        0.2 + Math.random() * 0.8,
      ]);
    }, 100); // Update every 100ms for smooth animation

    return () => clearInterval(interval);
  }, [isListening]);

  if (!isListening) {
    return null;
  }

  return (
    <div className="flex items-end justify-center gap-1 h-8">
      {bars.map((height, index) => (
        <motion.div
          key={index}
          className="w-1 bg-gradient-to-t from-orange-500 to-orange-300 rounded-full"
          animate={{
            height: `${height * 100}%`,
          }}
          transition={{
            duration: 0.1,
            ease: 'easeInOut',
          }}
          style={{
            minHeight: '20%',
          }}
        />
      ))}
    </div>
  );
}
