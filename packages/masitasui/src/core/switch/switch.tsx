'use client';

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import './switch.css';

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: ReactNode;
  size?: 'sm' | 'md';
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { id, label, size = 'md', disabled, className, ...rest },
  ref,
) {
  const reactId = useId();
  const inputId = id ?? `ms-sw-${reactId}`;

  return (
    <label
      htmlFor={inputId}
      className={cx(
        'ms-switch',
        `ms-switch--${size}`,
        disabled && 'ms-switch--disabled',
        className,
      )}
    >
      <input
        ref={ref}
        id={inputId}
        type="checkbox"
        role="switch"
        disabled={disabled}
        className="ms-switch__input"
        {...rest}
      />
      <span className="ms-switch__track" aria-hidden="true">
        <span className="ms-switch__thumb" />
      </span>
      {label && <span className="ms-switch__label">{label}</span>}
    </label>
  );
});
