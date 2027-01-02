'use client';

import { forwardRef, useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { composeRefs } from '../../lib/compose-refs';
import { cx } from '../../lib/cx';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import { resolveCanvasColor } from '../../lib/use-scroll-progress';
import './pixel-cursor-spotlight.css';

export type CursorSpotlightPattern = 'dither' | 'grid' | 'radial';

export interface PixelCursorSpotlightProps extends HTMLAttributes<HTMLDivElement> {
  /** `'container'` ilumina solo el contenedor; `'global'` cubre toda la ventana. */
  scope?: 'container' | 'global';
  /** Radio del foco de luz en px. */
  radius?: number;
  /** Tamaño de bloque de la grilla pixelada en px. */
  pixelSize?: number;
  /** Color CSS del halo (admite `var(--ms-*)`). */
  color?: string;
  /** Opacidad máxima del halo (0.05 a 0.9). */
  opacity?: number;
  /** Patrón visual del foco: tramado Bayer (`dither`), celdas (`grid`) o escalonado (`radial`). */
  pattern?: CursorSpotlightPattern;
  enableOnTouch?: boolean;
  disabled?: boolean;
  children?: ReactNode;
}

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export const PixelCursorSpotlight = forwardRef<HTMLDivElement, PixelCursorSpotlightProps>(
  function PixelCursorSpotlight(
    {
      scope = 'container',
      radius = 130,
      pixelSize = 8,
      color = 'var(--ms-color-primary)',
      opacity = 0.32,
      pattern = 'dither',
      enableOnTouch = false,
      disabled = false,
      className,
      children,
      ...rest
    },
    forwardedRef,
  ) {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const reducedMotion = useReducedMotion();

    useEffect(() => {
      if (disabled || reducedMotion || typeof window === 'undefined') return;
      if (!enableOnTouch && window.matchMedia?.('(pointer: coarse)').matches) return;

      const canvas = canvasRef.current;
      const host = hostRef.current;
      if (!canvas) return;
      if (scope === 'container' && !host) return;

      let ctx: CanvasRenderingContext2D | null = null;
      try {
        ctx = canvas.getContext('2d');
      } catch {
        ctx = null;
      }
      if (!ctx) return;

      let resolvedColor = '#e83a5c';
      let rafId = 0;
      let cursorX = -9999;
      let cursorY = -9999;
      let active = false;

      const refreshColor = () => {
        resolvedColor = resolveCanvasColor(host ?? document.documentElement, color, '#e83a5c');
      };

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w =
          scope === 'global'
            ? window.innerWidth
            : Math.max(1, host?.getBoundingClientRect().width ?? 1);
        const h =
          scope === 'global'
            ? window.innerHeight
            : Math.max(1, host?.getBoundingClientRect().height ?? 1);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const draw = () => {
        rafId = 0;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = canvas.width / dpr;
        const h = canvas.height / dpr;
        ctx!.clearRect(0, 0, w, h);
        if (!active) return;

        const step = Math.max(4, Math.min(28, pixelSize));
        const r = Math.max(32, Math.min(420, radius));
        const safeOp = Math.max(0.05, Math.min(0.95, opacity));
        const minCol = Math.max(0, Math.floor((cursorX - r) / step));
        const maxCol = Math.min(Math.ceil(w / step), Math.ceil((cursorX + r) / step));
        const minRow = Math.max(0, Math.floor((cursorY - r) / step));
        const maxRow = Math.min(Math.ceil(h / step), Math.ceil((cursorY + r) / step));

        ctx!.fillStyle = resolvedColor;

        for (let row = minRow; row <= maxRow; row++) {
          const cy = row * step + step / 2;
          for (let col = minCol; col <= maxCol; col++) {
            const cxPos = col * step + step / 2;
            const dist = Math.hypot(cxPos - cursorX, cy - cursorY);
            if (dist >= r) continue;
            const intensity = 1 - dist / r;

            if (pattern === 'dither') {
              const threshold = (BAYER_4X4[row & 3]![col & 3]! + 0.5) / 16;
              if (intensity > threshold) {
                ctx!.globalAlpha = safeOp;
                ctx!.fillRect(col * step, row * step, step, step);
              }
            } else if (pattern === 'grid') {
              ctx!.globalAlpha = intensity * safeOp;
              ctx!.fillRect(col * step + 1, row * step + 1, Math.max(1, step - 2), Math.max(1, step - 2));
            } else {
              const steppedAlpha = Math.ceil(intensity * 4) / 4;
              ctx!.globalAlpha = steppedAlpha * safeOp;
              ctx!.fillRect(col * step, row * step, step, step);
            }
          }
        }
        ctx!.globalAlpha = 1;
      };

      refreshColor();
      resize();

      const onMove = (e: PointerEvent) => {
        if (!enableOnTouch && e.pointerType === 'touch') return;
        if (scope === 'global') {
          cursorX = e.clientX;
          cursorY = e.clientY;
        } else if (host) {
          const rect = host.getBoundingClientRect();
          cursorX = e.clientX - rect.left;
          cursorY = e.clientY - rect.top;
        }
        active = true;
        if (!rafId) rafId = requestAnimationFrame(draw);
      };

      const onLeave = () => {
        active = false;
        if (!rafId) rafId = requestAnimationFrame(draw);
      };

      const listenTarget: HTMLElement | Window = scope === 'global' ? window : host!;
      listenTarget.addEventListener('pointermove', onMove as EventListener, { passive: true });
      if (scope === 'container' && host) {
        host.addEventListener('pointerleave', onLeave);
      } else {
        document.addEventListener('pointerleave', onLeave);
      }
      window.addEventListener('resize', resize, { passive: true });

      let ro: ResizeObserver | null = null;
      if (scope === 'container' && host && typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(resize);
        ro.observe(host);
      }

      const mo =
        typeof MutationObserver !== 'undefined'
          ? new MutationObserver(refreshColor)
          : null;
      mo?.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme', 'style'],
      });

      return () => {
        listenTarget.removeEventListener('pointermove', onMove as EventListener);
        if (scope === 'container' && host) {
          host.removeEventListener('pointerleave', onLeave);
        } else {
          document.removeEventListener('pointerleave', onLeave);
        }
        window.removeEventListener('resize', resize);
        ro?.disconnect();
        mo?.disconnect();
        if (rafId) cancelAnimationFrame(rafId);
      };
    }, [color, disabled, enableOnTouch, opacity, pattern, pixelSize, radius, reducedMotion, scope]);

    if (scope === 'global') {
      return (
        <>
          {children}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={cx(
              'ms-cursor-spotlight__canvas',
              'ms-cursor-spotlight__canvas--global',
              className,
            )}
          />
        </>
      );
    }

    return (
      <div
        ref={composeRefs(hostRef, forwardedRef)}
        className={cx('ms-cursor-spotlight', className)}
        {...rest}
      >
        <canvas ref={canvasRef} aria-hidden="true" className="ms-cursor-spotlight__canvas" />
        <div className="ms-cursor-spotlight__content">{children}</div>
      </div>
    );
  },
);
