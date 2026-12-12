'use client';

import { useEffect, useRef, useState, type SVGProps } from 'react';
import { cx } from '../../lib/cx';
import {
  matrixSize,
  matrixToLayers,
  type PixelMatrix,
} from '../../lib/pixel-matrix';
import { useInView } from '../../lib/use-in-view';
import { useReducedMotion } from '../../lib/use-reduced-motion';

export interface PixelSpriteProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  /** Lista de cuadros (matrices) del sprite. */
  frames: readonly PixelMatrix[];
  /** Mapa carácter → color CSS (p. ej. `{ '#': '#241d17', R: '#e83a5c' }`). */
  colors: Readonly<Record<string, string>>;
  /** Escala de cada pixel lógico en px de pantalla (`4` por defecto). */
  pixelSize?: number;
  fps?: number;
  playing?: boolean;
  label?: string;
}

export function PixelSprite({
  frames,
  colors,
  pixelSize = 4,
  fps = 4,
  playing = true,
  label,
  className,
  ...rest
}: PixelSpriteProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const inView = useInView(svgRef);
  const reduced = useReducedMotion();
  const [frameIdx, setFrameIdx] = useState(0);

  const shouldAnimate = playing && !reduced && inView && frames.length > 1 && fps > 0;

  useEffect(() => {
    if (!shouldAnimate || typeof window === 'undefined') return;
    const interval = window.setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % frames.length);
    }, Math.round(1000 / fps));
    return () => window.clearInterval(interval);
  }, [fps, frames.length, shouldAnimate]);

  const activeFrame = frames[shouldAnimate ? frameIdx % frames.length : 0] ?? [];
  const { width, height } = matrixSize(activeFrame);
  const layers = matrixToLayers(activeFrame, colors);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${Math.max(1, width)} ${Math.max(1, height)}`}
      width={width * pixelSize}
      height={height * pixelSize}
      shapeRendering="crispEdges"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cx('ms-psprite', className)}
      {...rest}
    >
      {layers.map((layer) => (
        <path key={layer.char} d={layer.d} fill={layer.color} />
      ))}
    </svg>
  );
}
