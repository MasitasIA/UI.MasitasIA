'use client';

import {
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type MouseEvent,
} from 'react';
import { cx } from '../../lib/cx';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import './click-particles.css';

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
}

const BURST_COLORS = [
  'var(--ms-color-primary)',
  'var(--ms-color-secondary)',
  'var(--ms-color-accent)',
  'var(--ms-color-warning)',
] as const;

export interface ClickParticlesProps extends HTMLAttributes<HTMLDivElement> {
  count?: number;
}

export function ClickParticles({
  count = 8,
  onClick,
  className,
  children,
  ...rest
}: ClickParticlesProps) {
  const reduced = useReducedMotion();
  const seqRef = useRef(0);
  const [particles, setParticles] = useState<BurstParticle[]>([]);

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    onClick?.(e);
    if (reduced || typeof window === 'undefined') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const created: BurstParticle[] = Array.from({ length: count }, (_, idx) => {
      seqRef.current += 1;
      const angle = (Math.PI * 2 * idx) / count;
      const dist = 20 + (idx % 2) * 12;
      return {
        id: seqRef.current,
        x,
        y,
        dx: Math.round(Math.cos(angle) * dist),
        dy: Math.round(Math.sin(angle) * dist),
        color: BURST_COLORS[idx % BURST_COLORS.length]!,
      };
    });

    setParticles((prev) => [...prev, ...created]);
    const ids = new Set(created.map((p) => p.id));
    window.setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 450);
  };

  return (
    <div onClick={handleClick} className={cx('ms-particles', className)} {...rest}>
      {children}
      {particles.map((p) => (
        <span
          key={p.id}
          aria-hidden="true"
          className="ms-particles__dot"
          style={
            {
              left: `${p.x}px`,
              top: `${p.y}px`,
              backgroundColor: p.color,
              '--ms-part-dx': `${p.dx}px`,
              '--ms-part-dy': `${p.dy}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
