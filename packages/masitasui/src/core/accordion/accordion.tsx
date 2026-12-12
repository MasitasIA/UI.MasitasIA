'use client';

import {
  createContext,
  forwardRef,
  useContext,
  useId,
  useRef,
  type DetailsHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './accordion.css';

interface AccordionContextValue {
  exclusiveName?: string;
  closeSiblings: (opened: HTMLDetailsElement) => void;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);

export interface AccordionProps extends HTMLAttributes<HTMLDivElement> {
  /** Solo permite un panel abierto a la vez usando `details[name]` + respaldo JS. */
  exclusive?: boolean;
}

export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  { exclusive = false, className, children, ...rest },
  ref,
) {
  const reactId = useId();
  const groupRef = useRef<HTMLDivElement | null>(null);
  const exclusiveName = exclusive ? `ms-acc-${reactId}` : undefined;

  const closeSiblings = (opened: HTMLDetailsElement) => {
    if (!exclusive || !groupRef.current) return;
    const all = groupRef.current.querySelectorAll<HTMLDetailsElement>(':scope > details');
    for (const el of all) {
      if (el !== opened && el.open) el.open = false;
    }
  };

  return (
    <AccordionContext.Provider value={{ exclusiveName, closeSiblings }}>
      <div
        ref={(node) => {
          groupRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        className={cx('ms-accordion', className)}
        {...rest}
      >
        {children}
      </div>
    </AccordionContext.Provider>
  );
});

export interface AccordionItemProps extends Omit<DetailsHTMLAttributes<HTMLDetailsElement>, 'title'> {
  title: ReactNode;
}

export const AccordionItem = forwardRef<HTMLDetailsElement, AccordionItemProps>(
  function AccordionItem({ title, onToggle, className, children, ...rest }, ref) {
    const ctx = useContext(AccordionContext);

    return (
      <details
        ref={ref}
        name={ctx?.exclusiveName}
        onToggle={(e) => {
          if (e.currentTarget.open) ctx?.closeSiblings(e.currentTarget);
          onToggle?.(e);
        }}
        className={cx('ms-accordion__item', className)}
        {...rest}
      >
        <summary className="ms-accordion__summary">
          <span className="ms-accordion__marker" aria-hidden="true">
            <PixelIcon name="chevron-down" size={14} />
          </span>
          <span className="ms-accordion__title">{title}</span>
        </summary>
        <div className="ms-accordion__content">{children}</div>
      </details>
    );
  },
);
