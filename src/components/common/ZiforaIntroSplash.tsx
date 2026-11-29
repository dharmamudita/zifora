import React, { useEffect, useLayoutEffect, useState } from 'react';
import { GeometricBackdrop } from './GeometricBackdrop';

interface ZiforaIntroSplashProps {
  isAdminRoute: boolean;
}

type SplashPhase = 'playing' | 'exiting' | 'done';

let splashPlayedInCurrentVisit = false;

function shouldPlaySplashOnMount(isAdminRoute: boolean): boolean {
  if (typeof window === 'undefined' || isAdminRoute || splashPlayedInCurrentVisit) {
    return false;
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }
  if (new URLSearchParams(window.location.search).get('noIntro') === '1') {
    return false;
  }
  return true;
}

function clearPendingClass(): void {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.remove('zf-intro-pending');
  }
}

/**
 * Architectural Sapphire Intro Splash exclusive to ZIFORA:
 * Stages: Radar Orbit -> Vector Globe Rim Draw -> Faceted Poly Triangles ->
 * Dual Cupped Hands -> Ledger Bars Ascend -> GIS Pin Drop + Sonar Ping ->
 * Horizon Waves Unfurl -> Wordmark Sheen -> Upward Horizon Wipe Exit.
 */
export const ZiforaIntroSplash: React.FC<ZiforaIntroSplashProps> = ({ isAdminRoute }) => {
  const [phase, setPhase] = useState<SplashPhase>(() => {
    const play = shouldPlaySplashOnMount(isAdminRoute);
    if (play) {
      splashPlayedInCurrentVisit = true;
      return 'playing';
    }
    return 'done';
  });

  useLayoutEffect(() => {
    clearPendingClass();
  }, []);

  useEffect(() => {
    if (phase === 'done') {
      document.documentElement.style.overflow = '';
      clearPendingClass();
      return undefined;
    }

    if (phase === 'exiting') {
      document.documentElement.style.overflow = '';
      const doneTimer = window.setTimeout(() => {
        setPhase('done');
        clearPendingClass();
      }, 600);

      return () => {
        window.clearTimeout(doneTimer);
      };
    }

    // phase === 'playing' (3.9s playback + 0.6s upward exit = 4.5s total)
    document.documentElement.style.overflow = 'hidden';

    const exitTimer = window.setTimeout(() => {
      setPhase((curr) => (curr === 'playing' ? 'exiting' : curr));
    }, 3900);

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPhase((curr) => (curr === 'playing' ? 'exiting' : curr));
      }
    };
    window.addEventListener('keydown', handleEscape);

    return () => {
      window.clearTimeout(exitTimer);
      window.removeEventListener('keydown', handleEscape);
      document.documentElement.style.overflow = '';
    };
  }, [phase]);

  if (phase === 'done') return null;

  const isExiting = phase === 'exiting';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Animasi Pembuka ZIFORA"
      className={`fixed inset-0 w-full h-[100dvh] z-[120] flex flex-col items-center justify-center overflow-hidden select-none text-white transition-[transform,opacity,border-radius] duration-[600ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
        isExiting
          ? '-translate-y-full rounded-b-[40px] sm:rounded-b-[64px] pointer-events-none shadow-[0_24px_60px_rgba(11,25,66,0.45)]'
          : 'translate-y-0 rounded-none pointer-events-auto'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #1F3A8B 0%, #13265E 48%, #0B1942 100%)',
        willChange: 'transform, opacity',
      }}
    >
      <GeometricBackdrop variant="hero" />

      {/* Subtle Corner Telemetry Hairlines (Original Architectural Framing) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 sm:inset-8 border border-[#D2E3FF]/[0.08] rounded-3xl zf-splash-frame"
      >
        <span className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-[#7CA2E8]/60 rounded-tl-3xl" />
        <span className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-[#7CA2E8]/60 rounded-tr-3xl" />
        <span className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-[#7CA2E8]/60 rounded-bl-3xl" />
        <span className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-[#7CA2E8]/60 rounded-br-3xl" />
      </div>

      {/* Center Emblem Composition */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center text-center px-6 max-w-md transition-all duration-300 ${
          isExiting ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}
      >
        {/* Radar Rings + Glow Halo behind Self-Constructing Emblem */}
        <div className="relative w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center">
          {/* Sapphire Radial Aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-60 h-60 sm:w-72 sm:h-72 rounded-full zf-splash-aura"
            style={{
              background:
                'radial-gradient(circle, rgba(147, 197, 253, 0.34) 0%, rgba(59, 111, 212, 0.14) 45%, transparent 72%)',
            }}
          />

          {/* Outer Dotted Compass Orbit (Slow Rotation) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border border-dashed border-[#D2E3FF]/25 zf-splash-orbit"
          />

          {/* Inner Crisp Ring */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-full border border-white/15 bg-white/[0.04] backdrop-blur-sm shadow-[inset_0_0_28px_rgba(210,227,255,0.12)]"
          />

          {/* Sonar Ping Ring Triggered When GIS Pin Lands on Coordinates */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[22%] w-7 h-7 rounded-full border-2 border-[#93C5FD] zf-splash-sonar"
          />

          {/* Self-Constructing Animated ZIFORA Vector Emblem */}
          <svg
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 drop-shadow-[0_12px_28px_rgba(11,25,66,0.6)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="zf-splash-main" x1="16" y1="6" x2="86" y2="86" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="55%" stopColor="#E8F0FC" />
                <stop offset="100%" stopColor="#A8C3EE" />
              </linearGradient>
              <linearGradient id="zf-splash-facet" x1="20" y1="20" x2="80" y2="62" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#B9D1F8" />
              </linearGradient>
              <linearGradient id="zf-splash-wave" x1="20" y1="70" x2="88" y2="92" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#DCE7F9" />
                <stop offset="100%" stopColor="#8FAEE2" />
              </linearGradient>
              <clipPath id="zf-splash-sphere">
                <circle cx="50" cy="49" r="30.5" />
              </clipPath>
            </defs>

            {/* 1. Globe Rim Arcs Draw Inward */}
            <path
              d="M20.2 52.5C18.6 37.5 27.6 24.4 40.2 19.8"
              stroke="url(#zf-splash-main)"
              strokeWidth="2.4"
              strokeLinecap="round"
              pathLength={1}
              className="zf-draw-rim"
            />
            <path
              d="M79.8 52.5C81.4 37.5 72.4 24.4 59.8 19.8"
              stroke="url(#zf-splash-main)"
              strokeWidth="2.4"
              strokeLinecap="round"
              pathLength={1}
              className="zf-draw-rim zf-draw-rim-r"
            />

            {/* 2. Geometric Facets Bloom */}
            <g clipPath="url(#zf-splash-sphere)" className="zf-facets-bloom">
              <path d="M21 37 L42 22 L46 37 L20 45 Z" fill="url(#zf-splash-facet)" />
              <path d="M18 48 L36 42 L35 58 L20 58 Z" fill="url(#zf-splash-facet)" fillOpacity="0.82" />
              <path d="M40 39 L48.5 39 L38 51 Z" fill="url(#zf-splash-facet)" fillOpacity="0.7" />
              <path d="M79 37 L58 22 L54 37 L80 45 Z" fill="url(#zf-splash-facet)" />
              <path d="M82 48 L64 42 L65 58 L80 58 Z" fill="url(#zf-splash-facet)" fillOpacity="0.82" />
              <path d="M60 39 L51.5 39 L62 51 Z" fill="url(#zf-splash-facet)" fillOpacity="0.7" />
            </g>

            {/* 3. Digital Ledger Outline & 3 Ascending Data Bars */}
            <path
              d="M39.5 60.5V46C39.5 43.2 41.7 41 44.5 41H55.5C58.3 41 60.5 43.2 60.5 46V60.5"
              stroke="url(#zf-splash-main)"
              strokeWidth="3.3"
              strokeLinecap="round"
              pathLength={1}
              className="zf-draw-ledger"
            />
            <rect x="44.2" y="46.2" width="11.6" height="2.6" rx="1.3" fill="url(#zf-splash-main)" className="zf-bar-1" />
            <rect x="44.2" y="51.4" width="11.6" height="2.6" rx="1.3" fill="url(#zf-splash-main)" className="zf-bar-2" />
            <rect x="44.2" y="56.6" width="11.6" height="2.6" rx="1.3" fill="url(#zf-splash-main)" className="zf-bar-3" />

            {/* 4. Cupped Hands Glide Together */}
            <path
              d="M15.6 39.2C15.5 37.7 17.2 37.3 18.1 38.5C22.2 44.3 28.4 51.6 32.8 56.2C34 52.8 33.4 49.4 32 46.8C31.5 45.8 32.5 44.7 33.5 45.4C37.5 48.2 39.6 53.3 39.9 58.6C42.2 61.5 45.1 65.1 48.5 69.2C49.2 70 48.8 71.3 47.8 71.7C39.3 74.8 28.1 72.7 21.4 64.9C16.2 58.9 14.5 48.6 15.6 39.2Z"
              fill="url(#zf-splash-main)"
              className="zf-hand-left"
            />
            <path
              d="M84.4 39.2C84.5 37.7 82.8 37.3 81.9 38.5C77.8 44.3 71.6 51.6 67.2 56.2C66 52.8 66.6 49.4 68 46.8C68.5 45.8 67.5 44.7 66.5 45.4C62.5 48.2 60.4 53.3 60.1 58.6C57.8 61.5 54.9 65.1 51.5 69.2C50.8 70 51.2 71.3 52.2 71.7C60.7 74.8 71.9 72.7 78.6 64.9C83.8 58.9 85.5 48.6 84.4 39.2Z"
              fill="url(#zf-splash-main)"
              className="zf-hand-right"
            />

            {/* 5. Top GIS Map Pin Drop */}
            <g className="zf-pin-drop">
              <path
                d="M50 5C42.5 5 36.5 10.9 36.5 18.2C36.5 26 46.6 35.1 48.8 37C49.5 37.6 50.5 37.6 51.2 37C53.4 35.1 63.5 26 63.5 18.2C63.5 10.9 57.5 5 50 5Z"
                fill="url(#zf-splash-main)"
              />
              <circle cx="50" cy="18" r="4.6" fill="#13265E" />
            </g>

            {/* 6. Sweeping Ribbon Waves Unfurl */}
            <path
              d="M21 71.5C32.5 81.2 54.2 83.2 86.2 67.8C73.4 78.1 51.8 84.4 34.8 80.3C27.8 78.6 22.8 75 21 71.5Z"
              fill="url(#zf-splash-wave)"
              className="zf-wave-1"
            />
            <path
              d="M26.5 79.4C39.2 91.2 63.8 90.3 81.6 75.5C69.4 89.2 47.2 94.5 32.5 87.2C29.1 85.4 27.2 82.4 26.5 79.4Z"
              fill="url(#zf-splash-wave)"
              fillOpacity="0.86"
              className="zf-wave-2"
            />
          </svg>
        </div>

        {/* Masked Brand Wordmark + Crystalline Gleam */}
        <div className="mt-5 overflow-hidden px-2">
          <div className="relative inline-block zf-splash-wordmark">
            <h1 className="text-3xl sm:text-4xl font-extrabold font-display tracking-[0.22em] text-white pl-[0.22em]">
              ZIFORA
            </h1>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-10 w-10 -skew-x-12 bg-gradient-to-r from-transparent via-white/75 to-transparent zf-splash-sheen"
            />
          </div>
        </div>

        <div className="mt-2 overflow-hidden">
          <p className="text-[11px] sm:text-xs font-semibold tracking-widest uppercase text-[#B5C9EC] zf-splash-tagline">
            ZISWAF Digital • Transparan • Geospasial GIS
          </p>
        </div>

        {/* Sleek Horizontal Telemetry Loader Pill */}
        <div className="mt-6 w-44 sm:w-56 h-1 rounded-full bg-white/15 overflow-hidden relative">
          <div className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#5C8AE0] via-white to-[#93C5FD] shadow-[0_0_12px_rgba(147,197,253,0.85)] zf-splash-progress" />
        </div>
      </div>
    </div>
  );
};
