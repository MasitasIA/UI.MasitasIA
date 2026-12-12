'use client';

import { useEffect, useRef, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import { useInView } from '../../lib/use-in-view';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import './starfield.css';

export interface StarfieldProps extends HTMLAttributes<HTMLDivElement> {
  density?: number;
  speed?: number;
  pixelSize?: number;
}

interface Star {
  x: number;
  y: number;
  layer: 1 | 2 | 3;
}

export function Starfield({
  density = 70,
  speed = 1,
  pixelSize = 3,
  className,
  children,
  ...rest
}: StarfieldProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inView = useInView(wrapRef);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = wrapRef.current;
    if (!canvas || !host || typeof window === 'undefined') return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    let width = Math.max(1, host.clientWidth || 320);
    let height = Math.max(1, host.clientHeight || 180);
    canvas.width = width;
    canvas.height = height;

    const stars: Star[] = Array.from({ length: Math.max(10, density) }, (_, i) => ({
      x: ((i * 97) % width),
      y: ((i * 53) % height),
      layer: ((i % 3) + 1) as 1 | 2 | 3,
    }));

    const colors = ['#fff4de', '#ff8da1', '#8fe8c6'] as const;

    const drawFrame = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        ctx.fillStyle = colors[s.layer - 1]!;
        const sz = s.layer === 3 ? pixelSize + 1 : pixelSize;
        ctx.fillRect(Math.floor(s.x), Math.floor(s.y), sz, sz);
      }
    };

    drawFrame();

    const ro = new ResizeObserver(() => {
      width = Math.max(1, host.clientWidth || 320);
      height = Math.max(1, host.clientHeight || 180);
      canvas.width = width;
      canvas.height = height;
      drawFrame();
    });
    ro.observe(host);

    if (reduced || !inView) {
      return () => ro.disconnect();
    }

    let raf = 0;
    const step = () => {
      for (const s of stars) {
        s.x -= s.layer * 0.35 * speed;
        if (s.x < -pixelSize) {
          s.x = width + pixelSize;
        }
      }
      drawFrame();
      raf = window.requestAnimationFrame(step);
    };
    raf = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [density, inView, pixelSize, reduced, speed]);

  return (
    <div ref={wrapRef} className={cx('ms-starfield', className)} {...rest}>
      <canvas ref={canvasRef} aria-hidden="true" className="ms-starfield__canvas" />
      <div className="ms-starfield__content">{children}</div>
    </div>
  );
}
