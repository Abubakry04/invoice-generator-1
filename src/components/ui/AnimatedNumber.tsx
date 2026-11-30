import React, { useEffect, useState, useRef } from 'react';
import { formatCurrency } from '../../lib/formatCurrency';

interface AnimatedNumberProps {
  value: number;
  currency?: string;
  duration?: number;
  className?: string;
  adaptiveSize?: boolean;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  currency,
  duration = 750,
  className = '',
  adaptiveSize = false,
}) => {
  const [displayValue, setDisplayValue] = useState(0);
  const prevValueRef = useRef(0);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const startValue = prevValueRef.current;
    const endValue = value;
    const startTime = performance.now();

    if (startValue === endValue) {
      setDisplayValue(endValue);
      return;
    }

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out expo cubic
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = startValue + (endValue - startValue) * ease;

      setDisplayValue(current);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayValue(endValue);
        prevValueRef.current = endValue;
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [value, duration]);

  const formatted = currency
    ? formatCurrency(displayValue, currency)
    : Math.round(displayValue).toLocaleString();

  const finalFormatted = currency
    ? formatCurrency(value, currency)
    : Math.round(value).toLocaleString();

  const sizeClass = adaptiveSize
    ? finalFormatted.length > 18
      ? 'text-sm sm:text-[15px] xl:text-base tracking-tighter break-all'
      : finalFormatted.length > 15
        ? 'text-[15px] sm:text-base xl:text-[17px] tracking-tighter'
        : finalFormatted.length > 12
          ? 'text-lg sm:text-xl tracking-tight'
          : 'text-xl sm:text-2xl'
    : '';

  return (
    <span className={`${sizeClass} ${className}`.trim()} title={finalFormatted}>
      {formatted}
    </span>
  );
};
