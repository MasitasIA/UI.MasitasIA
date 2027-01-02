'use client';

import { forwardRef, useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { composeRefs } from '../../lib/compose-refs';
import { cx } from '../../lib/cx';
import { useInView } from '../../lib/use-in-view';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import { resolveCanvasColor } from '../../lib/use-scroll-progress';
import './pixel-waves.css';

export interface PixelWavesProps extends HTMLAttributes<HTMLDivElement> {
  /** Cantidad de capas de ondas parallax (1 a 4). */
  layers?: number;
  /** Tamaño del bloque escalonado en px. */
  pixelSize?: number;
  /** Velocidad de desplazamiento horizontal. */
  speed?: number;
  /** Amplitud vertical de las ondas en px. */
  amplitude?: number;
  /** Paleta de colores por capa (admite tokens `--ms-*`). */
  colors?: readonly string[];
  children?: ReactNode;
}

const DEFAULT_WAVE_COLORS = [
  'var(--ms-color-primary-subtle)',
  'var(--ms-color-secondary-subtle)',
  'var(--ms-color-accent-subtle)',
  'var(--ms-color-bg-subtle)',
];

export const PixelWaves = forwardRef<HTMLDivElement, PixelWavesProps>(function PixelWaves(
  {
    layers = 3,
    pixelSize = 6,
    speed = 0.8,
    amplitude = 18,
    colors = DEFAULT_WAVE_COLORS,
    className,
    children,
    ...rest
  },
  forwardedRef,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inView = useInView(hostRef);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas || typeof window === 'undefined') return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    let rafId = 0;
    let phase = 0;
    let resolvedColors: string[] = [];

    const refreshColors = () => {
      const src = colors.length > 0 ? colors : DEFAULT_WAVE_COLORS;
      resolvedColors = src.map((c) => resolveCanvasColor(host, c, '#ffdce2'));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = host.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const safeLayers = Math.max(1, Math.min(4, Math.round(layers)));
    const safeStep = Math.max(3, Math.min(18, Math.round(pixelSize)));
    const safeAmp = Math.max(4, Math.min(60, amplitude));

    const drawFrame = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx!.clearRect(0, 0, w, h);

      for (let l = 0; l < safeLayers; l++) {
        const col = resolvedColors[l % resolvedColors.length] ?? '#ffdce2';
        ctx!.fillStyle = col;
        const baseY = h * (0.45 + (l / Math.max(1, safeLayers)) * 0.42);
        const freq = 0.012 + l * 0.005;
        const layerSpeed = phase * (0.6 + l * 0.35);

        for (let x = 0; x < w; x += safeStep) {
          const rawY =
            baseY +
            Math.sin(x * freq + layerSpeed) * safeAmp * (1 - l * 0.15) +
            Math.cos(x * freq * 0.5 - layerSpeed * 0.7) * (safeAmp * 0.35);
          const snappedY = Math.round(rawY / safeStep) * safeStep;
          ctx!.fillRect(x, snappedY, safeStep, Math.max(safeStep, h - snappedY));
        }
      }
    };

    refreshColors();
    resize();
    drawFrame();

    const loop = () => {
      if (!inView || reducedMotion) {
        rafId = 0;
        return;
      }
      phase += 0.025 * speed;
      drawFrame();
      rafId = requestAnimationFrame(loop);
    };

    if (inView && !reducedMotion) {
      rafId = requestAnimationFrame(loop);
    }

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        resize();
        drawFrame();
      });
      ro.observe(host);
    }

    const mo =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            refreshColors();
            drawFrame();
          })
        : null;
    mo?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'style'],
    });

    return () => {
      ro?.disconnect();
      mo?.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [amplitude, colors, inView, layers, pixelSize, reducedMotion, speed]);

  return (
    <div
      ref={composeRefs(hostRef, forwardedRef)}
      className={cx('ms-pixel-waves', className)}
      {...rest}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="ms-pixel-waves__canvas" />
      <div className="ms-pixel-waves__content">{children}</div>
    </div>
  );
});
