'use client';

import {
  useEffect,
  useId,
  useRef,
  type DialogHTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './modal.css';

export interface ModalProps
  extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'open' | 'title' | 'onClose'> {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  /** Permite cerrar haciendo clic fuera del cuadro (light dismiss). */
  closeOnBackdrop?: boolean;
  showCloseButton?: boolean;
  closeLabel?: string;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  footer,
  size = 'md',
  closeOnBackdrop = true,
  showCloseButton = true,
  closeLabel = 'Cerrar diálogo',
  corners,
  borderStyle,
  className,
  children,
  ...rest
}: ModalProps) {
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
      ref={dialogRef}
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
      className={cx('ms-modal', `ms-modal--${size}`, cornerClasses(corners, borderStyle), className)}
      {...rest}
    >
      {(title || showCloseButton) && (
        <div className="ms-modal__header">
          <div className="ms-modal__titles">
            {title && (
              <h1 id={titleId} className="ms-modal__title">
                {title}
              </h1>
            )}
            {description && (
              <p id={descId} className="ms-modal__desc">
                {description}
              </p>
            )}
          </div>
          {showCloseButton && (
            <button
              type="button"
              className="ms-modal__close"
              aria-label={closeLabel}
              onClick={() => dialogRef.current?.close()}
            >
              <PixelIcon name="close" size={14} />
            </button>
          )}
        </div>
      )}
      {children && <div className="ms-modal__body">{children}</div>}
      {footer && <div className="ms-modal__footer">{footer}</div>}
    </dialog>
  );
}
