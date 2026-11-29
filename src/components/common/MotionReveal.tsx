import React, { useEffect, useRef, useState } from 'react';

interface MotionRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  variant?: 'up' | 'fade' | 'scale';
}

export const MotionReveal: React.FC<MotionRevealProps> = ({
  children,
  className = '',
  delayMs = 0,
  variant = 'up',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;

    const checkRect = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 120 && rect.bottom > -80) {
        setVisible(true);
        return true;
      }
      return false;
    };

    if (checkRect()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '80px 0px 80px 0px' }
    );

    observer.observe(el);
    // Safety fallback for iOS Safari horizontal carousels or fast momentum scrolls
    const fallbackTimer = setTimeout(() => {
      setVisible(true);
      observer.disconnect();
    }, 950);

    return () => {
      clearTimeout(fallbackTimer);
      observer.disconnect();
    };
  }, [visible]);

  const hiddenClass =
    variant === 'scale'
      ? 'opacity-0 scale-[0.97]'
      : variant === 'fade'
        ? 'opacity-0'
        : 'opacity-0 translate-y-4';

  return (
    <div
      ref={ref}
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
        visible ? 'opacity-100 translate-y-0 scale-100' : hiddenClass
      } ${className}`}
    >
      {children}
    </div>
  );
};

interface AnimatedNumberProps {
  value: number;
  format?: (val: number) => string;
  durationMs?: number;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  format = (n) => Math.round(n).toLocaleString('id-ID'),
  durationMs = 650,
}) => {
  const prefersReduced =
    typeof window === 'undefined' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [displayValue, setDisplayValue] = useState<number>(value);
  const previousRef = useRef<number>(value);

  useEffect(() => {
    if (prefersReduced) {
      previousRef.current = value;
      return;
    }

    const startVal = previousRef.current;
    const delta = value - startVal;
    if (delta === 0) return;

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(startVal + delta * eased);

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplayValue(value);
        previousRef.current = value;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value, durationMs, prefersReduced]);

  return <>{format(prefersReduced ? value : displayValue)}</>;
};
