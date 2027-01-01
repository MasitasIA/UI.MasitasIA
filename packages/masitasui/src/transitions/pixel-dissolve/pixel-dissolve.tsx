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
import './pixel-dissolve.css';

export type BayerMatrixSize = '4x4' | '8x8';
export type PixelDissolveMode = 'trigger' | 'scroll' | 'divider';

export interface PixelDissolveProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onTransitionStart' | 'onTransitionEnd'> {
  /** Modo de activación: `'trigger'`, `'scroll'` (sticky entre escenas) o `'divider'` (separador formal entre secciones). */
  mode?: PixelDissolveMode;
  /** Altura en píxeles de la banda separadora en modo `'divider'`. */
  height?: number;
  /** Multiplicador de velocidad/movimiento al hacer scroll (`0.5` sutil, `1.5` ágil por defecto, `3` dinámico). */
  scrollSpeed?: number;
  /** Grosor en píxeles del borde en la frontera de los cubitos (`0` para sin borde). */
  borderWidth?: number;
  /** Color del borde de los cubitos (acepta hex, rgb o `var(--ms-*)`). */
  borderColor?: string;
  /** Color de la sección superior en `'divider'` (auto-detectado del hermano anterior si se omite). */
  fromColor?: string;
  /** Color de la sección inferior en `'divider'` (auto-detectado del hermano siguiente si se omite). */
  toColor?: string;
  /** Escena inicial (A). Si se omite, se usa `children`. */
  front?: ReactNode;
  /** Escena destino (B) revelada al cruzar el tramado Bayer. */
  back?: ReactNode;
  /** Estado controlado en modo `'trigger'` (`false` = `front`, `true` = `back`). */
  active?: boolean;
  /** Estado inicial en modo no controlado. */
  defaultActive?: boolean;
  /** Callback al cambiar `active`. */
  onActiveChange?: (next: boolean) => void;
  /** Progreso controlado (`0` a `1`) en modo `'scroll'` o `'divider'`. */
  progress?: number;
  /** Altura total del recorrido de scroll en modo `'scroll'`. */
  scrollHeight?: number | string;
  /** Altura visible del escenario sticky en modo `'scroll'`. */
  stageHeight?: number | string;
  /** Tamaño de la matriz ordenada de Bayer (`4x4` clásico 16 niveles u `8x8` 64 niveles). */
  matrix?: BayerMatrixSize;
  /** Tamaño en píxeles de cada cubito del tramado. */
  pixelSize?: number;
  /** Cantidad de pasos discretos de disolución. */
  steps?: number;
  /** Duración total de la transición en milisegundos (modo `'trigger'`). */
  duration?: number;
  /** Color del velo de tramado en `'trigger'`/`'scroll'` (por defecto `--ms-color-border`). */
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

const BAYER_4X4: readonly (readonly number[])[] = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const BAYER_8X8: readonly (readonly number[])[] = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

function drawBayerOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  coverage: number,
  matrix: BayerMatrixSize,
  pixelSize: number,
  fill: string,
) {
  ctx.clearRect(0, 0, w, h);
  if (coverage <= 0) return;

  const grid = matrix === '8x8' ? BAYER_8X8 : BAYER_4X4;
  const dim = grid.length;
  const maxVal = dim * dim;
  const threshold = Math.round(coverage * maxVal);
  const cell = Math.max(4, Math.round(pixelSize));

  ctx.fillStyle = fill;
  if (threshold >= maxVal) {
    ctx.fillRect(0, 0, w, h);
    return;
  }

  for (let y = 0, row = 0; y < h; y += cell, row++) {
    const gridRow = grid[row % dim]!;
    for (let x = 0, col = 0; x < w; x += cell, col++) {
      if ((gridRow[col % dim] ?? 0) < threshold) {
        ctx.fillRect(x, y, cell, cell);
      }
    }
  }
}

/**
 * Separador formal Bayer 4x4 / 8x8 entre `fromColor` (arriba) y `toColor` (abajo)
 * sobre grilla exacta de cubitos `pixelSize`, con borde limpio solo en aristas expuestas.
 */
function drawBayerDivider(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number,
  scrollSpeed: number,
  matrix: BayerMatrixSize,
  pixelSize: number,
  borderWidth: number,
  borderColor: string,
  fromColor: string,
  toColor: string,
) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = toColor;
  ctx.fillRect(0, 0, w, h);

  const grid = matrix === '8x8' ? BAYER_8X8 : BAYER_4X4;
  const dim = grid.length;
  const maxVal = dim * dim;
  const size = Math.max(4, Math.round(pixelSize));
  const cols = Math.ceil(w / size);
  const rows = Math.ceil(h / size);
  const speed = Math.max(0.25, scrollSpeed);

  const isTop: boolean[][] = Array.from({ length: rows }, () => Array<boolean>(cols).fill(false));
  const shift = (0.5 - progress) * 0.55 * speed;

  for (let r = 0; r < rows; r++) {
    const rowRatio = (r + 0.5) / Math.max(1, rows) - shift;
    const gridRow = grid[r % dim]!;
    for (let c = 0; c < cols; c++) {
      const bayerNorm = ((gridRow[c % dim] ?? 0) + 0.5) / maxVal;
      isTop[r]![c] = rowRatio < bayerNorm;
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
        const aboveEmpty = r - 1 < 0 || !isTop[r - 1]![c];
        const leftEmpty = c - 1 < 0 || !isTop[r]![c - 1];
        const rightEmpty = c + 1 >= cols || !isTop[r]![c + 1];
        if (belowEmpty) ctx.fillRect(x, y + size - bw, size, bw);
        if (aboveEmpty && r > 0) ctx.fillRect(x, y, size, bw);
        if (leftEmpty && c > 0) ctx.fillRect(x, y, bw, size);
        if (rightEmpty && c < cols - 1) ctx.fillRect(x + size - bw, y, bw, size);
      }
    }
  }
}

export const PixelDissolve = forwardRef<HTMLDivElement, PixelDissolveProps>(function PixelDissolve(
  {
    mode = 'trigger',
    height = 84,
    scrollSpeed = 1.5,
    borderWidth = 1,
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
    matrix = '4x4',
    pixelSize = 12,
    steps = 10,
    duration = 460,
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
      drawBayerDivider(
        ctx,
        w,
        h,
        reducedMotion ? 0.5 : scrollProgress,
        scrollSpeed,
        matrix,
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
    const quantizedSteps = Math.max(2, Math.round(steps));
    const rawCoverage = scrollProgress <= 0.5 ? scrollProgress * 2 : (1 - scrollProgress) * 2;
    const coverage = Math.round(rawCoverage * quantizedSteps) / quantizedSteps;
    drawBayerOverlay(ctx, w, h, coverage, matrix, pixelSize, fill);
  }, [
    borderColor,
    borderWidth,
    color,
    fromColor,
    height,
    matrix,
    mode,
    pixelSize,
    reducedMotion,
    scrollProgress,
    scrollSpeed,
    steps,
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
    const quantizedSteps = Math.max(2, Math.round(steps));
    setTransitioning(true);

    const frame = (now: number) => {
      const t = Math.min(1, (now - startTs) / duration);
      if (t >= 0.5 && !swapped) {
        swapped = true;
        setDisplayedActive(active);
      }

      const rawCoverage = t <= 0.5 ? t * 2 : (1 - t) * 2;
      const coverage = Math.round(rawCoverage * quantizedSteps) / quantizedSteps;
      drawBayerOverlay(ctx, w, h, coverage, matrix, pixelSize, fill);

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
  }, [active, color, duration, matrix, mode, onTransitionEnd, onTransitionStart, pixelSize, reducedMotion, steps]);

  const frontContent = front ?? children;

  if (mode === 'divider') {
    return (
      <div
        ref={assignRef}
        data-mode="divider"
        data-progress={scrollProgress.toFixed(2)}
        aria-hidden="true"
        className={cx('ms-dissolve-divider', className)}
        style={{ height: `${height}px`, ...style }}
        {...rest}
      >
        <canvas ref={canvasRef} aria-hidden="true" className="ms-dissolve__canvas" />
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
        className={cx('ms-dissolve-scroll', className)}
        style={trackStyle}
        {...rest}
      >
        <div
          ref={stageRef}
          className={cx('ms-dissolve-scroll__stage', cornerClasses(corners, borderStyle))}
          style={stageStyle}
        >
          {back !== undefined && (
            <div
              className={cx('ms-dissolve-scroll__layer', showFront && 'ms-dissolve__layer--hidden')}
              aria-hidden={showFront || undefined}
            >
              {back}
            </div>
          )}
          <div
            className={cx('ms-dissolve-scroll__layer', !showFront && 'ms-dissolve__layer--hidden')}
            aria-hidden={!showFront || undefined}
          >
            {frontContent}
          </div>
          <canvas ref={canvasRef} aria-hidden="true" className="ms-dissolve__canvas" />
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
      className={cx('ms-dissolve', cornerClasses(corners, borderStyle), className)}
      style={style}
      {...rest}
    >
      {back !== undefined && (
        <div
          className={cx('ms-dissolve__layer', showFront && 'ms-dissolve__layer--hidden')}
          aria-hidden={showFront || undefined}
        >
          {back}
        </div>
      )}
      <div
        className={cx('ms-dissolve__layer', !showFront && 'ms-dissolve__layer--hidden')}
        aria-hidden={!showFront || undefined}
      >
        {frontContent}
      </div>
      <canvas ref={canvasRef} aria-hidden="true" className="ms-dissolve__canvas" />
    </div>
  );
});
