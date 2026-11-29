import React, { useId } from 'react';

interface ZiforaLogoProps {
  /** 'light' = Royal Blue gradient for light/white surfaces; 'dark' = Crisp White/Ice-Blue for dark Navy surfaces */
  variant?: 'light' | 'dark';
  className?: string;
}

/**
 * Official ZIFORA vector emblem:
 * Top GIS map pin + faceted globe arc + 3-bar open ledger + cupped hands + dual sweeping waves.
 */
export const ZiforaLogo: React.FC<ZiforaLogoProps> = ({
  variant = 'light',
  className = 'w-9 h-9',
}) => {
  const uid = useId().replace(/:/g, '');
  const gradMainId = `zifora-grad-${uid}`;
  const gradFacetId = `zifora-facet-${uid}`;
  const gradWaveId = `zifora-wave-${uid}`;
  const clipSphereId = `zifora-sphere-${uid}`;

  const stopStart = variant === 'dark' ? '#FFFFFF' : '#13265E';
  const stopMid = variant === 'dark' ? '#E8F0FC' : '#1F3A8B';
  const stopEnd = variant === 'dark' ? '#A8C3EE' : '#3B6FD4';

  const facetA = variant === 'dark' ? '#FFFFFF' : '#2749A3';
  const facetB = variant === 'dark' ? '#B9D1F8' : '#5885DB';

  const waveStart = variant === 'dark' ? '#DCE7F9' : '#2749A3';
  const waveEnd = variant === 'dark' ? '#8FAEE2' : '#6D9BF1';

  const pinDotFill = variant === 'dark' ? '#13265E' : '#FFFFFF';

  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradMainId} x1="16" y1="6" x2="86" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={stopStart} />
          <stop offset="55%" stopColor={stopMid} />
          <stop offset="100%" stopColor={stopEnd} />
        </linearGradient>
        <linearGradient id={gradFacetId} x1="20" y1="20" x2="80" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={facetA} />
          <stop offset="100%" stopColor={facetB} />
        </linearGradient>
        <linearGradient id={gradWaveId} x1="20" y1="70" x2="88" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={waveStart} />
          <stop offset="100%" stopColor={waveEnd} />
        </linearGradient>
        <clipPath id={clipSphereId}>
          <circle cx="50" cy="49" r="30.5" />
        </clipPath>
      </defs>

      {/* Outer Circular Globe Rim framing top facets cleanly behind Pin & Hands */}
      <path
        d="M20.2 52.5C18.6 37.5 27.6 24.4 40.2 19.8"
        stroke={`url(#${gradMainId})`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M79.8 52.5C81.4 37.5 72.4 24.4 59.8 19.8"
        stroke={`url(#${gradMainId})`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Geometric Faceted Network Inside Sphere */}
      <g clipPath={`url(#${clipSphereId})`} opacity="0.58">
        <path d="M21 37 L42 22 L46 37 L20 45 Z" fill={`url(#${gradFacetId})`} />
        <path d="M18 48 L36 42 L35 58 L20 58 Z" fill={`url(#${gradFacetId})`} fillOpacity="0.82" />
        <path d="M40 39 L48.5 39 L38 51 Z" fill={`url(#${gradFacetId})`} fillOpacity="0.7" />
        <path d="M79 37 L58 22 L54 37 L80 45 Z" fill={`url(#${gradFacetId})`} />
        <path d="M82 48 L64 42 L65 58 L80 58 Z" fill={`url(#${gradFacetId})`} fillOpacity="0.82" />
        <path d="M60 39 L51.5 39 L62 51 Z" fill={`url(#${gradFacetId})`} fillOpacity="0.7" />
      </g>

      {/* Top Center GIS Location Pin */}
      <path
        d="M50 5C42.5 5 36.5 10.9 36.5 18.2C36.5 26 46.6 35.1 48.8 37C49.5 37.6 50.5 37.6 51.2 37C53.4 35.1 63.5 26 63.5 18.2C63.5 10.9 57.5 5 50 5Z"
        fill={`url(#${gradMainId})`}
      />
      <circle cx="50" cy="18" r="4.6" fill={pinDotFill} />

      {/* Center Digital Ledger Frame & 3 Horizontal Bars */}
      <path
        d="M39.5 60.5V46C39.5 43.2 41.7 41 44.5 41H55.5C58.3 41 60.5 43.2 60.5 46V60.5"
        stroke={`url(#${gradMainId})`}
        strokeWidth="3.3"
        strokeLinecap="round"
      />
      <rect x="44.2" y="46.2" width="11.6" height="2.6" rx="1.3" fill={`url(#${gradMainId})`} />
      <rect x="44.2" y="51.4" width="11.6" height="2.6" rx="1.3" fill={`url(#${gradMainId})`} />
      <rect x="44.2" y="56.6" width="11.6" height="2.6" rx="1.3" fill={`url(#${gradMainId})`} />

      {/* Left Cupped Hand cradling Globe & Ledger */}
      <path
        d="M15.6 39.2C15.5 37.7 17.2 37.3 18.1 38.5C22.2 44.3 28.4 51.6 32.8 56.2C34 52.8 33.4 49.4 32 46.8C31.5 45.8 32.5 44.7 33.5 45.4C37.5 48.2 39.6 53.3 39.9 58.6C42.2 61.5 45.1 65.1 48.5 69.2C49.2 70 48.8 71.3 47.8 71.7C39.3 74.8 28.1 72.7 21.4 64.9C16.2 58.9 14.5 48.6 15.6 39.2Z"
        fill={`url(#${gradMainId})`}
      />

      {/* Right Cupped Hand cradling Globe & Ledger */}
      <path
        d="M84.4 39.2C84.5 37.7 82.8 37.3 81.9 38.5C77.8 44.3 71.6 51.6 67.2 56.2C66 52.8 66.6 49.4 68 46.8C68.5 45.8 67.5 44.7 66.5 45.4C62.5 48.2 60.4 53.3 60.1 58.6C57.8 61.5 54.9 65.1 51.5 69.2C50.8 70 51.2 71.3 52.2 71.7C60.7 74.8 71.9 72.7 78.6 64.9C83.8 58.9 85.5 48.6 84.4 39.2Z"
        fill={`url(#${gradMainId})`}
      />

      {/* Dual Sweeping Ribbon Waves Underneath */}
      <path
        d="M21 71.5C32.5 81.2 54.2 83.2 86.2 67.8C73.4 78.1 51.8 84.4 34.8 80.3C27.8 78.6 22.8 75 21 71.5Z"
        fill={`url(#${gradWaveId})`}
      />
      <path
        d="M26.5 79.4C39.2 91.2 63.8 90.3 81.6 75.5C69.4 89.2 47.2 94.5 32.5 87.2C29.1 85.4 27.2 82.4 26.5 79.4Z"
        fill={`url(#${gradWaveId})`}
        fillOpacity="0.86"
      />
    </svg>
  );
};
