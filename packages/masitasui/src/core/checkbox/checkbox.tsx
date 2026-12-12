'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { composeRefs } from '../../lib/compose-refs';
import { cx } from '../../lib/cx';
import './checkbox.css';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: ReactNode;
  description?: ReactNode;
  /** Estado indeterminado (sincronizado con la propiedad DOM `indeterminate`). */
  indeterminate?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { id, label, description, indeterminate = false, disabled, className, ...rest },
  ref,
) {
  const reactId = useId();
  const inputId = id ?? `ms-chk-${reactId}`;
  const descId = description ? `${inputId}-desc` : undefined;
  const innerRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (innerRef.current) {
      innerRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <label
      htmlFor={inputId}
      className={cx('ms-chk', disabled && 'ms-chk--disabled', className)}
    >
      <input
        ref={composeRefs(ref, innerRef)}
        id={inputId}
        type="checkbox"
        disabled={disabled}
        aria-describedby={descId}
        className="ms-chk__input"
        {...rest}
      />
      {(label || description) && (
        <span className="ms-chk__text">
          {label && <span className="ms-chk__label">{label}</span>}
          {description && (
            <span id={descId} className="ms-chk__desc">
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  );
});
