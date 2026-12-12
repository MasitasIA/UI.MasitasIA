'use client';

import { useRef, type CSSProperties, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import { useInView } from '../../lib/use-in-view';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import './pixel-reveal.css';

export interface PixelRevealProps extends HTMLAttributes<HTMLDivElement> {
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
}

export function PixelReveal({
  delay = 0,
  direction = 'up',
  className,
  style,
  children,
  ...rest
}: PixelRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const visible = reduced || inView;

  const vars = {
    '--ms-reveal-delay': `${delay}ms`,
    ...style,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      className={cx(
        'ms-reveal',
        `ms-reveal--${direction}`,
        visible && 'ms-reveal--visible',
        className,
      )}
      style={vars}
      {...rest}
    >
      {children}
    </div>
  );
}
