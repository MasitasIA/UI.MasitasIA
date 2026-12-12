'use client';

import { useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import { useInView } from '../../lib/use-in-view';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import './count-up.css';

export interface CountUpProps extends HTMLAttributes<HTMLSpanElement> {
  to: number;
  from?: number;
  duration?: number;
  steps?: number;
  prefix?: string;
  suffix?: string;
}

export function CountUp({
  to,
  from = 0,
  duration = 900,
  steps = 12,
  prefix = '',
  suffix = '',
  className,
  ...rest
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const [state, setState] = useState<{ target: number; value: number }>({
    target: to,
    value: from,
  });

  const display = reduced ? to : state.target === to ? state.value : from;

  useEffect(() => {
    if (reduced || !inView || typeof window === 'undefined') return;
    let tick = 0;
    const totalSteps = Math.max(2, steps);
    const intervalMs = Math.max(20, Math.round(duration / totalSteps));
    const timer = window.setInterval(() => {
      tick += 1;
      if (tick >= totalSteps) {
        setState({ target: to, value: to });
        window.clearInterval(timer);
      } else {
        const next = Math.round(from + ((to - from) * tick) / totalSteps);
        setState({ target: to, value: next });
      }
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [duration, from, inView, reduced, steps, to]);

  const formatted = `${prefix}${display.toLocaleString('es-AR')}${suffix}`;
  const finalLabel = `${prefix}${to.toLocaleString('es-AR')}${suffix}`;

  return (
    <span ref={ref} className={cx('ms-countup', className)} {...rest}>
      <span className="ms-countup__sr">{finalLabel}</span>
      <span aria-hidden="true">{formatted}</span>
    </span>
  );
}
