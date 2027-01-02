'use client';

import { forwardRef, useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { composeRefs } from '../../lib/compose-refs';
import { cx } from '../../lib/cx';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import { resolveCanvasColor } from '../../lib/use-scroll-progress';
import './pixel-cursor-ripple.css';

export type CursorRippleTrigger = 'click' | 'move' | 'both';

export interface PixelCursorRippleProps extends HTMLAttributes<HTMLDivElement> {
  /** `'container'` acota las ondas al contenedor; `'global'` las proyecta en toda la ventana. */
  scope?: 'container' | 'global';
  /** Cuándo se emiten ondas: al hacer clic, al mover o ambos. */
  trigger?: CursorRippleTrigger;
  /** Radio máximo de expansión en px. */
  maxRadius?: number;
  /** Grosor de bloque pixel art en px. */
  pixelSize?: number;
  /** Color CSS de las ondas (admite `var(--ms-*)`). */
  color?: string;
  /** Velocidad de expansión por fotograma. */
  speed?: number;
  /** Cantidad de anillos concéntricos por pulso (1 a 3). */
  rings?: number;
  enableOnTouch?: boolean;
  disabled?: boolean;
  children?: ReactNode;
}

interface RippleWave {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

function drawSteppedCircle(
  ctx: CanvasRenderingContext2D,
  cxPos: number,
  cyPos: number,
  radius: number,
  step: number,
) {
  const r = Math.max(step, Math.round(radius / step) * step);
  const steps = Math.max(12, Math.round((2 * Math.PI * r) / step));
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const px = Math.round((cxPos + Math.cos(angle) * r) / step) * step;
    const py = Math.round((cyPos + Math.sin(angle) * r) / step) * step;
    ctx.fillRect(px, py, step, step);
  }
}

export const PixelCursorRipple = forwardRef<HTMLDivElement, PixelCursorRippleProps>(
  function PixelCursorRipple(
    {
      scope = 'container',
      trigger = 'both',
      maxRadius = 72,
      pixelSize = 4,
      color = 'var(--ms-color-accent)',
      speed = 2.4,
      rings = 2,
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

      const waves: RippleWave[] = [];
      let rafId = 0;
      let lastMoveSpawn = 0;
      let resolvedColor = '#2dbe8c';

      const refreshColor = () => {
        resolvedColor = resolveCanvasColor(host ?? document.documentElement, color, '#2dbe8c');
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

      refreshColor();
      resize();

      const safeMaxR = Math.max(24, Math.min(240, maxRadius));
      const safeStep = Math.max(2, Math.min(12, pixelSize));
      const safeSpeed = Math.max(0.6, Math.min(8, speed));
      const safeRings = Math.max(1, Math.min(3, Math.round(rings)));

      const loop = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        ctx!.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
        ctx!.fillStyle = resolvedColor;

        for (let i = waves.length - 1; i >= 0; i--) {
          const w = waves[i]!;
          w.radius += safeSpeed;
          w.alpha = Math.max(0, 1 - w.radius / safeMaxR);
          if (w.alpha <= 0.02) {
            waves.splice(i, 1);
            continue;
          }
          ctx!.globalAlpha = w.alpha;
          drawSteppedCircle(ctx!, w.x, w.y, w.radius, safeStep);
        }
        ctx!.globalAlpha = 1;

        if (waves.length > 0) {
          rafId = requestAnimationFrame(loop);
        } else {
          rafId = 0;
        }
      };

      const spawn = (x: number, y: number, count: number) => {
        for (let r = 0; r < count; r++) {
          waves.push({ x, y, radius: Math.max(2, safeStep - r * safeStep * 2), alpha: 1 });
        }
        if (waves.length > 36) waves.splice(0, waves.length - 36);
        if (!rafId) rafId = requestAnimationFrame(loop);
      };

      const getCoords = (e: PointerEvent) => {
        if (scope === 'global') return { x: e.clientX, y: e.clientY };
        const rect = host!.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      };

      const onDown = (e: PointerEvent) => {
        if (trigger !== 'click' && trigger !== 'both') return;
        if (!enableOnTouch && e.pointerType === 'touch') return;
        const { x, y } = getCoords(e);
        spawn(x, y, safeRings);
      };

      const onMove = (e: PointerEvent) => {
        if (trigger !== 'move' && trigger !== 'both') return;
        if (!enableOnTouch && e.pointerType === 'touch') return;
        const now = performance.now();
        if (now - lastMoveSpawn < 110) return;
        lastMoveSpawn = now;
        const { x, y } = getCoords(e);
        spawn(x, y, 1);
      };

      const listenTarget: HTMLElement | Window = scope === 'global' ? window : host!;
      listenTarget.addEventListener('pointerdown', onDown as EventListener, { passive: true });
      listenTarget.addEventListener('pointermove', onMove as EventListener, { passive: true });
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
        listenTarget.removeEventListener('pointerdown', onDown as EventListener);
        listenTarget.removeEventListener('pointermove', onMove as EventListener);
        window.removeEventListener('resize', resize);
        ro?.disconnect();
        mo?.disconnect();
        if (rafId) cancelAnimationFrame(rafId);
      };
    }, [color, disabled, enableOnTouch, maxRadius, pixelSize, reducedMotion, rings, scope, speed, trigger]);

    if (scope === 'global') {
      return (
        <>
          {children}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={cx('ms-cursor-ripple__canvas', 'ms-cursor-ripple__canvas--global', className)}
          />
        </>
      );
    }

    return (
      <div
        ref={composeRefs(hostRef, forwardedRef)}
        className={cx('ms-cursor-ripple', className)}
        {...rest}
      >
        <canvas ref={canvasRef} aria-hidden="true" className="ms-cursor-ripple__canvas" />
        <div className="ms-cursor-ripple__content">{children}</div>
      </div>
    );
  },
);
