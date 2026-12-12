'use client';

import { forwardRef, useState, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import { PixelPanel, type PixelPanelProps } from '../../layouts/pixel-panel/pixel-panel';
import './pixel-window.css';

export interface PixelWindowProps extends Omit<PixelPanelProps, 'title'> {
  title: ReactNode;
  icon?: ReactNode;
  /** Permite colapsar el cuerpo de la ventana desde el botón minimizar. */
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  /** Si se provee, muestra el botón cerrar y ejecuta el callback. */
  onClose?: () => void;
  headerActions?: ReactNode;
}

export const PixelWindow = forwardRef<HTMLDivElement, PixelWindowProps>(function PixelWindow(
  {
    title,
    icon,
    collapsible = false,
    defaultCollapsed = false,
    onClose,
    headerActions,
    padding = 'md',
    className,
    children,
    ...rest
  },
  ref,
) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  return (
    <PixelPanel
      ref={ref}
      padding="none"
      className={cx('ms-window', className)}
      {...rest}
    >
      <div className="ms-window__bar">
        <div className="ms-window__leds" aria-hidden="true">
          <span className="ms-window__led ms-window__led--a" />
          <span className="ms-window__led ms-window__led--b" />
          <span className="ms-window__led ms-window__led--c" />
        </div>
        <div className="ms-window__title">
          {icon && <span className="ms-window__icon">{icon}</span>}
          <span>{title}</span>
        </div>
        <div className="ms-window__controls">
          {headerActions}
          {collapsible && (
            <button
              type="button"
              className="ms-window__ctrl"
              aria-expanded={!collapsed}
              aria-label={collapsed ? 'Expandir ventana' : 'Minimizar ventana'}
              onClick={() => setCollapsed((v) => !v)}
            >
              <PixelIcon name={collapsed ? 'plus' : 'minus'} size={12} />
            </button>
          )}
          {onClose && (
            <button
              type="button"
              className="ms-window__ctrl ms-window__ctrl--danger"
              aria-label="Cerrar ventana"
              onClick={onClose}
            >
              <PixelIcon name="close" size={12} />
            </button>
          )}
        </div>
      </div>
      {!collapsed && (
        <div className={cx('ms-window__body', `ms-window__body--pad-${padding}`)}>{children}</div>
      )}
    </PixelPanel>
  );
});
