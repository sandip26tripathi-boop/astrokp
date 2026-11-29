'use client';

import React from 'react';

interface PanditJiIconProps {
  className?: string;
  size?: number;
}

export default function PanditJiIcon({ className = 'w-9 h-9', size = 36 }: PanditJiIconProps) {
  return (
    <div
      className={`relative rounded-full overflow-hidden shrink-0 flex items-center justify-center shadow-sm border border-[#D4AF37] bg-gradient-to-tr from-[#FAF4E6] via-[#FFFDF7] to-[#F3E8D2] dark:from-[#231A12] dark:via-[#1A140E] dark:to-[#2A1F16] ${className}`}
      style={{ width: size, height: size }}
      title="VedicWisdom AI Guide"
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full p-1"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="mandalaGold" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D4AF37" />
            <stop offset="60%" stopColor="#B87314" />
            <stop offset="100%" stopColor="#9A5E0D" />
          </radialGradient>
          <linearGradient id="glowRing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#B87314" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.8" />
          </linearGradient>
        </defs>

        {/* Outer Sacred Ring */}
        <circle cx="50" cy="50" r="46" stroke="url(#glowRing)" strokeWidth="1.5" strokeDasharray="3 2" />
        <circle cx="50" cy="50" r="42" stroke="#B87314" strokeWidth="1" opacity="0.6" />

        {/* 12-Ray Cosmic Star / Zodiac Spokes */}
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <line
            key={deg}
            x1="50"
            y1="50"
            x2={50 + 40 * Math.cos((deg * Math.PI) / 180)}
            y2={50 + 40 * Math.sin((deg * Math.PI) / 180)}
            stroke="#B87314"
            strokeWidth="0.75"
            opacity="0.35"
          />
        ))}

        {/* Sacred Hexagram / Sri Yantra Interlocking Triangles */}
        <polygon
          points="50,16 79,66 21,66"
          stroke="url(#mandalaGold)"
          strokeWidth="1.75"
          fill="#B87314"
          fillOpacity="0.08"
        />
        <polygon
          points="50,84 21,34 79,34"
          stroke="url(#mandalaGold)"
          strokeWidth="1.75"
          fill="#D4AF37"
          fillOpacity="0.08"
        />

        {/* Inner Octagram / Diamond Matrix */}
        <rect
          x="34"
          y="34"
          width="32"
          height="32"
          stroke="#D4AF37"
          strokeWidth="1"
          fill="none"
          transform="rotate(45 50 50)"
          opacity="0.7"
        />

        {/* Central Bindu (Cosmic Intelligence Center) */}
        <circle cx="50" cy="50" r="7" fill="url(#mandalaGold)" />
        <circle cx="50" cy="50" r="3" fill="#FFFDF7" />
      </svg>
    </div>
  );
}
