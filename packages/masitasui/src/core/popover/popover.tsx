'use client';

import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx';
import { Portal } from '../../lib/portal';
import { useControllableState } from '../../lib/use-controllable-state';
import { usePosition, type Placement } from '../../lib/use-position';
import './popover.css';

export interface PopoverProps {
  trigger: ReactNode;
  triggerLabel?: string;
  title?: ReactNode;
  placement?: Placement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children: ReactNode;
}

export function Popover({
  trigger,
  triggerLabel,
  title,
  placement = 'bottom-start',
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
  children,
}: PopoverProps) {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const anchorRef = useRef<HTMLButtonElement | null>(null);
  const floatingRef = useRef<HTMLDivElement | null>(null);
  const panelId = useId();
  const titleId = useId();

  const { x, y } = usePosition({
    anchorRef,
    floatingRef,
    open,
    placement,
    offset: 8,
  });

  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (anchorRef.current?.contains(target) || floatingRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        anchorRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, setOpen]);

  return (
    <>
      <button
        ref={anchorRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-haspopup="dialog"
        aria-label={triggerLabel}
        onClick={() => setOpen((prev) => !prev)}
        className="ms-popover__trigger"
      >
        {trigger}
      </button>
      {open && (
        <Portal>
          <div
            ref={floatingRef}
            id={panelId}
            role="dialog"
            aria-labelledby={title ? titleId : undefined}
            className={cx('ms-popover', className)}
            style={{ left: `${x}px`, top: `${y}px` }}
          >
            {title && (
              <div id={titleId} className="ms-popover__title">
                {title}
              </div>
            )}
            <div className="ms-popover__body">{children}</div>
          </div>
        </Portal>
      )}
    </>
  );
}
