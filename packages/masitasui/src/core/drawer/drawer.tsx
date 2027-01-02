'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  type DialogHTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { composeRefs } from '../../lib/compose-refs';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './drawer.css';

export interface DrawerProps
  extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'open' | 'title' | 'onClose'> {
  open: boolean;
  onClose: () => void;
  /** Borde desde donde se despliega el panel lateral. */
  side?: 'left' | 'right' | 'top' | 'bottom';
  /** Tamaño del panel (ancho en left/right o alto en top/bottom). */
  size?: 'sm' | 'md' | 'lg';
  title?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  closeOnBackdrop?: boolean;
  showCloseButton?: boolean;
  closeLabel?: string;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export const Drawer = forwardRef<HTMLDialogElement, DrawerProps>(function Drawer(
  {
    open,
    onClose,
    side = 'right',
    size = 'md',
    title,
    description,
    footer,
    closeOnBackdrop = true,
    showCloseButton = true,
    closeLabel = 'Cerrar panel',
    corners,
    borderStyle,
    className,
    children,
    ...rest
  },
  forwardedRef,
) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.returnValue = '';
      dialog.close();
    }
  }, [open]);

  const isPointerOutside = (e: ReactPointerEvent<HTMLDialogElement>, dialog: HTMLDialogElement) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  return (
    <dialog
      ref={composeRefs(dialogRef, forwardedRef)}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descId : undefined}
      {...({ closedby: closeOnBackdrop ? 'any' : 'closerequest' } as Record<string, unknown>)}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      onPointerDown={(e) => {
        if (!closeOnBackdrop || 'closedBy' in HTMLDialogElement.prototype) return;
        pressedOutsideRef.current = isPointerOutside(e, e.currentTarget);
      }}
      onPointerUp={(e) => {
        if (!closeOnBackdrop || 'closedBy' in HTMLDialogElement.prototype) return;
        if (pressedOutsideRef.current && isPointerOutside(e, e.currentTarget)) {
          e.currentTarget.close();
        }
        pressedOutsideRef.current = false;
      }}
      className={cx(
        'ms-drawer',
        `ms-drawer--${side}`,
        `ms-drawer--${size}`,
        cornerClasses(corners, borderStyle),
        className,
      )}
      {...rest}
    >
      {(title || showCloseButton) && (
        <div className="ms-drawer__header">
          <div className="ms-drawer__titles">
            {title && (
              <h2 id={titleId} className="ms-drawer__title">
                {title}
              </h2>
            )}
            {description && (
              <p id={descId} className="ms-drawer__desc">
                {description}
              </p>
            )}
          </div>
          {showCloseButton && (
            <button
              type="button"
              className="ms-drawer__close"
              aria-label={closeLabel}
              onClick={() => dialogRef.current?.close()}
            >
              <PixelIcon name="close" size={14} />
            </button>
          )}
        </div>
      )}
      <div className="ms-drawer__body">{children}</div>
      {footer && <div className="ms-drawer__footer">{footer}</div>}
    </dialog>
  );
});
