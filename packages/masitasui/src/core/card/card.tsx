import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { PixelPanel, type PixelPanelProps } from '../../layouts/pixel-panel/pixel-panel';
import './card.css';

export interface CardProps extends PixelPanelProps {
  /** Eleva la tarjeta al pasar el cursor (útil para tarjetas enlazadas o seleccionables). */
  interactive?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { interactive = false, padding = 'none', className, children, ...rest },
  ref,
) {
  return (
    <PixelPanel
      ref={ref}
      padding={padding}
      className={cx('ms-card', interactive && 'ms-card--interactive', className)}
      {...rest}
    >
      {children}
    </PixelPanel>
  );
});

export interface CardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(function CardHeader(
  { title, subtitle, action, className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx('ms-card__header', className)} {...rest}>
      {(title || subtitle) ? (
        <div className="ms-card__heading">
          {title && <h3 className="ms-card__title">{title}</h3>}
          {subtitle && <p className="ms-card__subtitle">{subtitle}</p>}
        </div>
      ) : (
        children
      )}
      {action && <div className="ms-card__action">{action}</div>}
    </div>
  );
});

export const CardBody = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function CardBody({ className, ...rest }, ref) {
    return <div ref={ref} className={cx('ms-card__body', className)} {...rest} />;
  },
);

export const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function CardFooter({ className, ...rest }, ref) {
    return <div ref={ref} className={cx('ms-card__footer', className)} {...rest} />;
  },
);
