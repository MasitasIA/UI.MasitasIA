'use client';

import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import { useFormFieldContext } from '../form-field/form-field';
import './select.css';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  options?: readonly SelectOption[];
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    id,
    options,
    placeholder,
    size = 'md',
    invalid,
    corners,
    borderStyle,
    disabled,
    required,
    'aria-describedby': ariaDescribedBy,
    className,
    style,
    children,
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
        'ms-select-wrap',
        `ms-select-wrap--${size}`,
        isInvalid && 'ms-select-wrap--invalid',
        isDisabled && 'ms-select-wrap--disabled',
        cornerClasses(corners, borderStyle),
        className,
      )}
      style={style}
    >
      <select
        ref={ref}
        id={id ?? field?.id}
        disabled={isDisabled}
        required={isRequired}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy}
        className="ms-select"
        {...rest}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options
          ? options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))
          : children}
      </select>
      <span className="ms-select__chevron" aria-hidden="true">
        <PixelIcon name="chevron-down" size={14} />
      </span>
    </div>
  );
});
