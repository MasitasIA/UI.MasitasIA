'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type MouseEvent,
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
import './pixel-shatter.css';

export type PixelShatterMode = 'trigger' | 'scroll' | 'divider';
export type PixelShatterBlockSize = 'mixed' | 2 | 4 | 8;
export type PixelShatterPhysics = 'gravity' | 'scatter' | 'explode';

export interface PixelShatterProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onTransitionStart' | 'onTransitionEnd'> {
  /** Modo de activación: `'trigger'` (clic/estado), `'scroll'` (sticky entre escenas) o `'divider'` (separador formal entre secciones). */
  mode?: PixelShatterMode;
  /** Altura en píxeles de la banda separadora en modo `'divider'`. */
  height?: number;
  /** Multiplicador de velocidad/movimiento al hacer scroll (`0.5` sutil, `1.5` ágil por defecto, `3` dinámico). */
  scrollSpeed?: number;
  /** Tamaño exacto en píxeles de cada cubito de la grilla (p. ej. `8`, `12`, `16`, `24`). */
  pixelSize?: number;
  /** Grosor en píxeles del borde alrededor de los cubitos y la línea de corte (`0` para sin borde). */
  borderWidth?: number;
  /** Color del borde de los cubitos (acepta hex, rgb o `var(--ms-*)`). */
  borderColor?: string;
  /** Escena superior (Sección 1). Si se omite en `'trigger'`/`'scroll'`, usa `children`. */
  front?: ReactNode;
  /** Escena inferior (Sección 2) revelada tras la transición. */
  back?: ReactNode;
  /** Estado controlado en modo `'trigger'`: `true` desintegra `front`; `false` la restaura. */
  active?: boolean;
  /** Estado inicial no controlado en modo `'trigger'`. */
  defaultActive?: boolean;
  /** Callback al cambiar `active`. */
  onActiveChange?: (next: boolean) => void;
  /** Progreso manual (`0` a `1`) para controlar la transición en modo `'scroll'` o `'divider'`. */
  progress?: number;
  /** Altura total del recorrido de scroll en modo `'scroll'` (p. ej. `'200vh'` o `700`). */
  scrollHeight?: number | string;
  /** Altura visible del escenario sticky en modo `'scroll'` (p. ej. `'100vh'` o `320`). */
  stageHeight?: number | string;
  /** Color de la sección de salida. Si se omite en `'divider'`, se detecta automáticamente del elemento anterior. */
  fromColor?: string;
  /** Color de la sección de entrada. Si se omite en `'divider'`, se detecta automáticamente del elemento siguiente. */
  toColor?: string;
  /** Colores de acento opcionales para bloques destacados (si se omite, se mantiene estrictamente bicolor entre `fromColor` y `toColor`). */
  accentColors?: readonly string[];
  /** Presets de bloques para modo `'trigger'`: `2`, `4`, `8` o `'mixed'` (si se pasa `pixelSize`, prevalece). */
  blockSize?: PixelShatterBlockSize;
  /** Comportamiento físico en modo `'trigger'`. */
  physics?: PixelShatterPhysics;
  /** Intensidad de gravedad en px/s² (para `gravity` y `explode`). */
  gravity?: number;
  /** Impulso de dispersión radial (0.2 a 3). */
  spread?: number;
  /** @deprecated Conservado por compatibilidad; la estética formal prioriza bloques limpios sin hilos sueltos. */
  cracks?: boolean;
  /** Duración total de la desintegración en modo `'trigger'` (ms). */
  duration?: number;
  /** Paleta opcional de colores para fragmentos en modo `'trigger'`. */
  colors?: readonly string[];
  /** Permite disparar la transición haciendo clic (modo `'trigger'`). */
  triggerOnClick?: boolean;
  /** Se ejecuta al iniciar la transición. */
  onTransitionStart?: (toActive: boolean) => void;
  /** Se ejecuta al finalizar la transición. */
  onTransitionEnd?: (toActive: boolean) => void;
  /** Geometría pixel art de las esquinas. */
  corners?: CornerStyle;
  /** Acabado visual del borde contenedor. */
  borderStyle?: PixelBorderStyle;
}

interface ShatterFragment {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  delay: number;
  color: string;
}

function hash2D(c: number, r: number): number {
  const n = Math.sin(c * 127.1 + r * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function pseudoRand(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function resolvePalette(el: HTMLElement | null, custom?: readonly string[]): string[] {
  if (custom && custom.length > 0) {
    return custom.map((c) => resolveCanvasColor(el, c, '#c92a4b'));
  }
  return [
    resolveCanvasColor(el, 'var(--ms-color-surface)', '#fffbf5'),
    resolveCanvasColor(el, 'var(--ms-color-bg-subtle)', '#f4ece3'),
    resolveCanvasColor(el, 'var(--ms-color-primary)', '#c92a4b'),
  ];
}

function drawGridBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  fill: string,
  borderWidth: number,
  borderColor: string,
) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, size, size);
  if (borderWidth > 0) {
    const bw = Math.min(borderWidth, Math.floor(size / 2));
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = bw;
    const inset = bw / 2;
    ctx.strokeRect(x + inset, y + inset, size - bw, size - bw);
  }
}

/**
 * Dibuja una transición formal sobre una grilla exacta de cubitos (`cell x cell`):
 * sin hilos flotantes ni partículas aleatorias desalineadas. Cada celda pertenece
 * a `fromColor` o `toColor` según un frente escalonado que responde suavemente al scroll,
 * dibujando el borde configurable `borderWidth` en la frontera entre ambas secciones.
 */
function drawFormalGridTransition(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number,
  scrollSpeed: number,
  cell: number,
  borderWidth: number,
  borderColor: string,
  fromColor: string,
  toColor: string,
  accentColors?: readonly string[],
) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = toColor;
  ctx.fillRect(0, 0, w, h);

  const size = Math.max(4, Math.round(cell));
  const cols = Math.ceil(w / size);
  const rows = Math.ceil(h / size);
  const speed = Math.max(0.25, scrollSpeed);

  const isTop: boolean[][] = Array.from({ length: rows }, () => Array<boolean>(cols).fill(false));

  // El frente escalonado y el patrón de bloques responden con mayor dinamismo según scrollSpeed
  const travel = Math.min(0.82, 0.42 * speed);
  const frontierRow = rows * (0.5 + travel * 0.5 - progress * travel);
  const waveShift = Math.floor(progress * 6 * speed);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const colWave = (hash2D(c + waveShift, 1) - 0.5) * (1.2 + 0.35 * speed);
      const cellNoise = (hash2D(c, r + 7 + Math.floor(waveShift / 2)) - 0.5) * 1.35;
      const distFromFrontier = r - (frontierRow + colWave);

      if (distFromFrontier < -0.45) {
        isTop[r]![c] = true;
      } else if (distFromFrontier < 1.25) {
        isTop[r]![c] = distFromFrontier + cellNoise < 0.28;
      } else {
        isTop[r]![c] = false;
      }
    }
  }

  // Pintamos primero el relleno limpio de cada celda superior (o acento opcional en frontera)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!isTop[r]![c]) continue;
      const x = c * size;
      const y = r * size;

      const belowEmpty = r + 1 >= rows || !isTop[r + 1]![c];
      const aboveEmpty = r - 1 < 0 || !isTop[r - 1]![c];
      const leftEmpty = c - 1 < 0 || !isTop[r]![c - 1];
      const rightEmpty = c + 1 >= cols || !isTop[r]![c + 1];
      const isIsolated = aboveEmpty && belowEmpty;

      const useAccent =
        accentColors && accentColors.length > 0 && isIsolated && hash2D(c + 3, r + 5) > 0.55;
      const fill = useAccent
        ? accentColors[(c + r) % accentColors.length]!
        : fromColor;

      ctx.fillStyle = fill;
      ctx.fillRect(x, y, size, size);

      // Borde solo en aristas expuestas (frontera entre secciones o bloques desprendidos)
      if (borderWidth > 0) {
        const bw = Math.min(borderWidth, Math.floor(size / 2));
        ctx.fillStyle = borderColor;
        if (belowEmpty) ctx.fillRect(x, y + size - bw, size, bw);
        if (aboveEmpty && r > 0) ctx.fillRect(x, y, size, bw);
        if (leftEmpty && c > 0) ctx.fillRect(x, y, bw, size);
        if (rightEmpty && c < cols - 1) ctx.fillRect(x + size - bw, y, bw, size);
      }
    }
  }
}

/**
 * Dibuja la banda de transición formal sobre la línea de corte en modo `'scroll'` (sticky entre 2 escenas).
 */
function drawScrollBand(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number,
  cell: number,
  borderWidth: number,
  borderColor: string,
  fromColor: string,
  toColor: string,
  accentColors?: readonly string[],
) {
  ctx.clearRect(0, 0, w, h);
  if (progress <= 0.01 || progress >= 0.99) return;

  const size = Math.max(4, Math.round(cell));
  const cols = Math.ceil(w / size);
  const cutRow = Math.round((h * (1 - progress)) / size);
  const bandRadius = 2;

  for (let dr = -bandRadius; dr <= bandRadius; dr++) {
    const r = cutRow + dr;
    if (r < 0 || r * size >= h) continue;
    for (let c = 0; c < cols; c++) {
      const hVal = hash2D(c, r + Math.floor(progress * 4));
      const threshold = 0.5 - dr * 0.24;
      if (hVal > threshold) continue;

      const x = c * size;
      const y = r * size;
      const useAccent =
        accentColors && accentColors.length > 0 && dr >= 1 && hVal < 0.14;
      const fill = useAccent
        ? accentColors[(c + r) % accentColors.length]!
        : dr <= 0
          ? fromColor
          : toColor;

      drawGridBlock(ctx, x, y, size, fill, borderWidth, borderColor);
    }
  }
}

function buildFragments(
  w: number,
  h: number,
  ox: number,
  oy: number,
  cell: number,
  physics: PixelShatterPhysics,
  spread: number,
  palette: readonly string[],
  rand: () => number,
): ShatterFragment[] {
  const fragments: ShatterFragment[] = [];
  const maxDist = Math.max(1, Math.hypot(w, h));
  const area = Math.max(1, w * h);
  const minSafe = area > 120_000 ? 12 : area > 45_000 ? 8 : 4;
  const step = Math.max(cell, minSafe);

  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const dx = x + step / 2 - ox;
      const dy = y + step / 2 - oy;
      const dist = Math.hypot(dx, dy);
      const normDist = dist / maxDist;
      const angle = Math.atan2(dy, dx) + (rand() - 0.5) * 0.4;
      const speedBase = (80 + rand() * 190) * spread;

      let vx: number;
      let vy: number;
      if (physics === 'gravity') {
        vx = (rand() - 0.5) * 70 * spread + Math.cos(angle) * 20 * spread;
        vy = -24 - rand() * 55 * spread;
      } else if (physics === 'scatter') {
        vx = Math.cos(angle) * speedBase * (1.15 - normDist * 0.45);
        vy = Math.sin(angle) * speedBase * (1.15 - normDist * 0.45);
      } else {
        vx = Math.cos(angle) * speedBase * 1.1;
        vy = Math.sin(angle) * speedBase * 0.85 - 80 * spread;
      }

      fragments.push({
        x,
        y,
        size: step,
        vx,
        vy,
        delay: normDist * 0.2 + rand() * 0.06,
        color: palette[Math.floor(rand() * palette.length)] ?? '#fffbf5',
      });
    }
  }

  return fragments;
}

export const PixelShatter = forwardRef<HTMLDivElement, PixelShatterProps>(function PixelShatter(
  {
    mode = 'trigger',
    height = 76,
    scrollSpeed = 1.5,
    pixelSize,
    borderWidth = 2,
    borderColor,
    front,
    back,
    children,
    active: activeProp,
    defaultActive = false,
    onActiveChange,
    progress: controlledProgress,
    scrollHeight = '200vh',
    stageHeight = '100vh',
    fromColor,
    toColor,
    accentColors,
    blockSize = 'mixed',
    physics = 'gravity',
    gravity = 920,
    spread = 1,
    duration = 640,
    colors,
    triggerOnClick = false,
    onTransitionStart,
    onTransitionEnd,
    corners,
    borderStyle,
    className,
    style,
    onClick,
    ...rest
  },
  ref,
) {
  const [active, setActive] = useControllableState<boolean>({
    value: activeProp,
    defaultValue: defaultActive,
    onChange: onActiveChange,
  });

  const resolvedCell = pixelSize ?? (blockSize === 'mixed' ? 12 : Math.max(4, blockSize));

  const reducedMotion = useReducedMotion();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const impactRef = useRef<{ x: number; y: number } | null>(null);
  const prevActiveRef = useRef<boolean>(active);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const [phase, setPhase] = useState<'idle' | 'shattering' | 'shattered'>(
    active ? 'shattered' : 'idle',
  );
  const [themeTick, setThemeTick] = useState(0);

  const scrollProgress = useScrollProgress(
    hostRef,
    stageRef,
    mode === 'scroll' || mode === 'divider',
    controlledProgress,
    mode === 'divider' ? 'viewport' : 'sticky',
  );

  // Re-dibujar canvas si cambia data-theme o --ms-px en <html>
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

  // Dibujo del canvas en modo SCROLL y modo DIVIDER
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

    // En modo divider detectamos automáticamente los colores de la sección anterior y siguiente si no se pasan
    const autoFrom = mode === 'divider' && !fromColor ? detectSiblingBgColor(host?.previousElementSibling ?? null) : null;
    const autoTo = mode === 'divider' && !toColor ? detectSiblingBgColor(host?.nextElementSibling ?? null) : null;

    const resolvedFrom = resolveCanvasColor(
      stage,
      fromColor ?? autoFrom ?? 'var(--ms-color-bg)',
      '#fffbf5',
    );
    const resolvedTo = resolveCanvasColor(
      stage,
      toColor ?? autoTo ?? 'var(--ms-color-bg-subtle)',
      '#f4ece3',
    );
    const resolvedBorder = resolveCanvasColor(
      stage,
      borderColor ?? 'var(--ms-color-border-muted)',
      '#cbbcb2',
    );
    const resolvedAccents =
      accentColors && accentColors.length > 0
        ? accentColors.map((c) => resolveCanvasColor(stage, c, resolvedFrom))
        : undefined;

    if (mode === 'divider') {
      drawFormalGridTransition(
        ctx,
        w,
        h,
        reducedMotion ? 0.5 : scrollProgress,
        scrollSpeed,
        resolvedCell,
        Math.max(0, borderWidth),
        resolvedBorder,
        resolvedFrom,
        resolvedTo,
        resolvedAccents,
      );
      return;
    }

    if (reducedMotion) {
      ctx.clearRect(0, 0, w, h);
      return;
    }

    drawScrollBand(
      ctx,
      w,
      h,
      scrollProgress,
      resolvedCell,
      Math.max(0, borderWidth),
      resolvedBorder,
      resolvedFrom,
      resolvedTo,
      resolvedAccents,
    );
  }, [
    accentColors,
    borderColor,
    borderWidth,
    fromColor,
    height,
    mode,
    reducedMotion,
    resolvedCell,
    scrollProgress,
    scrollSpeed,
    themeTick,
    toColor,
  ]);

  // Efecto del modo TRIGGER (clic o cambio de estado `active`)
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

    if (!active) {
      const ctx = canvasRef.current?.getContext?.('2d');
      if (ctx && canvasRef.current) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
      setPhase('idle');
      onTransitionEnd?.(false);
      return;
    }

    if (reducedMotion || duration <= 0) {
      setPhase('shattered');
      onTransitionEnd?.(true);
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
      setPhase('shattering');
      timerRef.current = window.setTimeout(() => {
        setPhase('shattered');
        onTransitionEnd?.(true);
      }, Math.min(duration, 120));
      return;
    }

    const rect = host.getBoundingClientRect();
    const w = Math.max(48, Math.round(rect.width) || 240);
    const h = Math.max(48, Math.round(rect.height) || 140);
    canvas.width = w;
    canvas.height = h;

    const ox = impactRef.current ? impactRef.current.x : w / 2;
    const oy = impactRef.current ? impactRef.current.y : h / 2;
    const rand = pseudoRand(Math.round(w * 31 + h * 17 + ox * 7 + oy * 13));
    const palette = resolvePalette(host, colors);
    const resolvedBorder = resolveCanvasColor(
      host,
      borderColor ?? 'var(--ms-color-border)',
      '#2f1b14',
    );
    const fragments = buildFragments(w, h, ox, oy, resolvedCell, physics, spread, palette, rand);

    const startTs = performance.now();
    setPhase('shattering');

    const step = (now: number) => {
      const elapsed = now - startTs;
      const progress = Math.min(1, elapsed / duration);
      const seconds = elapsed / 1000;
      ctx.clearRect(0, 0, w, h);

      for (const f of fragments) {
        const localT = Math.max(0, progress - f.delay) / Math.max(0.05, 1 - f.delay);
        if (localT >= 1) continue;
        const tSec = Math.max(0, seconds - (f.delay * duration) / 1000);
        const grav = physics === 'scatter' ? 0 : gravity;
        const px = Math.round(f.x + f.vx * tSec);
        const py = Math.round(f.y + f.vy * tSec + 0.5 * grav * tSec * tSec);

        if (px + f.size < -16 || px > w + 16 || py > h + 24) continue;

        const alpha = localT > 0.65 ? Math.max(0, 1 - (localT - 0.65) / 0.35) : 1;
        ctx.globalAlpha = Math.round(alpha * 4) / 4;
        drawGridBlock(ctx, px, py, f.size, f.color, Math.max(0, borderWidth), resolvedBorder);
      }
      ctx.globalAlpha = 1;

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, w, h);
        rafRef.current = null;
        setPhase('shattered');
        onTransitionEnd?.(true);
      }
    };

    rafRef.current = requestAnimationFrame(step);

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
    borderColor,
    borderWidth,
    colors,
    duration,
    gravity,
    mode,
    onTransitionEnd,
    onTransitionStart,
    physics,
    reducedMotion,
    resolvedCell,
    spread,
  ]);

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    onClick?.(e);
    if (mode !== 'trigger' || !triggerOnClick) return;
    const rect = hostRef.current?.getBoundingClientRect();
    if (rect) {
      impactRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    setActive(!active);
  };

  const frontContent = front ?? children;

  if (mode === 'divider') {
    return (
      <div
        ref={assignRef}
        data-mode="divider"
        data-progress={scrollProgress.toFixed(2)}
        aria-hidden="true"
        className={cx('ms-shatter-divider', className)}
        style={{ height: `${height}px`, ...style }}
        {...rest}
      >
        <canvas ref={canvasRef} aria-hidden="true" className="ms-shatter__canvas" />
      </div>
    );
  }

  if (mode === 'scroll') {
    const trackStyle: CSSProperties = {
      height: typeof scrollHeight === 'number' ? `${scrollHeight}px` : scrollHeight,
      ...style,
    };
    const stageStyle: CSSProperties = {
      height: typeof stageHeight === 'number' ? `${stageHeight}px` : stageHeight,
    };
    const clipBottomPct = `${(scrollProgress * 100).toFixed(2)}%`;

    return (
      <div
        ref={assignRef}
        data-mode="scroll"
        data-progress={scrollProgress.toFixed(2)}
        className={cx('ms-shatter-scroll', className)}
        style={trackStyle}
        {...rest}
      >
        <div
          ref={stageRef}
          className={cx('ms-shatter-scroll__stage', cornerClasses(corners, borderStyle))}
          style={stageStyle}
        >
          {back !== undefined && (
            <div className="ms-shatter-scroll__back" aria-hidden={scrollProgress < 0.05 || undefined}>
              {back}
            </div>
          )}
          <div
            className="ms-shatter-scroll__front"
            style={{ clipPath: `inset(0 0 ${clipBottomPct} 0)` }}
            aria-hidden={scrollProgress > 0.95 || undefined}
          >
            {frontContent}
          </div>
          <canvas ref={canvasRef} aria-hidden="true" className="ms-shatter__canvas" />
        </div>
      </div>
    );
  }

  const showFront = phase === 'idle';

  return (
    <div
      ref={assignRef}
      data-mode="trigger"
      data-state={phase}
      onClick={handleClick}
      className={cx(
        'ms-shatter',
        triggerOnClick && 'ms-shatter--clickable',
        cornerClasses(corners, borderStyle),
        className,
      )}
      style={style}
      {...rest}
    >
      {back !== undefined && (
        <div className="ms-shatter__back" aria-hidden={showFront || undefined}>
          {back}
        </div>
      )}
      <div
        className={cx(
          'ms-shatter__front',
          !showFront && 'ms-shatter__front--hidden',
          back !== undefined && 'ms-shatter__front--overlay',
        )}
        aria-hidden={!showFront || undefined}
      >
        {frontContent}
      </div>
      <canvas ref={canvasRef} aria-hidden="true" className="ms-shatter__canvas" />
    </div>
  );
});
