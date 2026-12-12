'use client';

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx';
import { Portal } from '../../lib/portal';
import { useControllableState } from '../../lib/use-controllable-state';
import { usePosition, type Placement } from '../../lib/use-position';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './dropdown-menu.css';

interface DropdownContextValue {
  close: () => void;
}

const DropdownContext = createContext<DropdownContextValue | null>(null);

export interface DropdownMenuProps {
  trigger: ReactNode;
  placement?: Placement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  showChevron?: boolean;
  children: ReactNode;
}

export function DropdownMenu({
  trigger,
  placement = 'bottom-start',
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  showChevron = true,
  children,
}: DropdownMenuProps) {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const anchorRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const menuId = useId();

  const { x, y } = usePosition({
    anchorRef,
    floatingRef: menuRef,
    open,
    placement,
    offset: 6,
  });

  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const first = menuRef.current?.querySelector<HTMLButtonElement>(
      '[role="menuitem"]:not(:disabled)',
    );
    first?.focus();

    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Node | null;
      if (!t) return;
      if (anchorRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent | globalThis.KeyboardEvent) => {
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

  const handleMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)'),
    );
    if (items.length === 0) return;
    const idx = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(idx + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(idx - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  return (
    <DropdownContext.Provider value={{ close: () => setOpen(false) }}>
      <button
        ref={anchorRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((v) => !v)}
        className="ms-dropdown__trigger"
      >
        <span>{trigger}</span>
        {showChevron && <PixelIcon name="chevron-down" size={13} />}
      </button>
      {open && (
        <Portal>
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            onKeyDown={handleMenuKeyDown}
            className="ms-dropdown__menu"
            style={{ left: `${x}px`, top: `${y}px` }}
          >
            {children}
          </div>
        </Portal>
      )}
    </DropdownContext.Provider>
  );
}

export interface DropdownItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode;
  shortcut?: string;
  tone?: 'default' | 'danger';
  onSelect?: () => void;
}

export function DropdownItem({
  icon,
  shortcut,
  tone = 'default',
  onSelect,
  onClick,
  className,
  children,
  ...rest
}: DropdownItemProps) {
  const ctx = useContext(DropdownContext);

  return (
    <button
      type="button"
      role="menuitem"
      onClick={(e) => {
        onSelect?.();
        onClick?.(e);
        ctx?.close();
      }}
      className={cx(
        'ms-dropdown__item',
        tone === 'danger' && 'ms-dropdown__item--danger',
        className,
      )}
      {...rest}
    >
      {icon && <span className="ms-dropdown__icon">{icon}</span>}
      <span className="ms-dropdown__label">{children}</span>
      {shortcut && <kbd className="ms-dropdown__kbd">{shortcut}</kbd>}
    </button>
  );
}

export function DropdownSeparator() {
  return <div role="separator" className="ms-dropdown__sep" />;
}
