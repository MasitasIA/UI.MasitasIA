import { forwardRef, type HTMLAttributes } from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import './pixel-panel.css';

export type PixelPanelTone = 'surface' | 'raised' | 'sunken' | 'primary' | 'secondary' | 'accent';
export type PixelPanelPadding = 'none' | 'sm' | 'md' | 'lg';
export type PixelPanelShadow = 'none' | 'sm' | 'md' | 'lg';

export interface PixelPanelProps extends HTMLAttributes<HTMLDivElement> {
  tone?: PixelPanelTone;
  padding?: PixelPanelPadding;
  shadow?: PixelPanelShadow;
  /** Geometría de esquinas Pixel Art (`sharp`, `pixel`, `pixel-lg`, `pixel-xl`, `pill`, `circle`). */
  corners?: CornerStyle;
  /** Estilo del contorno (`solid`, `bevel`, `double`, `dashed`, `none`). */
  borderStyle?: PixelBorderStyle;
  /** Esquinas escalonadas mediante box-shadow multicapa (sin clip-path, preserva anillos de foco). */
  notched?: boolean;
  /** Dibuja 4 remaches pixelados decorativos en las esquinas. */
  rivets?: boolean;
}

export const PixelPanel = forwardRef<HTMLDivElement, PixelPanelProps>(function PixelPanel(
  {
    tone = 'surface',
    padding = 'md',
    shadow = 'md',
    corners,
    borderStyle,
    notched = false,
    rivets = false,
    className,
    children,
    ...rest
  },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx(
        'ms-panel',
        `ms-panel--${tone}`,
        `ms-panel--pad-${padding}`,
        `ms-panel--shadow-${shadow}`,
        notched && 'ms-panel--notched',
        rivets && 'ms-panel--rivets',
        cornerClasses(corners, borderStyle),
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
});
