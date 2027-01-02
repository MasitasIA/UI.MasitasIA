'use client';

import {
  forwardRef,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { composeRefs } from '../../lib/compose-refs';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import './pixel-image-compare.css';

export interface PixelImageCompareProps extends HTMLAttributes<HTMLDivElement> {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt?: string;
  afterAlt?: string;
  beforeLabel?: string;
  afterLabel?: string;
  /** Posición inicial del divisor (0 a 100). */
  defaultPosition?: number;
  aspectRatio?: string;
  pixelated?: boolean;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export const PixelImageCompare = forwardRef<HTMLDivElement, PixelImageCompareProps>(
  function PixelImageCompare(
    {
      beforeSrc,
      afterSrc,
      beforeAlt = 'Imagen antes',
      afterAlt = 'Imagen después',
      beforeLabel = 'ANTES',
      afterLabel = 'DESPUÉS',
      defaultPosition = 50,
      aspectRatio = '16/9',
      pixelated = false,
      corners,
      borderStyle,
      className,
      style,
      ...rest
    },
    forwardedRef,
  ) {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const [position, setPosition] = useState(() => Math.max(0, Math.min(100, defaultPosition)));
    const draggingRef = useRef(false);

    const updateFromClientX = (clientX: number) => {
      const host = hostRef.current;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setPosition(Math.round(Math.max(0, Math.min(100, pct))));
    };

    const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
      draggingRef.current = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      updateFromClientX(e.clientX);
    };

    const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
      if (!draggingRef.current) return;
      updateFromClientX(e.clientX);
    };

    const handlePointerUp = () => {
      draggingRef.current = false;
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      const step = e.shiftKey ? 10 : 5;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setPosition((p) => Math.max(0, p - step));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setPosition((p) => Math.min(100, p + step));
      } else if (e.key === 'Home') {
        e.preventDefault();
        setPosition(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setPosition(100);
      }
    };

    const vars = {
      aspectRatio,
      '--ms-cmp-pos': `${position}%`,
      ...style,
    } as CSSProperties;

    return (
      <div
        ref={composeRefs(hostRef, forwardedRef)}
        className={cx('ms-img-compare', cornerClasses(corners, borderStyle), className)}
        style={vars}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        {...rest}
      >
        <img
          src={afterSrc}
          alt={afterAlt}
          className={cx('ms-img-compare__img', pixelated && 'ms-img-compare__img--pixelated')}
          draggable={false}
        />
        <div className="ms-img-compare__before-wrap">
          <img
            src={beforeSrc}
            alt={beforeAlt}
            className={cx('ms-img-compare__img', pixelated && 'ms-img-compare__img--pixelated')}
            draggable={false}
          />
        </div>

        {beforeLabel && <span className="ms-img-compare__tag ms-img-compare__tag--left">{beforeLabel}</span>}
        {afterLabel && <span className="ms-img-compare__tag ms-img-compare__tag--right">{afterLabel}</span>}

        <div
          role="slider"
          tabIndex={0}
          aria-label="Comparador antes y después"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={position}
          className="ms-img-compare__divider"
          onKeyDown={handleKeyDown}
        >
          <span className="ms-img-compare__handle" aria-hidden="true">
            ◀ ▶
          </span>
        </div>
      </div>
    );
  },
);
