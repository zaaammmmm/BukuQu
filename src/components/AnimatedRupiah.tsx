import React, { useEffect, useRef, useState } from 'react';
import { formatRupiah } from '../utils/format';

interface AnimatedRupiahProps {
  value: number;
  prefix?: string;
  duration?: number;
  className?: string;
}

export const AnimatedRupiah: React.FC<AnimatedRupiahProps> = ({
  value,
  prefix = '',
  duration = 520,
  className,
}) => {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [display, setDisplay] = useState<number>(prefersReduced ? value : 0);
  const prevRef = useRef<number>(prefersReduced ? value : 0);

  useEffect(() => {
    if (prefersReduced) {
      prevRef.current = value;
      setDisplay(value);
      return;
    }

    const from = prevRef.current;
    const to = value;
    if (from === to) return;

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Cubic ease-out for snappy deceleration
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(from + (to - from) * eased);
      setDisplay(next);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevRef.current = to;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      prevRef.current = value;
    };
  }, [value, duration, prefersReduced]);

  return <span className={className}>{`${prefix}${formatRupiah(display)}`}</span>;
};
