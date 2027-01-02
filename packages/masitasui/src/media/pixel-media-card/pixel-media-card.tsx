'use client';

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import './pixel-media-card.css';

export interface PixelMediaCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Slot visual (imagen, video o gráfico). */
  media: ReactNode;
  /** Disposición vertical u horizontal (colapsa automáticamente a vertical en móvil). */
  orientation?: 'vertical' | 'horizontal';
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Etiquetas o badges superiores/inferiores. */
  tags?: ReactNode;
  /** Metadatos (autor, fecha, duración, precio). */
  meta?: ReactNode;
  /** Botones o enlaces de acción. */
  actions?: ReactNode;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export const PixelMediaCard = forwardRef<HTMLElement, PixelMediaCardProps>(function PixelMediaCard(
  {
    media,
    orientation = 'vertical',
    eyebrow,
    title,
    description,
    tags,
    meta,
    actions,
    corners,
    borderStyle,
    className,
    children,
    ...rest
  },
  ref,
) {
  return (
    <article
      ref={ref}
      className={cx(
        'ms-mcard',
        `ms-mcard--${orientation}`,
        cornerClasses(corners, borderStyle),
        className,
      )}
      {...rest}
    >
      <div className="ms-mcard__media">{media}</div>
      <div className="ms-mcard__body">
        {eyebrow && <div className="ms-mcard__eyebrow">{eyebrow}</div>}
        <h3 className="ms-mcard__title">{title}</h3>
        {description && <p className="ms-mcard__desc">{description}</p>}
        {children}
        {tags && <div className="ms-mcard__tags">{tags}</div>}
        {(meta || actions) && (
          <div className="ms-mcard__footer">
            {meta && <div className="ms-mcard__meta">{meta}</div>}
            {actions && <div className="ms-mcard__actions">{actions}</div>}
          </div>
        )}
      </div>
    </article>
  );
});
