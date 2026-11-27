import { useEffect, useRef, useState } from 'react';
import { html } from '../utils/html.js';
import { formatNumber } from '../utils/formatters.js';

/**
 * Smoothly animates a numeric statistic from its previous value to the target
 * live API value. Never fabricates numbers when data is unavailable.
 */
export function AnimatedCounter({ value, loading = false, available = true }) {
  const [displayValue, setDisplayValue] = useState(0);
  const previousRef = useRef(0);

  useEffect(() => {
    if (!available || typeof value !== 'number' || !Number.isFinite(value)) {
      return undefined;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      previousRef.current = value;
      setDisplayValue(value);
      return undefined;
    }

    const startValue = previousRef.current;
    const delta = value - startValue;
    const duration = 750;
    let startTime = null;
    let rafId = null;

    const step = (timestamp) => {
      if (startTime === null) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startValue + delta * eased;
      setDisplayValue(current);

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        previousRef.current = value;
        setDisplayValue(value);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [value, available]);

  if (loading) {
    return html`<div className="skeleton" aria-label="Loading statistic"></div>`;
  }

  if (!available || typeof value !== 'number' || !Number.isFinite(value)) {
    return html`<span className="unavailable-badge">Unavailable</span>`;
  }

  return html`<span className="mono">${formatNumber(displayValue)}</span>`;
}
