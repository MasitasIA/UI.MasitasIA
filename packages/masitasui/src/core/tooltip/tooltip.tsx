'use client';

import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx';
import { Portal } from '../../lib/portal';
import { usePosition, type Placement } from '../../lib/use-position';
import './tooltip.css';

export interface TooltipProps {
  content: ReactNode;
  placement?: Placement;
  delay?: number;
  disabled?: boolean;
  children: ReactElement<HTMLAttributes<HTMLElement>>;
}

export function Tooltip({
  content,
  placement = 'top',
  delay = 140,
  disabled = false,
  children,
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLElement | null>(null);
  const floatingRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const tooltipId = useId();

  const { x, y } = usePosition({
    anchorRef,
    floatingRef,
    open: open && !disabled,
    placement,
    offset: 8,
  });

  const clearTimer = () => {
    if (timerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const show = () => {
    if (disabled) return;
    clearTimer();
    if (delay <= 0 || typeof window === 'undefined') setOpen(true);
    else timerRef.current = window.setTimeout(() => setOpen(true), delay);
  };

  const hide = () => {
    clearTimer();
    setOpen(false);
  };

  useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hide();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => clearTimer, []);

  if (!isValidElement(children)) return children;

  const childProps = children.props;

  return (
    <>
      <span
        ref={(node) => {
          anchorRef.current = (node?.firstElementChild as HTMLElement | null) ?? node;
        }}
        className="ms-tooltip-anchor"
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        {cloneElement(children, {
          'aria-describedby': open && !disabled ? tooltipId : childProps['aria-describedby'],
        })}
      </span>
      {open && !disabled && (
        <Portal>
          <div
            ref={floatingRef}
            id={tooltipId}
            role="tooltip"
            className={cx('ms-tooltip')}
            style={{ left: `${x}px`, top: `${y}px` }}
          >
            {content}
          </div>
        </Portal>
      )}
    </>
  );
}
