'use client';

import {
  createContext,
  forwardRef,
  useContext,
  useId,
  useMemo,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
} from 'react';
import { cx } from '../../lib/cx';
import { useControllableState } from '../../lib/use-controllable-state';
import './tabs.css';

interface TabsContextValue {
  baseId: string;
  value: string;
  setValue: (next: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('Los subcomponentes de Tabs deben usarse dentro de <Tabs>.');
  return ctx;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { value, defaultValue = '', onValueChange, className, children, ...rest },
  ref,
) {
  const baseId = useId();
  const [active, setActive] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  const ctx = useMemo<TabsContextValue>(
    () => ({ baseId, value: active, setValue: setActive }),
    [active, baseId, setActive],
  );

  return (
    <TabsContext.Provider value={ctx}>
      <div ref={ref} className={cx('ms-tabs', className)} {...rest}>
        {children}
      </div>
    </TabsContext.Provider>
  );
});

export function TabList({ className, onKeyDown, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
    if (keys.includes(e.key)) {
      const tabs = Array.from(
        e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'),
      );
      const currentIdx = tabs.indexOf(document.activeElement as HTMLButtonElement);
      if (tabs.length > 0 && currentIdx !== -1) {
        e.preventDefault();
        let nextIdx = currentIdx;
        if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        const target = tabs[nextIdx];
        target?.focus();
        target?.click();
      }
    }
    onKeyDown?.(e);
  };

  return (
    <div
      role="tablist"
      onKeyDown={handleKeyDown}
      className={cx('ms-tabs__list', className)}
      {...rest}
    />
  );
}

export interface TabProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}

export function Tab({ value, className, onClick, children, ...rest }: TabProps) {
  const ctx = useTabsContext();
  const selected = ctx.value === value;

  return (
    <button
      type="button"
      role="tab"
      id={`${ctx.baseId}-tab-${value}`}
      aria-selected={selected}
      aria-controls={`${ctx.baseId}-panel-${value}`}
      tabIndex={selected ? 0 : -1}
      onClick={(e) => {
        ctx.setValue(value);
        onClick?.(e);
      }}
      className={cx('ms-tabs__tab', selected && 'ms-tabs__tab--active', className)}
      {...rest}
    >
      {children}
    </button>
  );
}

export interface TabPanelProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
}

export function TabPanel({ value, className, children, ...rest }: TabPanelProps) {
  const ctx = useTabsContext();
  const selected = ctx.value === value;

  return (
    <div
      role="tabpanel"
      id={`${ctx.baseId}-panel-${value}`}
      aria-labelledby={`${ctx.baseId}-tab-${value}`}
      hidden={!selected}
      tabIndex={0}
      className={cx('ms-tabs__panel', className)}
      {...rest}
    >
      {selected ? children : null}
    </div>
  );
}
