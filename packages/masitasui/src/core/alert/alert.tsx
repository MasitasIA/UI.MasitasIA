'use client';

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { PixelIcon, type PixelIconName } from '../../pixel-art/pixel-icon/pixel-icon';
import './alert.css';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

const DEFAULT_ICON: Record<AlertTone, PixelIconName> = {
  info: 'info',
  success: 'check',
  warning: 'warning',
  danger: 'danger',
};

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: AlertTone;
  title?: ReactNode;
  icon?: ReactNode;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
  onDismiss?: () => void;
  dismissLabel?: string;
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    tone = 'info',
    title,
    icon,
    corners,
    borderStyle,
    onDismiss,
    dismissLabel = 'Cerrar aviso',
    role,
    className,
    children,
    ...rest
  },
  ref,
) {
  const semanticRole = role ?? (tone === 'danger' || tone === 'warning' ? 'alert' : 'status');

  return (
    <div
      ref={ref}
      role={semanticRole}
      className={cx('ms-alert', `ms-alert--${tone}`, cornerClasses(corners, borderStyle), className)}
      {...rest}
    >
      <span className="ms-alert__icon" aria-hidden="true">
        {icon ?? <PixelIcon name={DEFAULT_ICON[tone]} size={18} />}
      </span>
      <div className="ms-alert__content">
        {title && <strong className="ms-alert__title">{title}</strong>}
        {children && <div className="ms-alert__body">{children}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          className="ms-alert__close"
          aria-label={dismissLabel}
          onClick={onDismiss}
        >
          <PixelIcon name="close" size={14} />
        </button>
      )}
    </div>
  );
});
