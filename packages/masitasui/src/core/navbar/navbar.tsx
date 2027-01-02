'use client';

import { forwardRef, useState, type AnchorHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './navbar.css';

export interface NavbarProps extends HTMLAttributes<HTMLElement> {
  brand: ReactNode;
  actions?: ReactNode;
  sticky?: boolean;
  navLabel?: string;
}

export const Navbar = forwardRef<HTMLElement, NavbarProps>(function Navbar(
  {
    brand,
    actions,
    sticky = false,
    navLabel = 'Navegación principal',
    className,
    children,
    ...rest
  },
  ref,
) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      ref={ref}
      className={cx('ms-navbar', sticky && 'ms-navbar--sticky', className)}
      {...rest}
    >
      <div className="ms-navbar__inner">
        <div className="ms-navbar__brand">{brand}</div>
        {children && (
          <nav aria-label={navLabel} className="ms-navbar__nav">
            {children}
          </nav>
        )}
        <div className="ms-navbar__actions">
          {actions}
          {children && (
            <button
              type="button"
              className="ms-navbar__burger"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
              onClick={() => setMobileOpen((v) => !v)}
            >
              <PixelIcon name={mobileOpen ? 'close' : 'menu'} size={16} />
            </button>
          )}
        </div>
      </div>
      {children && mobileOpen && (
        <nav
          aria-label={`${navLabel} (móvil)`}
          className="ms-navbar__drawer"
          onClick={() => setMobileOpen(false)}
        >
          {children}
        </nav>
      )}
    </header>
  );
});

export interface NavbarLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  active?: boolean;
}

export function NavbarLink({ href, active = false, className, children, ...rest }: NavbarLinkProps) {
  return (
    <a
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cx('ms-navbar__link', active && 'ms-navbar__link--active', className)}
      {...rest}
    >
      {children}
    </a>
  );
}
