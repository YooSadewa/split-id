import { useEffect, useRef, useState } from 'react';
import { formatRupiah } from '../mocks/data';

interface AnimatedRupiahProps {
  value: number;
  className?: string;
}

export function AnimatedRupiah({ value, className }: AnimatedRupiahProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    const start = currentRef.current;
    const end = value;
    if (start === end) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof window === 'undefined' || !window.requestAnimationFrame) {
      currentRef.current = end;
      const syncId = window.setTimeout(() => setDisplayValue(end), 0);
      return () => window.clearTimeout(syncId);
    }

    const duration = 240;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(start + (end - start) * eased);
      currentRef.current = next;
      setDisplayValue(next);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        currentRef.current = end;
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [value]);

  return <span className={className}>{formatRupiah(displayValue)}</span>;
}
