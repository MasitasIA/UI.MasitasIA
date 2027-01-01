'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { useControllableState } from '../../lib/use-controllable-state';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import {
  detectSiblingBgColor,
  resolveCanvasColor,
  useScrollProgress,
} from '../../lib/use-scroll-progress';
import './pixel-glitch-transition.css';

export type GlitchTransitionIntensity = 'low' | 'medium' | 'high';
export type PixelGlitchTransitionMode = 'trigger' | 'scroll' | 'divider';

export interface PixelGlitchTransitionProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onTransitionStart' | 'onTransitionEnd'> {
  /** Modo de activación: `'trigger'`, `'scroll'` (sticky) o `'divider'` (separador formal en bandas escalonadas). */
  mode?: PixelGlitchTransitionMode;
  /** Altura en píxeles de la banda separadora en modo `'divider'`. */
  height?: number;
  /** Multiplicador de velocidad/movimiento al hacer scroll (`0.5` sutil, `1.5` ágil por defecto, `3` dinámico). */
  scrollSpeed?: number;
  /** Tamaño base de paso en píxeles para las bandas horizontales en modo `'divider'`. */
  pixelSize?: number;
  /** Grosor en píxeles del borde entre bandas (`0` para sin borde). */
  borderWidth?: number;
  /** Color del borde entre bandas (acepta hex, rgb o `var(--ms-*)`). */
  borderColor?: string;
  /** Color de la sección superior en `'divider'` (auto-detectado si se omite). */
  fromColor?: string;
  /** Color de la sección inferior en `'divider'` (auto-detectado si se omite). */
  toColor?: string;
  /** Escena A (si se omite, se usa `children`). */
  front?: ReactNode;
  /** Escena B mostrada tras el pulso glitch. */
  back?: ReactNode;
  /** Estado controlado en modo `'trigger'` (`false` = `front`, `true` = `back`). */
  active?: boolean;
  /** Estado inicial no controlado. */
  defaultActive?: boolean;
  /** Callback al cambiar `active`. */
  onActiveChange?: (next: boolean) => void;
  /** Progreso controlado (`0` a `1`) en modo `'scroll'` o `'divider'`. */
  progress?: number;
  /** Altura total del recorrido de scroll en modo `'scroll'`. */
  scrollHeight?: number | string;
  /** Altura visible del escenario sticky en modo `'scroll'`. */
  stageHeight?: number | string;
  /** Cantidad de franjas horizontales de interferencia. */
  slices?: number;
  /** Intensidad del desplazamiento horizontal. */
  intensity?: GlitchTransitionIntensity;
  /** Activa un acento sutil de borde primario/secundario en las bandas de cruce. */
  chromatic?: boolean;
  /** Duración total de la transición en milisegundos (modo `'trigger'`). */
  duration?: number;
  /** Callback al comenzar la transición. */
  onTransitionStart?: (toActive: boolean) => void;
  /** Callback al finalizar la transición. */
  onTransitionEnd?: (toActive: boolean) => void;
  /** Geometría pixel art de las esquinas. */
  corners?: CornerStyle;
  /** Acabado visual del borde contenedor. */
  borderStyle?: PixelBorderStyle;
}

const INTENSITY_CONFIG: Record<GlitchTransitionIntensity, { shift: number; density: number }> = {
  low: { shift: 8, density: 0.45 },
  medium: { shift: 16, density: 0.68 },
  high: { shift: 28, density: 0.88 },
};

function drawGlitchFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  slices: number,
  intensity: GlitchTransitionIntensity,
  chromatic: boolean,
  primary: string,
  border: string,
) {
  ctx.clearRect(0, 0, w, h);
  if (t <= 0 || t >= 1) return;

  const peak = 1 - Math.abs(t * 2 - 1);
  const cfg = INTENSITY_CONFIG[intensity];
  const count = Math.max(4, Math.min(24, Math.round(slices)));
  const sliceH = Math.max(4, Math.ceil(h / count));
  const stepSeed = Math.floor(t * 16);

  for (let i = 0; i < count; i++) {
    const hash = Math.sin((i + 1) * 78.233 + stepSeed * 19.19) * 43758.5453;
    const rand = hash - Math.floor(hash);
    if (rand > peak * cfg.density + 0.12) continue;

    const y = i * sliceH;
    const bandH = Math.max(4, Math.round(sliceH * 0.75));
    const offset = Math.round(((rand - 0.5) * 2) * cfg.shift * peak);

    if (chromatic) {
      ctx.globalAlpha = 0.35 * peak;
      ctx.fillStyle = primary;
      ctx.fillRect(Math.max(0, offset - 3), y, w, Math.max(2, Math.floor(bandH / 2)));
    }

    ctx.fillStyle = rand > 0.65 ? primary : border;
    ctx.globalAlpha = Math.min(0.9, 0.35 + peak * 0.55);
    const barW = Math.round(w * (0.4 + rand * 0.6));
    const barX = Math.round(((1 - rand) * (w - barW)) + offset);
    ctx.fillRect(barX, y, barW, bandH);
  }
  ctx.globalAlpha = 1;
}

/**
 * Separador formal en bandas horizontales escalonadas entre `fromColor` y `toColor`
 * sin ruido visual ni manchas: bandas limpias alineadas a `pixelSize` que se desplazan con el scroll.
 */
function drawGlitchDivider(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number,
  scrollSpeed: number,
  pixelSize: number,
  slices: number,
  borderWidth: number,
  borderColor: string,
  fromColor: string,
  toColor: string,
  accentColor: string,
  chromatic: boolean,
) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = toColor;
  ctx.fillRect(0, 0, w, h);

  const speed = Math.max(0.25, scrollSpeed);
  const bandH = Math.max(4, Math.min(Math.round(pixelSize), Math.max(4, Math.floor(h / Math.max(3, slices)))));
  const rows = Math.ceil(h / bandH);
  const travel = Math.min(0.75, 0.36 * speed);
  const frontier = rows * (0.5 + travel * 0.5 - progress * travel);

  for (let r = 0; r < rows; r++) {
    const y = r * bandH;
    const hash = Math.sin((r + 1) * 91.7) * 43758.5453;
    const rand = hash - Math.floor(hash);

    if (r < Math.floor(frontier)) {
      ctx.fillStyle = fromColor;
      ctx.fillRect(0, y, w, bandH);
      if (r === Math.floor(frontier) - 1 && borderWidth > 0) {
        ctx.fillStyle = borderColor;
        ctx.fillRect(0, y + bandH - borderWidth, w, borderWidth);
      }
      continue;
    }

    if (r <= Math.ceil(frontier) + 1) {
      const segW = Math.round(w * (0.28 + rand * 0.32));
      const shift = Math.round((progress - 0.5) * 96 * speed * (r % 2 === 0 ? 1 : -1));
      const startX = Math.round(((rand * w * 0.65) + shift + w * 4) % w) - Math.round(segW * 0.25);

      ctx.fillStyle = fromColor;
      ctx.fillRect(startX, y, segW, bandH);

      if (chromatic && borderWidth > 0) {
        ctx.fillStyle = accentColor;
        ctx.globalAlpha = 0.45;
        ctx.fillRect(startX, y + bandH - borderWidth, segW, borderWidth);
        ctx.globalAlpha = 1;
      } else if (borderWidth > 0) {
        ctx.fillStyle = borderColor;
        ctx.fillRect(startX, y + bandH - borderWidth, segW, borderWidth);
      }
    }
  }
}

export const PixelGlitchTransition = forwardRef<HTMLDivElement, PixelGlitchTransitionProps>(
  function PixelGlitchTransition(
    {
      mode = 'trigger',
      height = 84,
      scrollSpeed = 1.5,
      pixelSize = 12,
      borderWidth = 2,
      borderColor,
      fromColor,
      toColor,
      front,
      back,
      children,
      active: activeProp,
      defaultActive = false,
      onActiveChange,
      progress: controlledProgress,
      scrollHeight = '200vh',
      stageHeight = '100vh',
      slices = 8,
      intensity = 'medium',
      chromatic = true,
      duration = 360,
      onTransitionStart,
      onTransitionEnd,
      corners,
      borderStyle,
      className,
      style,
      ...rest
    },
    ref,
  ) {
    const [active] = useControllableState<boolean>({
      value: activeProp,
      defaultValue: defaultActive,
      onChange: onActiveChange,
    });

    const reducedMotion = useReducedMotion();
    const hostRef = useRef<HTMLDivElement | null>(null);
    const stageRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const prevActiveRef = useRef<boolean>(active);
    const rafRef = useRef<number | null>(null);
    const timerRef = useRef<number | null>(null);

    const [displayedActive, setDisplayedActive] = useState(active);
    const [transitioning, setTransitioning] = useState(false);
    const [themeTick, setThemeTick] = useState(0);

    const scrollProgress = useScrollProgress(
      hostRef,
      stageRef,
      mode === 'scroll' || mode === 'divider',
      controlledProgress,
      mode === 'divider' ? 'viewport' : 'sticky',
    );

    useEffect(() => {
      if (mode === 'trigger' || typeof MutationObserver === 'undefined') return;
      const mo = new MutationObserver(() => setThemeTick((t) => t + 1));
      mo.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme', 'style'],
      });
      return () => mo.disconnect();
    }, [mode]);

    const assignRef = useCallback(
      (node: HTMLDivElement | null) => {
        hostRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    // Dibujo en modo SCROLL y DIVIDER
    useEffect(() => {
      if (mode !== 'scroll' && mode !== 'divider') return;
      const host = hostRef.current;
      const stage = mode === 'divider' ? host : stageRef.current;
      const canvas = canvasRef.current;
      if (!stage || !canvas) return;

      let ctx: CanvasRenderingContext2D | null;
      try {
        ctx = canvas.getContext('2d');
      } catch {
        ctx = null;
      }
      if (!ctx) return;

      const rect = stage.getBoundingClientRect();
      const w = Math.max(48, Math.round(rect.width) || 320);
      const h = Math.max(32, Math.round(rect.height) || (mode === 'divider' ? height : 240));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      if (mode === 'divider') {
        const autoFrom = !fromColor ? detectSiblingBgColor(host?.previousElementSibling ?? null) : null;
        const autoTo = !toColor ? detectSiblingBgColor(host?.nextElementSibling ?? null) : null;
        const resolvedFrom = resolveCanvasColor(stage, fromColor ?? autoFrom ?? 'var(--ms-color-bg)', '#fffbf5');
        const resolvedTo = resolveCanvasColor(stage, toColor ?? autoTo ?? 'var(--ms-color-bg-subtle)', '#f4ece3');
        const resolvedBorder = resolveCanvasColor(stage, borderColor ?? 'var(--ms-color-border-muted)', '#cbbcb2');
        const resolvedAccent = resolveCanvasColor(stage, 'var(--ms-color-primary)', '#c92a4b');
        drawGlitchDivider(
          ctx,
          w,
          h,
          reducedMotion ? 0.5 : scrollProgress,
          scrollSpeed,
          pixelSize,
          slices,
          Math.max(0, borderWidth),
          resolvedBorder,
          resolvedFrom,
          resolvedTo,
          resolvedAccent,
          chromatic,
        );
        return;
      }

      if (reducedMotion) {
        ctx.clearRect(0, 0, w, h);
        return;
      }

      const primary = resolveCanvasColor(stage, 'var(--ms-color-primary)', '#c92a4b');
      const border = resolveCanvasColor(stage, 'var(--ms-color-border)', '#2f1b14');

      drawGlitchFrame(ctx, w, h, scrollProgress, slices, intensity, chromatic, primary, border);
    }, [
      borderColor,
      borderWidth,
      chromatic,
      fromColor,
      height,
      intensity,
      mode,
      pixelSize,
      reducedMotion,
      scrollProgress,
      scrollSpeed,
      slices,
      themeTick,
      toColor,
    ]);

    // Animación en modo TRIGGER
    useEffect(() => {
      if (mode !== 'trigger') return;
      if (prevActiveRef.current === active) return;
      prevActiveRef.current = active;

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }

      onTransitionStart?.(active);

      if (reducedMotion || duration <= 0) {
        setDisplayedActive(active);
        setTransitioning(false);
        onTransitionEnd?.(active);
        return;
      }

      const host = hostRef.current;
      const canvas = canvasRef.current;
      let ctx: CanvasRenderingContext2D | null;
      try {
        ctx = canvas?.getContext('2d') ?? null;
      } catch {
        ctx = null;
      }

      if (!host || !canvas || !ctx) {
        setTransitioning(true);
        timerRef.current = window.setTimeout(() => {
          setDisplayedActive(active);
          setTransitioning(false);
          onTransitionEnd?.(active);
        }, Math.min(duration, 100));
        return;
      }

      const rect = host.getBoundingClientRect();
      const w = Math.max(48, Math.round(rect.width) || 240);
      const h = Math.max(48, Math.round(rect.height) || 140);
      canvas.width = w;
      canvas.height = h;

      const primary = resolveCanvasColor(host, 'var(--ms-color-primary)', '#c92a4b');
      const border = resolveCanvasColor(host, 'var(--ms-color-border)', '#2f1b14');

      const startTs = performance.now();
      let swapped = false;
      setTransitioning(true);

      const frame = (now: number) => {
        const t = Math.min(1, (now - startTs) / duration);
        if (t >= 0.5 && !swapped) {
          swapped = true;
          setDisplayedActive(active);
        }

        drawGlitchFrame(ctx, w, h, t, slices, intensity, chromatic, primary, border);

        if (t < 1) {
          rafRef.current = requestAnimationFrame(frame);
        } else {
          ctx.clearRect(0, 0, w, h);
          rafRef.current = null;
          setTransitioning(false);
          onTransitionEnd?.(active);
        }
      };

      rafRef.current = requestAnimationFrame(frame);

      return () => {
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
          timerRef.current = null;
        }
      };
    }, [
      active,
      chromatic,
      duration,
      intensity,
      mode,
      onTransitionEnd,
      onTransitionStart,
      reducedMotion,
      slices,
    ]);

    const frontContent = front ?? children;

    if (mode === 'divider') {
      return (
        <div
          ref={assignRef}
          data-mode="divider"
          data-progress={scrollProgress.toFixed(2)}
          aria-hidden="true"
          className={cx('ms-glitch-tr-divider', className)}
          style={{ height: `${height}px`, ...style }}
          {...rest}
        >
          <canvas ref={canvasRef} aria-hidden="true" className="ms-glitch-tr__canvas" />
        </div>
      );
    }

    if (mode === 'scroll') {
      const showFront = scrollProgress < 0.5;
      const trackStyle: CSSProperties = {
        height: typeof scrollHeight === 'number' ? `${scrollHeight}px` : scrollHeight,
        ...style,
      };
      const stageStyle: CSSProperties = {
        height: typeof stageHeight === 'number' ? `${stageHeight}px` : stageHeight,
      };

      return (
        <div
          ref={assignRef}
          data-mode="scroll"
          data-progress={scrollProgress.toFixed(2)}
          className={cx('ms-glitch-tr-scroll', className)}
          style={trackStyle}
          {...rest}
        >
          <div
            ref={stageRef}
            className={cx('ms-glitch-tr-scroll__stage', cornerClasses(corners, borderStyle))}
            style={stageStyle}
          >
            {back !== undefined && (
              <div
                className={cx('ms-glitch-tr-scroll__layer', showFront && 'ms-glitch-tr__layer--hidden')}
                aria-hidden={showFront || undefined}
              >
                {back}
              </div>
            )}
            <div
              className={cx('ms-glitch-tr-scroll__layer', !showFront && 'ms-glitch-tr__layer--hidden')}
              aria-hidden={!showFront || undefined}
            >
              {frontContent}
            </div>
            <canvas ref={canvasRef} aria-hidden="true" className="ms-glitch-tr__canvas" />
          </div>
        </div>
      );
    }

    const showFront = !displayedActive;

    return (
      <div
        ref={assignRef}
        data-mode="trigger"
        data-state={transitioning ? 'transitioning' : displayedActive ? 'active' : 'idle'}
        className={cx(
          'ms-glitch-tr',
          transitioning && 'ms-glitch-tr--active',
          cornerClasses(corners, borderStyle),
          className,
        )}
        style={style}
        {...rest}
      >
        {back !== undefined && (
          <div
            className={cx('ms-glitch-tr__layer', showFront && 'ms-glitch-tr__layer--hidden')}
            aria-hidden={showFront || undefined}
          >
            {back}
          </div>
        )}
        <div
          className={cx('ms-glitch-tr__layer', !showFront && 'ms-glitch-tr__layer--hidden')}
          aria-hidden={!showFront || undefined}
        >
          {frontContent}
        </div>
        <canvas ref={canvasRef} aria-hidden="true" className="ms-glitch-tr__canvas" />
      </div>
    );
  },
);
