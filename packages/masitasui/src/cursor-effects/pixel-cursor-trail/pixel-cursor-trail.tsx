'use client';

import { forwardRef, useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { composeRefs } from '../../lib/compose-refs';
import { cx } from '../../lib/cx';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import { resolveCanvasColor } from '../../lib/use-scroll-progress';
import './pixel-cursor-trail.css';

export type CursorEffectScope = 'container' | 'global';
export type PixelTrailShape = 'square' | 'plus' | 'diamond' | 'heart';

export interface PixelCursorTrailProps extends HTMLAttributes<HTMLDivElement> {
  /** `'container'` acota la estela al contenedor; `'global'` la proyecta en toda la ventana. */
  scope?: CursorEffectScope;
  /** Tamaño base de cada píxel de la estela en px. */
  pixelSize?: number;
  /** Cantidad máxima de partículas simultáneas en la estela. */
  trailLength?: number;
  /** Paleta de colores CSS (admite hex, rgb o `var(--ms-*)`). */
  colors?: readonly string[];
  /** Forma pixel art de cada partícula. */
  shape?: PixelTrailShape;
  /** Velocidad de desvanecimiento por fotograma (0.01 a 0.15). */
  fadeSpeed?: number;
  /** Dispersión aleatoria inicial de cada partícula. */
  spread?: number;
  /** Gravedad vertical aplicada a cada píxel (puede ser 0 o negativa). */
  gravity?: number;
  /** Permite activar el efecto en dispositivos táctiles (`pointer: coarse`). */
  enableOnTouch?: boolean;
  /** Desactiva el efecto sin desmontar el contenedor. */
  disabled?: boolean;
  children?: ReactNode;
}

interface TrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
}

const DEFAULT_COLORS = [
  'var(--ms-color-primary)',
  'var(--ms-color-secondary)',
  'var(--ms-color-accent)',
];

const HEART_MATRIX = [
  [0, 1, 0, 1, 0],
  [1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1],
  [0, 1, 1, 1, 0],
  [0, 0, 1, 0, 0],
];

function drawParticle(
  ctx: CanvasRenderingContext2D,
  p: TrailParticle,
  shape: PixelTrailShape,
) {
  const s = Math.max(2, Math.round(p.size));
  const x = Math.round(p.x / s) * s;
  const y = Math.round(p.y / s) * s;
  ctx.fillStyle = p.color;
  ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));

  if (shape === 'square') {
    ctx.fillRect(x - Math.floor(s / 2), y - Math.floor(s / 2), s, s);
    return;
  }

  if (shape === 'plus') {
    const unit = Math.max(2, Math.round(s / 3));
    ctx.fillRect(x - unit / 2, y - unit * 1.5, unit, unit * 3);
    ctx.fillRect(x - unit * 1.5, y - unit / 2, unit * 3, unit);
    return;
  }

  if (shape === 'diamond') {
    const unit = Math.max(2, Math.round(s / 3));
    ctx.fillRect(x - unit / 2, y - unit * 1.5, unit, unit);
    ctx.fillRect(x - unit * 1.5, y - unit / 2, unit * 3, unit);
    ctx.fillRect(x - unit / 2, y + unit / 2, unit, unit);
    return;
  }

  // heart (5×5 pixel matrix)
  const unit = Math.max(1, Math.round(s / 3));
  const ox = x - Math.floor((5 * unit) / 2);
  const oy = y - Math.floor((5 * unit) / 2);
  for (let row = 0; row < HEART_MATRIX.length; row++) {
    const line = HEART_MATRIX[row]!;
    for (let col = 0; col < line.length; col++) {
      if (line[col] === 1) {
        ctx.fillRect(ox + col * unit, oy + row * unit, unit, unit);
      }
    }
  }
}

export const PixelCursorTrail = forwardRef<HTMLDivElement, PixelCursorTrailProps>(
  function PixelCursorTrail(
    {
      scope = 'container',
      pixelSize = 6,
      trailLength = 28,
      colors = DEFAULT_COLORS,
      shape = 'square',
      fadeSpeed = 0.04,
      spread = 1.2,
      gravity = 0.06,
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

      const particles: TrailParticle[] = [];
      let rafId = 0;
      let colorIndex = 0;
      let resolvedColors: string[] = [];

      const refreshColors = () => {
        const probeEl = host ?? document.documentElement;
        const source = colors.length > 0 ? colors : DEFAULT_COLORS;
        resolvedColors = source.map((c) => resolveCanvasColor(probeEl, c, '#e83a5c'));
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

      refreshColors();
      resize();

      const safeFade = Math.max(0.008, Math.min(0.2, fadeSpeed));
      const safeMax = Math.max(4, Math.min(120, trailLength));
      const safeSize = Math.max(2, Math.min(28, pixelSize));

      const loop = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        ctx!.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i]!;
          p.x += p.vx;
          p.y += p.vy;
          p.vy += gravity;
          p.alpha -= safeFade;
          if (p.alpha <= 0.02) {
            particles.splice(i, 1);
          } else {
            drawParticle(ctx!, p, shape);
          }
        }
        ctx!.globalAlpha = 1;

        if (particles.length > 0) {
          rafId = requestAnimationFrame(loop);
        } else {
          rafId = 0;
        }
      };

      const spawnAt = (x: number, y: number) => {
        const col = resolvedColors[colorIndex % resolvedColors.length] ?? '#e83a5c';
        colorIndex += 1;
        particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * spread * 2,
          vy: (Math.random() - 0.5) * spread * 2,
          alpha: 1,
          color: col,
          size: safeSize,
        });
        if (particles.length > safeMax) {
          particles.splice(0, particles.length - safeMax);
        }
        if (!rafId) {
          rafId = requestAnimationFrame(loop);
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!enableOnTouch && e.pointerType === 'touch') return;
        if (scope === 'global') {
          spawnAt(e.clientX, e.clientY);
        } else if (host) {
          const rect = host.getBoundingClientRect();
          spawnAt(e.clientX - rect.left, e.clientY - rect.top);
        }
      };

      const target: HTMLElement | Window = scope === 'global' ? window : host!;
      target.addEventListener('pointermove', onPointerMove as EventListener, { passive: true });
      window.addEventListener('resize', resize, { passive: true });

      let ro: ResizeObserver | null = null;
      if (scope === 'container' && host && typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(resize);
        ro.observe(host);
      }

      const mo =
        typeof MutationObserver !== 'undefined'
          ? new MutationObserver(refreshColors)
          : null;
      mo?.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme', 'style'],
      });

      return () => {
        target.removeEventListener('pointermove', onPointerMove as EventListener);
        window.removeEventListener('resize', resize);
        ro?.disconnect();
        mo?.disconnect();
        if (rafId) cancelAnimationFrame(rafId);
      };
    }, [colors, disabled, enableOnTouch, fadeSpeed, gravity, pixelSize, reducedMotion, scope, shape, spread, trailLength]);

    if (scope === 'global') {
      return (
        <>
          {children}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={cx('ms-cursor-trail__canvas', 'ms-cursor-trail__canvas--global', className)}
          />
        </>
      );
    }

    return (
      <div
        ref={composeRefs(hostRef, forwardedRef)}
        className={cx('ms-cursor-trail', className)}
        {...rest}
      >
        <canvas ref={canvasRef} aria-hidden="true" className="ms-cursor-trail__canvas" />
        <div className="ms-cursor-trail__content">{children}</div>
      </div>
    );
  },
);
