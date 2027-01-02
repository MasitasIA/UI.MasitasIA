'use client';

import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { useFormFieldContext } from '../form-field/form-field';
import './input.css';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: InputSize;
  invalid?: boolean;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
  leftAddon?: ReactNode;
  rightAddon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    size = 'md',
    invalid,
    corners,
    borderStyle,
    leftAddon,
    rightAddon,
    disabled,
    required,
    'aria-describedby': ariaDescribedBy,
    className,
    style,
    ...rest
  },
  ref,
) {
  const field = useFormFieldContext();
  const isInvalid = invalid ?? field?.invalid ?? false;
  const isDisabled = disabled ?? field?.disabled ?? false;
  const isRequired = required ?? field?.required ?? false;
  const describedBy = [ariaDescribedBy, field?.describedBy].filter(Boolean).join(' ') || undefined;

  return (
    <div
      className={cx(
        'ms-input-wrap',
        `ms-input-wrap--${size}`,
        isInvalid && 'ms-input-wrap--invalid',
        isDisabled && 'ms-input-wrap--disabled',
        cornerClasses(corners, borderStyle),
        className,
      )}
      style={style}
    >
      {leftAddon && <span className="ms-input__addon">{leftAddon}</span>}
      <input
        ref={ref}
        id={id ?? field?.id}
        disabled={isDisabled}
        required={isRequired}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy}
        className="ms-input"
        {...rest}
      />
      {rightAddon && <span className="ms-input__addon">{rightAddon}</span>}
    </div>
  );
});
