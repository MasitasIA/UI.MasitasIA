'use client';

import {
  forwardRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import './pixel-card.css';

export type PixelCardRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface PixelCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  artwork?: ReactNode;
  footer?: ReactNode;
  rarity?: PixelCardRarity;
  spotlight?: boolean;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export const PixelCard = forwardRef<HTMLDivElement, PixelCardProps>(function PixelCard(
  {
    title,
    subtitle,
    badge,
    artwork,
    footer,
    rarity = 'rare',
    spotlight = true,
    corners,
    borderStyle,
    onPointerMove,
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const [spot, setSpot] = useState({ x: 50, y: 50 });

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (spotlight) {
      const r = e.currentTarget.getBoundingClientRect();
      const x = Math.round(((e.clientX - r.left) / Math.max(1, r.width)) * 100);
      const y = Math.round(((e.clientY - r.top) / Math.max(1, r.height)) * 100);
      setSpot({ x, y });
    }
    onPointerMove?.(e);
  };

  const vars = {
    '--ms-pcard-x': `${spot.x}%`,
    '--ms-pcard-y': `${spot.y}%`,
    ...style,
  } as CSSProperties;

  return (
    <article
      ref={ref}
      onPointerMove={handleMove}
      className={cx(
        'ms-pcard',
        `ms-pcard--${rarity}`,
        spotlight && 'ms-pcard--spotlight',
        cornerClasses(corners, borderStyle),
        className,
      )}
      style={vars}
      {...rest}
    >
      <div className="ms-pcard__sheen" aria-hidden="true" />
      {badge && <div className="ms-pcard__badge">{badge}</div>}
      {artwork && <div className="ms-pcard__art">{artwork}</div>}
      <div className="ms-pcard__body">
        <h3 className="ms-pcard__title">{title}</h3>
        {subtitle && <p className="ms-pcard__subtitle">{subtitle}</p>}
        {children && <div className="ms-pcard__content">{children}</div>}
      </div>
      {footer && <div className="ms-pcard__footer">{footer}</div>}
    </article>
  );
});
