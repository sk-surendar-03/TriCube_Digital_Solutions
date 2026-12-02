import React, { useEffect, useRef, useState } from 'react';

const NUMERIC_VALUE_REGEX = /^(\d+)(.*)$/;

/**
 * Smoothly animates integer statistics from 0 to their target value once triggered.
 * Non-numeric values (such as "Salem") render statically without numeric animation.
 */
export default function CountUp({ value, trigger = true, duration = 1250 }) {
  const stringValue = String(value ?? '');
  const match = NUMERIC_VALUE_REGEX.exec(stringValue.trim());
  const isNumeric = Boolean(match);
  const target = isNumeric ? parseInt(match[1], 10) : 0;
  const suffix = isNumeric ? match[2] : '';

  const [displayValue, setDisplayValue] = useState(() => {
    if (!isNumeric) return stringValue;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return stringValue;
    }
    return `0${suffix}`;
  });

  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!isNumeric) {
      setDisplayValue(stringValue);
      return undefined;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      hasAnimatedRef.current = true;
      setDisplayValue(stringValue);
      return undefined;
    }

    if (!trigger || hasAnimatedRef.current) {
      return undefined;
    }

    hasAnimatedRef.current = true;
    let rafId = 0;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Smooth cubic ease-out curve
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);

      setDisplayValue(`${current}${suffix}`);

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplayValue(stringValue);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isNumeric, stringValue, target, suffix, trigger, duration]);

  return (
    <span style={isNumeric ? { fontVariantNumeric: 'tabular-nums' } : undefined}>
      {displayValue}
    </span>
  );
}
