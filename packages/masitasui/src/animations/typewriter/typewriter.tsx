'use client';

import { useEffect, useState, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import './typewriter.css';

export interface TypewriterProps extends HTMLAttributes<HTMLSpanElement> {
  text: string;
  /** Milisegundos por carácter (`38` por defecto). */
  speed?: number;
  cursor?: boolean;
  onComplete?: () => void;
}

export function Typewriter({
  text,
  speed = 38,
  cursor = true,
  onComplete,
  onClick,
  className,
  ...rest
}: TypewriterProps) {
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState<{ key: string; count: number }>({
    key: text,
    count: 0,
  });

  const currentCount = reduced ? text.length : progress.key === text ? progress.count : 0;

  useEffect(() => {
    if (reduced || typeof window === 'undefined') return;
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        const base = prev.key === text ? prev.count : 0;
        if (base >= text.length) {
          window.clearInterval(interval);
          onComplete?.();
          return { key: text, count: text.length };
        }
        return { key: text, count: base + 1 };
      });
    }, Math.max(12, speed));
    return () => window.clearInterval(interval);
  }, [onComplete, reduced, speed, text]);

  return (
    <span
      onClick={(e) => {
        setProgress({ key: text, count: text.length });
        onClick?.(e);
      }}
      className={cx('ms-typewriter', className)}
      {...rest}
    >
      <span className="ms-typewriter__sr">{text}</span>
      <span aria-hidden="true">{text.slice(0, currentCount)}</span>
      {cursor && <span className="ms-typewriter__cursor" aria-hidden="true" />}
    </span>
  );
}
