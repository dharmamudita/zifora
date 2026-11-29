import React, { useId } from 'react';

export type GeometricBackdropVariant =
  | 'hero'
  | 'banner'
  | 'navbar'
  | 'light-canvas'
  | 'light-band'
  | 'footer';

interface GeometricBackdropProps {
  variant?: GeometricBackdropVariant;
}

const DarkWingSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 380 540"
    preserveAspectRatio="none"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Soft ice-blue upper diagonal wing */}
    <polygon points="0,0 185,0 64,270 0,218" fill="#8FB2EA" fillOpacity="0.22" />
    {/* Crisp highlight strip */}
    <polygon points="148,0 166,0 52,235 34,235" fill="#D2E3FF" fillOpacity="0.16" />
    {/* Deep navy upper chevron fold */}
    <polygon points="0,28 96,0 232,238 110,342 0,192" fill="#091538" fillOpacity="0.54" />
    {/* Lower intersecting deep navy facet */}
    <polygon points="0,330 124,230 242,422 132,540 0,540" fill="#0B1942" fillOpacity="0.68" />
    {/* Mid slate-blue geometric accent */}
    <polygon points="0,455 152,328 268,540 76,540" fill="#4B79D4" fillOpacity="0.20" />
    {/* Bottom subtle ice corner wedge */}
    <polygon points="150,540 248,430 322,540" fill="#95B8EE" fillOpacity="0.15" />
  </svg>
);

const LightWingSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 380 540"
    preserveAspectRatio="none"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Airy ice-blue faceted geometric shards for light backgrounds */}
    <polygon points="0,0 190,0 68,265 0,215" fill="#DBEAFE" fillOpacity="0.65" />
    <polygon points="0,42 104,0 236,242 114,344 0,196" fill="#C7DCFC" fillOpacity="0.48" />
    <polygon points="152,0 172,0 58,236 38,236" fill="#1F3A8B" fillOpacity="0.06" />
    <polygon points="0,336 120,236 238,425 128,540 0,540" fill="#D2E3FF" fillOpacity="0.46" />
    <polygon points="0,460 148,332 260,540 72,540" fill="#1F3A8B" fillOpacity="0.045" />
  </svg>
);

const DotMatrix: React.FC<{ className?: string; color: string; opacity: number }> = ({
  className = '',
  color,
  opacity,
}) => {
  const uid = useId().replace(/:/g, '');
  const patId = `z-dots-${uid}`;

  return (
    <svg
      viewBox="0 0 80 40"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id={patId} width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.5" fill={color} fillOpacity={opacity} />
        </pattern>
      </defs>
      <rect width="80" height="40" fill={`url(#${patId})`} />
    </svg>
  );
};

export const GeometricBackdrop: React.FC<GeometricBackdropProps> = ({ variant = 'hero' }) => {
  if (variant === 'light-canvas') {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none select-none overflow-hidden z-0"
      >
        <div className="absolute inset-0 bg-light-geometric opacity-75" />
        <div className="hidden md:block absolute top-16 left-0 w-72 lg:w-96 h-[520px] opacity-80">
          <LightWingSvg className="w-full h-full" />
        </div>
        <div className="hidden md:block absolute top-28 right-0 w-72 lg:w-96 h-[520px] opacity-80 -scale-x-100">
          <LightWingSvg className="w-full h-full" />
        </div>
        <div className="hidden md:block absolute bottom-0 left-0 w-64 lg:w-80 h-[420px] opacity-65 -scale-y-100">
          <LightWingSvg className="w-full h-full" />
        </div>
        <div className="hidden md:block absolute bottom-0 right-0 w-64 lg:w-80 h-[420px] opacity-65 -scale-x-100 -scale-y-100">
          <LightWingSvg className="w-full h-full" />
        </div>
        <DotMatrix
          className="hidden lg:block absolute top-44 left-12 w-24 h-12"
          color="#1F3A8B"
          opacity={0.18}
        />
        <DotMatrix
          className="hidden lg:block absolute bottom-44 right-12 w-24 h-12"
          color="#1F3A8B"
          opacity={0.18}
        />
      </div>
    );
  }

  if (variant === 'light-band') {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      >
        <div className="absolute inset-0 bg-light-geometric opacity-50" />
        <div className="absolute top-0 left-0 w-44 sm:w-64 h-full opacity-70">
          <LightWingSvg className="w-full h-full" />
        </div>
        <div className="absolute top-0 right-0 w-44 sm:w-64 h-full opacity-70 -scale-x-100">
          <LightWingSvg className="w-full h-full" />
        </div>
        <DotMatrix
          className="hidden sm:block absolute top-6 right-8 w-20 h-10"
          color="#1F3A8B"
          opacity={0.15}
        />
        <DotMatrix
          className="hidden sm:block absolute bottom-6 left-8 w-20 h-10"
          color="#1F3A8B"
          opacity={0.15}
        />
      </div>
    );
  }

  if (variant === 'navbar') {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none overflow-hidden rounded-[inherit]"
      >
        <div className="absolute inset-0 bg-islamic-pattern opacity-15" />
        <svg
          viewBox="0 0 220 80"
          preserveAspectRatio="none"
          className="absolute top-0 left-0 h-full w-32 sm:w-52 opacity-90"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <polygon points="0,0 132,0 74,80 0,80" fill="#0B1942" fillOpacity="0.62" />
          <polygon points="0,0 168,0 114,80 58,80" fill="#4B79D4" fillOpacity="0.22" />
          <polygon points="108,0 120,0 68,80 56,80" fill="#D2E3FF" fillOpacity="0.18" />
        </svg>
        <svg
          viewBox="0 0 220 80"
          preserveAspectRatio="none"
          className="absolute top-0 right-0 h-full w-32 sm:w-52 opacity-90 -scale-x-100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <polygon points="0,0 132,0 74,80 0,80" fill="#0B1942" fillOpacity="0.62" />
          <polygon points="0,0 168,0 114,80 58,80" fill="#4B79D4" fillOpacity="0.22" />
          <polygon points="108,0 120,0 68,80 56,80" fill="#D2E3FF" fillOpacity="0.18" />
        </svg>
        <DotMatrix
          className="hidden md:block absolute top-1.5 left-44 w-14 h-6"
          color="#D2E3FF"
          opacity={0.28}
        />
        <DotMatrix
          className="hidden md:block absolute bottom-1.5 right-44 w-14 h-6"
          color="#D2E3FF"
          opacity={0.28}
        />
      </div>
    );
  }

  if (variant === 'banner') {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      >
        <div className="absolute inset-0 bg-islamic-pattern opacity-15" />
        <div className="absolute top-0 left-0 w-36 sm:w-48 h-full opacity-50">
          <DarkWingSvg className="w-full h-full" />
        </div>
        <div className="absolute top-0 right-0 w-52 sm:w-72 h-full opacity-95 -scale-x-100">
          <DarkWingSvg className="w-full h-full" />
        </div>
        <DotMatrix
          className="hidden sm:block absolute top-5 right-8 w-20 h-10"
          color="#D2E3FF"
          opacity={0.34}
        />
      </div>
    );
  }

  if (variant === 'footer') {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      >
        <div className="absolute inset-0 bg-islamic-pattern opacity-10" />
        <div className="hidden sm:block absolute top-0 left-0 w-64 h-full opacity-60">
          <DarkWingSvg className="w-full h-full" />
        </div>
        <div className="hidden sm:block absolute top-0 right-0 w-64 h-full opacity-60 -scale-x-100">
          <DarkWingSvg className="w-full h-full" />
        </div>
        <DotMatrix
          className="hidden lg:block absolute bottom-8 right-10 w-20 h-10"
          color="#D2E3FF"
          opacity={0.22}
        />
      </div>
    );
  }

  // Default: 'hero'
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none select-none overflow-hidden"
    >
      <div className="absolute inset-0 bg-islamic-pattern opacity-15" />
      <div className="absolute -top-32 left-1/3 w-[500px] h-[500px] rounded-full bg-[#3B6FD4]/20 blur-3xl" />
      <div className="hidden sm:block absolute top-0 left-0 w-56 md:w-72 lg:w-[340px] h-full opacity-90">
        <DarkWingSvg className="w-full h-full" />
      </div>
      <div className="hidden sm:block absolute top-0 right-0 w-56 md:w-72 lg:w-[360px] h-full opacity-95 -scale-x-100">
        <DarkWingSvg className="w-full h-full" />
      </div>
      {/* Mobile subtle corner diagonal facet */}
      <div className="sm:hidden absolute top-0 right-0 w-44 h-full opacity-75 -scale-x-100">
        <DarkWingSvg className="w-full h-full" />
      </div>
      <DotMatrix
        className="hidden sm:block absolute top-28 left-8 lg:left-14 w-24 h-12"
        color="#D2E3FF"
        opacity={0.34}
      />
      <DotMatrix
        className="hidden sm:block absolute top-28 right-8 lg:right-14 w-24 h-12"
        color="#D2E3FF"
        opacity={0.34}
      />
    </div>
  );
};
