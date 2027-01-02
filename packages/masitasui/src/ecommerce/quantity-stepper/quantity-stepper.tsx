'use client';

import { forwardRef, type HTMLAttributes } from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { useControllableState } from '../../lib/use-controllable-state';
import './quantity-stepper.css';

export interface QuantityStepperProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
  size?: 'sm' | 'md';
  disabled?: boolean;
  label?: string;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export const QuantityStepper = forwardRef<HTMLDivElement, QuantityStepperProps>(
  function QuantityStepper(
    {
      value,
      defaultValue = 1,
      onValueChange,
      min = 1,
      max = 99,
      step = 1,
      size = 'md',
      disabled = false,
      label = 'Cantidad',
      corners,
      borderStyle,
      className,
      ...rest
    },
    ref,
  ) {
    const [qty, setQty] = useControllableState({
      value,
      defaultValue,
      onChange: onValueChange,
    });

    const clamp = (n: number) => Math.max(min, Math.min(max, n));

    return (
      <div
        ref={ref}
        className={cx(
          'ms-qty',
          `ms-qty--${size}`,
          disabled && 'ms-qty--disabled',
          cornerClasses(corners, borderStyle),
          className,
        )}
        role="group"
        aria-label={label}
        {...rest}
      >
        <button
          type="button"
          className="ms-qty__btn"
          aria-label={`Disminuir ${label.toLowerCase()}`}
          disabled={disabled || qty <= min}
          onClick={() => setQty(clamp(qty - step))}
        >
          −
        </button>
        <span
          className="ms-qty__val"
          role="spinbutton"
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={qty}
        >
          {qty}
        </span>
        <button
          type="button"
          className="ms-qty__btn"
          aria-label={`Aumentar ${label.toLowerCase()}`}
          disabled={disabled || qty >= max}
          onClick={() => setQty(clamp(qty + step))}
        >
          +
        </button>
      </div>
    );
  },
);
