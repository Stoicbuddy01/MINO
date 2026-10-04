import React from 'react';

export const MinoLogo: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="mino-left" x1="20" y1="20" x2="60" y2="80" gradientUnits="userSpaceOnUse">
          <stop stopColor="#18181b" /> {/* zinc-900 */}
          <stop offset="1" stopColor="#09090b" /> {/* zinc-950 */}
        </linearGradient>

        <linearGradient id="mino-right" x1="40" y1="20" x2="80" y2="80" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#a1a1aa" /> {/* zinc-400 */}
        </linearGradient>

        <filter id="shadow" x="-10%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.5" floodColor="#000000" />
        </filter>
      </defs>

      {/* Left side */}
      <path
        d="M20 25 C20 22 22 20 25 20 L30 20 L55 45 L35 65 L25 80 C22 80 20 78 20 75 Z"
        fill="url(#mino-left)"
      />

      {/* Right side overlapping swoop */}
      <path
        d="M80 25 C80 22 78 20 75 20 L70 20 L40 50 C40 50 55 70 75 80 C78 80 80 78 80 75 Z"
        fill="url(#mino-right)"
        filter="url(#shadow)"
      />
    </svg>
  );
};
