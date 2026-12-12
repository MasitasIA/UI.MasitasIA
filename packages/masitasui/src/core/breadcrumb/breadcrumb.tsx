import { Children, type HTMLAttributes, type LiHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './breadcrumb.css';

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  separator?: ReactNode;
  label?: string;
}

export function Breadcrumb({
  separator,
  label = 'Ruta de navegación',
  className,
  children,
  ...rest
}: BreadcrumbProps) {
  const arr = Children.toArray(children).filter(Boolean);

  return (
    <nav aria-label={label} className={cx('ms-breadcrumb', className)} {...rest}>
      <ol className="ms-breadcrumb__list">
        {arr.map((child, idx) => (
          <li key={idx} className="ms-breadcrumb__entry">
            {child}
            {idx < arr.length - 1 && (
              <span className="ms-breadcrumb__sep" aria-hidden="true">
                {separator ?? <PixelIcon name="chevron-right" size={12} />}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export interface BreadcrumbItemProps extends LiHTMLAttributes<HTMLSpanElement> {
  href?: string;
  current?: boolean;
}

export function BreadcrumbItem({
  href,
  current = false,
  className,
  children,
  ...rest
}: BreadcrumbItemProps) {
  if (href && !current) {
    return (
      <a href={href} className={cx('ms-breadcrumb__link', className)}>
        {children}
      </a>
    );
  }
  return (
    <span
      aria-current={current ? 'page' : undefined}
      className={cx('ms-breadcrumb__current', className)}
      {...rest}
    >
      {children}
    </span>
  );
}
