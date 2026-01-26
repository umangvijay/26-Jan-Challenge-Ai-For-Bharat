import React from 'react';

/**
 * ThemeFooter - Patriotic footer component with Republic Day theme
 * 
 * Displays "Jai Hind – AI for Bharat 2026" text with a faded Preamble snippet
 * as background. Uses Republic Day theme colors (saffron, green, navy blue).
 * 
 * Requirements: 12.5
 */
const ThemeFooter: React.FC = () => {
  // Excerpt from the Preamble to the Constitution of India
  const preambleText = `WE, THE PEOPLE OF INDIA, having solemnly resolved to constitute India into a 
SOVEREIGN SOCIALIST SECULAR DEMOCRATIC REPUBLIC and to secure to all its citizens: 
JUSTICE, social, economic and political; LIBERTY of thought, expression, belief, faith and worship; 
EQUALITY of status and of opportunity; and to promote among them all FRATERNITY assuring the 
dignity of the individual and the unity and integrity of the Nation;`;

  return (
    <footer className="relative w-full bg-gradient-to-r from-saffron-500 to-saffron-600 py-4 px-6 overflow-hidden">
      {/* Faded Preamble background */}
      <div 
        className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none"
        aria-hidden="true"
      >
        <p className="text-xs text-white font-serif leading-relaxed text-center px-4 select-none">
          {preambleText}
        </p>
      </div>
      
      {/* Main footer text */}
      <div className="relative z-10 text-center">
        <p className="text-white font-semibold text-sm md:text-base tracking-wide">
          Jai Hind – AI for Bharat 2026
        </p>
      </div>
    </footer>
  );
};

export default ThemeFooter;
