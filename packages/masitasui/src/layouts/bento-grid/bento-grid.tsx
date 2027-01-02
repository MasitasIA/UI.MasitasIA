import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import type { CornerStyle, PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { PixelPanel, type PixelPanelTone } from '../../layouts/pixel-panel/pixel-panel';
import './bento-grid.css';

export interface BentoGridProps extends HTMLAttributes<HTMLDivElement> {
  columns?: 2 | 3 | 4;
  /**
   * Colapsa automáticamente las columnas en pantallas/contenedores angostos (por defecto `true`).
   * Pasá `responsive={false}` para ignorar el ajuste automático.
   */
  responsive?: boolean;
}

export const BentoGrid = forwardRef<HTMLDivElement, BentoGridProps>(function BentoGrid(
  { columns = 3, responsive = true, className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      data-ms-fit={responsive ? undefined : 'off'}
      className={cx('ms-bento', `ms-bento--cols-${columns}`, className)}
      {...rest}
    />
  );
});

export interface BentoItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  eyebrow?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  colSpan?: 1 | 2 | 3;
  rowSpan?: 1 | 2;
  tone?: PixelPanelTone;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export const BentoItem = forwardRef<HTMLDivElement, BentoItemProps>(function BentoItem(
  {
    title,
    eyebrow,
    description,
    icon,
    colSpan = 1,
    rowSpan = 1,
    tone = 'surface',
    corners,
    borderStyle,
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const vars = {
    '--ms-bento-col-span': colSpan,
    '--ms-bento-row-span': rowSpan,
    ...style,
  } as CSSProperties;

  return (
    <PixelPanel
      ref={ref}
      tone={tone}
      corners={corners}
      borderStyle={borderStyle}
      rivets
      className={cx('ms-bento__item', className)}
      style={vars}
      {...rest}
    >
      <div className="ms-bento__header">
        {icon && <span className="ms-bento__icon">{icon}</span>}
        <div className="ms-bento__titles">
          {eyebrow && <span className="ms-bento__eyebrow">{eyebrow}</span>}
          <h3 className="ms-bento__title">{title}</h3>
        </div>
      </div>
      {description && <p className="ms-bento__desc">{description}</p>}
      {children && <div className="ms-bento__media">{children}</div>}
    </PixelPanel>
  );
});
