'use client';

import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx';
import './sidebar.css';

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  header?: ReactNode;
  footer?: ReactNode;
  collapsed?: boolean;
  label?: string;
}

export function Sidebar({
  header,
  footer,
  collapsed = false,
  label = 'Menú lateral',
  className,
  children,
  ...rest
}: SidebarProps) {
  return (
    <aside
      aria-label={label}
      className={cx('ms-sidebar', collapsed && 'ms-sidebar--collapsed', className)}
      {...rest}
    >
      {header && <div className="ms-sidebar__header">{header}</div>}
      <nav aria-label={label} className="ms-sidebar__body">
        {children}
      </nav>
      {footer && <div className="ms-sidebar__footer">{footer}</div>}
    </aside>
  );
}

export interface SidebarSectionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
}

export function SidebarSection({ title, className, children, ...rest }: SidebarSectionProps) {
  return (
    <div className={cx('ms-sidebar__section', className)} {...rest}>
      {title && <div className="ms-sidebar__section-title">{title}</div>}
      <div className="ms-sidebar__list">{children}</div>
    </div>
  );
}

export interface SidebarItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode;
  badge?: ReactNode;
  active?: boolean;
  href?: string;
}

export function SidebarItem({
  icon,
  badge,
  active = false,
  href,
  className,
  children,
  ...rest
}: SidebarItemProps) {
  const classes = cx('ms-sidebar__item', active && 'ms-sidebar__item--active', className);
  const content = (
    <>
      {icon && <span className="ms-sidebar__icon">{icon}</span>}
      <span className="ms-sidebar__label">{children}</span>
      {badge && <span className="ms-sidebar__badge">{badge}</span>}
    </>
  );

  if (href) {
    return (
      <a href={href} aria-current={active ? 'page' : undefined} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      aria-current={active ? 'page' : undefined}
      className={classes}
      {...rest}
    >
      {content}
    </button>
  );
}
