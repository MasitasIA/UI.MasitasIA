'use client';

import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import {
  cornerClasses,
  type CornerStyle,
  type PixelBorderStyle,
} from '../../lib/corners';
import { cx } from '../../lib/cx';
import './pixel-frame.css';

export interface PixelFrameProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  /** Geometría de esquinas Pixel Art (`sharp`, `pixel`, `pixel-lg`, `pixel-xl`, `pill`, `circle`). */
  corners?: CornerStyle;
  /** Estilo de contorno (`solid`, `bevel`, `double`, `dashed`, `none`). */
  borderStyle?: PixelBorderStyle;
  /** Aplica sombra dura pixel art exterior mediante `filter: drop-shadow` (funciona incluso en círculos y píldoras). */
  shadow?: boolean;
  /** Relleno interno predefinido. */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Tono de superficie del marco. */
  tone?: 'surface' | 'subtle' | 'primary' | 'secondary' | 'accent';
  /** Color personalizado del contorno (`--ms-corner-border`). */
  borderColor?: string;
  /** Tamaño cuadrado opcional en px o valor CSS (útil para `corners="circle"`). */
  size?: number | string;
}

export function PixelFrame({
  children,
  corners = 'pixel',
  borderStyle = 'solid',
  shadow = true,
  padding = 'md',
  tone = 'surface',
  borderColor,
  size,
  className,
  style,
  ...rest
}: PixelFrameProps) {
  const dimension = typeof size === 'number' ? `${size}px` : size;
  const innerStyle: CSSProperties = {
    ...(borderColor ? ({ ['--ms-corner-border' as string]: borderColor } as CSSProperties) : {}),
    ...(dimension ? { width: dimension, height: dimension } : {}),
  };

  return (
    <div
      className={cx(
        'ms-frame-wrap',
        shadow && borderStyle !== 'none' && 'ms-frame-wrap--shadow',
        corners === 'circle' && 'ms-frame-wrap--circle',
        className,
      )}
      style={style}
      {...rest}
    >
      <div
        className={cx(
          'ms-frame',
          `ms-frame--pad-${padding}`,
          `ms-frame--tone-${tone}`,
          cornerClasses(corners, borderStyle),
        )}
        style={innerStyle}
      >
        {children}
      </div>
    </div>
  );
}
