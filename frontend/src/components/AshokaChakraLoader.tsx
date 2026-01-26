import React from 'react';

interface AshokaChakraLoaderProps {
  size?: 'sm' | 'md' | 'lg';
}

/**
 * AshokaChakraLoader - Custom loading animation featuring India's national emblem wheel
 * 
 * Displays a rotating Ashoka Chakra with 24 spokes in navy blue color.
 * Supports three size variants: small (sm), medium (md), and large (lg).
 * 
 * @param size - Size variant: 'sm' (32px), 'md' (48px), or 'lg' (64px). Defaults to 'md'.
 * 
 * Requirements: 12.4, 13.1
 */
const AshokaChakraLoader: React.FC<AshokaChakraLoaderProps> = ({ size = 'md' }) => {
  // Size mapping
  const sizeMap: Record<'sm' | 'md' | 'lg', number> = {
    sm: 32,
    md: 48,
    lg: 64,
  };

  const dimension = sizeMap[size];
  const radius = dimension / 2;
  const center = dimension / 2;
  const spokeCount = 24;
  const innerRadius = radius * 0.2; // Inner circle radius
  const outerRadius = radius * 0.9; // Outer circle radius
  const spokeWidth = 2;

  // Generate 24 spokes evenly distributed around the circle
  const spokes = Array.from({ length: spokeCount }, (_, i) => {
    const angle = (i * 360) / spokeCount;
    const angleRad = (angle * Math.PI) / 180;
    
    // Calculate start and end points for each spoke
    const x1 = center + innerRadius * Math.cos(angleRad);
    const y1 = center + innerRadius * Math.sin(angleRad);
    const x2 = center + outerRadius * Math.cos(angleRad);
    const y2 = center + outerRadius * Math.sin(angleRad);

    return { x1, y1, x2, y2, key: i };
  });

  return (
    <div 
      className="inline-flex items-center justify-center"
      role="status"
      aria-label="Loading"
    >
      <svg
        width={dimension}
        height={dimension}
        viewBox={`0 0 ${dimension} ${dimension}`}
        className="ashoka-chakra-loader"
        style={{
          animation: 'spin 2s linear infinite',
        }}
      >
        {/* Outer circle */}
        <circle
          cx={center}
          cy={center}
          r={outerRadius}
          fill="none"
          stroke="#000080"
          strokeWidth={spokeWidth}
        />
        
        {/* Inner circle */}
        <circle
          cx={center}
          cy={center}
          r={innerRadius}
          fill="none"
          stroke="#000080"
          strokeWidth={spokeWidth}
        />
        
        {/* 24 spokes */}
        {spokes.map((spoke) => (
          <line
            key={spoke.key}
            x1={spoke.x1}
            y1={spoke.y1}
            x2={spoke.x2}
            y2={spoke.y2}
            stroke="#000080"
            strokeWidth={spokeWidth}
            strokeLinecap="round"
          />
        ))}
        
        {/* Center dot */}
        <circle
          cx={center}
          cy={center}
          r={innerRadius * 0.5}
          fill="#000080"
        />
      </svg>
      
      <style>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
};

export default AshokaChakraLoader;
