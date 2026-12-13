'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx';
import './context-menu.css';

export interface ContextMenuItem {
  id: string;
  label: string;
  shortcut?: string;
  icon?: ReactNode;
  danger?: boolean;
  disabled?: boolean;
  separatorBefore?: boolean;
  onSelect: () => void;
}

export interface ContextMenuProps extends HTMLAttributes<HTMLDivElement> {
  items: readonly ContextMenuItem[];
  menuLabel?: string;
  children: ReactNode;
}

export function ContextMenu({
  items,
  menuLabel = 'Menú contextual',
  className,
  children,
  ...rest
}: ContextMenuProps) {
  const [state, setState] = useState<{ open: boolean; x: number; y: number }>({
    open: false,
    x: 0,
    y: 0,
  });
  const [activeIndex, setActiveIndex] = useState(0);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const menuId = useId();

  const openAt = (clientX: number, clientY: number) => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
    const estW = 210;
    const estH = Math.min(340, items.length * 36 + 16);
    const x = Math.max(8, Math.min(clientX, vw - estW - 8));
    const y = Math.max(8, Math.min(clientY, vh - estH - 8));
    const firstEnabled = items.findIndex((i) => !i.disabled);
    setActiveIndex(firstEnabled >= 0 ? firstEnabled : 0);
    setState({ open: true, x, y });
  };

  const close = () => setState((prev) => (prev.open ? { ...prev, open: false } : prev));

  useEffect(() => {
    if (!state.open) return;
    const id = window.setTimeout(() => {
      const btn = menuRef.current?.querySelector<HTMLButtonElement>(
        `[data-index="${activeIndex}"]`,
      );
      btn?.focus();
    }, 0);

    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        close();
      }
    };
    const onScroll = () => close();
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('scroll', onScroll, true);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', onScroll, true);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex, state.open]);

  const moveFocus = (delta: number) => {
    if (items.length === 0) return;
    let next = activeIndex;
    for (let i = 0; i < items.length; i++) {
      next = (next + delta + items.length) % items.length;
      if (!items[next]?.disabled) {
        setActiveIndex(next);
        const btn = menuRef.current?.querySelector<HTMLButtonElement>(`[data-index="${next}"]`);
        btn?.focus();
        return;
      }
    }
  };

  const handleContextMenu = (e: MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    openAt(e.clientX, e.clientY);
  };

  const handleTriggerKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
      e.preventDefault();
      const rect = e.currentTarget.getBoundingClientRect();
      openAt(rect.left + 16, rect.top + 16);
    }
  };

  const handleMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveFocus(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveFocus(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      const first = items.findIndex((i) => !i.disabled);
      if (first >= 0) {
        setActiveIndex(first);
        menuRef.current?.querySelector<HTMLButtonElement>(`[data-index="${first}"]`)?.focus();
      }
    } else if (e.key === 'End') {
      e.preventDefault();
      for (let i = items.length - 1; i >= 0; i--) {
        if (!items[i]?.disabled) {
          setActiveIndex(i);
          menuRef.current?.querySelector<HTMLButtonElement>(`[data-index="${i}"]`)?.focus();
          break;
        }
      }
    }
  };

  return (
    <div
      ref={triggerRef}
      tabIndex={0}
      aria-haspopup="menu"
      aria-expanded={state.open}
      aria-controls={state.open ? menuId : undefined}
      onContextMenu={handleContextMenu}
      onKeyDown={handleTriggerKeyDown}
      className={cx('ms-context-target', className)}
      {...rest}
    >
      {children}

      {state.open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={menuLabel}
          className="ms-context-menu"
          style={{ left: state.x, top: state.y }}
          onKeyDown={handleMenuKeyDown}
        >
          {items.map((item, idx) => (
            <div key={item.id}>
              {item.separatorBefore && <div className="ms-context-menu__sep" role="separator" />}
              <button
                type="button"
                role="menuitem"
                data-index={idx}
                disabled={item.disabled}
                className={cx(
                  'ms-context-menu__item',
                  item.danger && 'ms-context-menu__item--danger',
                  item.disabled && 'ms-context-menu__item--disabled',
                )}
                onClick={() => {
                  if (item.disabled) return;
                  close();
                  item.onSelect();
                }}
              >
                <span className="ms-context-menu__left">
                  {item.icon && <span className="ms-context-menu__icon">{item.icon}</span>}
                  <span>{item.label}</span>
                </span>
                {item.shortcut && <kbd className="ms-context-menu__kbd">{item.shortcut}</kbd>}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
