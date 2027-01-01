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
import './pixel-wipe.css';

export type PixelWipeDirection = 'left' | 'right' | 'up' | 'down' | 'diagonal' | 'iris';
export type PixelWipeMode = 'trigger' | 'scroll' | 'divider';

export interface PixelWipeProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onTransitionStart' | 'onTransitionEnd'> {
  /** Modo de activación: `'trigger'`, `'scroll'` (sticky) o `'divider'` (separador escalonado formal entre secciones). */
  mode?: PixelWipeMode;
  /** Altura en píxeles de la banda separadora en modo `'divider'`. */
  height?: number;
  /** Multiplicador de velocidad/movimiento al hacer scroll (`0.5` sutil, `1.5` ágil por defecto, `3` dinámico). */
  scrollSpeed?: number;
  /** Grosor en píxeles del borde en la arista expuesta (`0` para sin borde). */
  borderWidth?: number;
  /** Color del borde en modo `'divider'` (acepta hex, rgb o `var(--ms-*)`). */
  borderColor?: string;
  /** Color de la sección superior en `'divider'` (auto-detectado si se omite). */
  fromColor?: string;
  /** Color de la sección inferior en `'divider'` (auto-detectado si se omite). */
  toColor?: string;
  /** Escena A (si se omite, se usa `children`). */
  front?: ReactNode;
  /** Escena B mostrada al completarse el barrido. */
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
  /** Dirección o patrón geométrico del barrido escalonado. */
  direction?: PixelWipeDirection;
  /** Tamaño exacto en píxeles de cada cubito de la grilla. */
  pixelSize?: number;
  /** Duración total en milisegundos (modo `'trigger'`). */
  duration?: number;
  /** Color de la cortina pixelada en `'trigger'`/`'scroll'` (por defecto `--ms-color-border`). */
  color?: string;
  /** Callback al comenzar la transición. */
  onTransitionStart?: (toActive: boolean) => void;
  /** Callback al finalizar la transición. */
  onTransitionEnd?: (toActive: boolean) => void;
  /** Geometría pixel art de las esquinas. */
  corners?: CornerStyle;
  /** Acabado visual del borde contenedor. */
  borderStyle?: PixelBorderStyle;
}

function drawWipeFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number,
  direction: PixelWipeDirection,
  pixelSize: number,
  fill: string,
) {
  ctx.clearRect(0, 0, w, h);
  if (progress <= 0 || progress >= 1) return;

  const cell = Math.max(4, Math.round(pixelSize));
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const closing = progress <= 0.5;
  const phase = closing ? progress * 2 : (1 - progress) * 2;
  ctx.fillStyle = fill;

  if (direction === 'iris') {
    const cx = cols / 2;
    const cy = rows / 2;
    const maxR = Math.hypot(cx, cy) + 0.5;
    const holeR = (1 - phase) * maxR;
    const holeR2 = holeR * holeR;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const dx = c + 0.5 - cx;
        const dy = r + 0.5 - cy;
        if (dx * dx + dy * dy >= holeR2) {
          ctx.fillRect(c * cell, r * cell, cell, cell);
        }
      }
    }
    return;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let norm: number;
      if (direction === 'right') {
        norm = c / Math.max(1, cols - 1);
      } else if (direction === 'left') {
        norm = (cols - 1 - c) / Math.max(1, cols - 1);
      } else if (direction === 'down') {
        norm = r / Math.max(1, rows - 1);
      } else if (direction === 'up') {
        norm = (rows - 1 - r) / Math.max(1, rows - 1);
      } else {
        norm = (c + r) / Math.max(1, cols + rows - 2);
      }

      const filled = closing ? norm <= phase : norm >= 1 - phase;
      if (filled) {
        ctx.fillRect(c * cell, r * cell, cell, cell);
      }
    }
  }
}

/**
 * Separador formal PixelWipe entre `fromColor` (arriba) y `toColor` (abajo):
 * frontera escalonada limpia según `direction` (`diagonal`, `left`, `right`, `iris`, `down`, `up`)
 * alineada a cubitos `pixelSize`, con borde configurable `borderWidth` solo en la frontera.
 */
function drawWipeDivider(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number,
  scrollSpeed: number,
  direction: PixelWipeDirection,
  pixelSize: number,
  borderWidth: number,
  borderColor: string,
  fromColor: string,
  toColor: string,
) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = toColor;
  ctx.fillRect(0, 0, w, h);

  const size = Math.max(4, Math.round(pixelSize));
  const cols = Math.ceil(w / size);
  const rows = Math.ceil(h / size);
  const speed = Math.max(0.25, scrollSpeed);
  const delta = (progress - 0.5) * 0.45 * speed;
  const isTop: boolean[][] = Array.from({ length: rows }, () => Array<boolean>(cols).fill(false));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const colNorm = c / Math.max(1, cols - 1);
      const rowNorm = (r + 0.5) / Math.max(1, rows);
      let cut = 0.5 - delta;

      if (direction === 'diagonal' || direction === 'right') {
        cut = 0.72 - colNorm * 0.5 - delta;
      } else if (direction === 'left') {
        cut = 0.22 + colNorm * 0.5 - delta;
      } else if (direction === 'iris') {
        const distCenter = Math.abs(colNorm - 0.5) * 2;
        cut = 0.72 - (1 - distCenter) * 0.45 - delta;
      } else if (direction === 'up') {
        cut = 0.5 + delta;
      }

      isTop[r]![c] = rowNorm < cut;
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!isTop[r]![c]) continue;
      const x = c * size;
      const y = r * size;
      ctx.fillStyle = fromColor;
      ctx.fillRect(x, y, size, size);

      if (borderWidth > 0) {
        const bw = Math.min(borderWidth, Math.floor(size / 2));
        ctx.fillStyle = borderColor;
        const belowEmpty = r + 1 >= rows || !isTop[r + 1]![c];
        const leftEmpty = c - 1 < 0 || !isTop[r]![c - 1];
        const rightEmpty = c + 1 >= cols || !isTop[r]![c + 1];
        if (belowEmpty) ctx.fillRect(x, y + size - bw, size, bw);
        if (leftEmpty && c > 0) ctx.fillRect(x, y, bw, size);
        if (rightEmpty && c < cols - 1) ctx.fillRect(x + size - bw, y, bw, size);
      }
    }
  }
}

export const PixelWipe = forwardRef<HTMLDivElement, PixelWipeProps>(function PixelWipe(
  {
    mode = 'trigger',
    height = 84,
    scrollSpeed = 1.5,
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
    direction = 'diagonal',
    pixelSize = 14,
    duration = 480,
    color,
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
      drawWipeDivider(
        ctx,
        w,
        h,
        reducedMotion ? 0.5 : scrollProgress,
        scrollSpeed,
        direction,
        pixelSize,
        Math.max(0, borderWidth),
        resolvedBorder,
        resolvedFrom,
        resolvedTo,
      );
      return;
    }

    if (reducedMotion) {
      ctx.clearRect(0, 0, w, h);
      return;
    }

    const fill = resolveCanvasColor(stage, color ?? 'var(--ms-color-border)', '#2f1b14');
    drawWipeFrame(ctx, w, h, scrollProgress, direction, pixelSize, fill);
  }, [
    borderColor,
    borderWidth,
    color,
    direction,
    fromColor,
    height,
    mode,
    pixelSize,
    reducedMotion,
    scrollProgress,
    scrollSpeed,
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

    const fill = resolveCanvasColor(host, color ?? 'var(--ms-color-border)', '#2f1b14');

    const startTs = performance.now();
    let swapped = false;
    setTransitioning(true);

    const frame = (now: number) => {
      const t = Math.min(1, (now - startTs) / duration);
      if (t >= 0.5 && !swapped) {
        swapped = true;
        setDisplayedActive(active);
      }

      drawWipeFrame(ctx, w, h, t, direction, pixelSize, fill);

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
  }, [active, color, direction, duration, mode, onTransitionEnd, onTransitionStart, pixelSize, reducedMotion]);

  const frontContent = front ?? children;

  if (mode === 'divider') {
    return (
      <div
        ref={assignRef}
        data-mode="divider"
        data-progress={scrollProgress.toFixed(2)}
        aria-hidden="true"
        className={cx('ms-wipe-divider', className)}
        style={{ height: `${height}px`, ...style }}
        {...rest}
      >
        <canvas ref={canvasRef} aria-hidden="true" className="ms-wipe__canvas" />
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
        className={cx('ms-wipe-scroll', className)}
        style={trackStyle}
        {...rest}
      >
        <div
          ref={stageRef}
          className={cx('ms-wipe-scroll__stage', cornerClasses(corners, borderStyle))}
          style={stageStyle}
        >
          {back !== undefined && (
            <div
              className={cx('ms-wipe-scroll__layer', showFront && 'ms-wipe__layer--hidden')}
              aria-hidden={showFront || undefined}
            >
              {back}
            </div>
          )}
          <div
            className={cx('ms-wipe-scroll__layer', !showFront && 'ms-wipe__layer--hidden')}
            aria-hidden={!showFront || undefined}
          >
            {frontContent}
          </div>
          <canvas ref={canvasRef} aria-hidden="true" className="ms-wipe__canvas" />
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
      className={cx('ms-wipe', cornerClasses(corners, borderStyle), className)}
      style={style}
      {...rest}
    >
      {back !== undefined && (
        <div
          className={cx('ms-wipe__layer', showFront && 'ms-wipe__layer--hidden')}
          aria-hidden={showFront || undefined}
        >
          {back}
        </div>
      )}
      <div
        className={cx('ms-wipe__layer', !showFront && 'ms-wipe__layer--hidden')}
        aria-hidden={!showFront || undefined}
      >
        {frontContent}
      </div>
      <canvas ref={canvasRef} aria-hidden="true" className="ms-wipe__canvas" />
    </div>
  );
});
