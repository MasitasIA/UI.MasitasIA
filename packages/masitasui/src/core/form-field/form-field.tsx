'use client';

import {
  createContext,
  forwardRef,
  useContext,
  useId,
  useMemo,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx';
import './form-field.css';

export interface FormFieldContextValue {
  id: string;
  describedBy?: string;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
}

const FormFieldContext = createContext<FormFieldContextValue | null>(null);

export function useFormFieldContext(): FormFieldContextValue | null {
  return useContext(FormFieldContext);
}

export interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  /** ID explícito del control hijo; si se omite se genera automáticamente con useId(). */
  htmlFor?: string;
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
}

export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(function FormField(
  {
    htmlFor,
    label,
    hint,
    error,
    required = false,
    disabled = false,
    className,
    children,
    ...rest
  },
  ref,
) {
  const reactId = useId();
  const controlId = htmlFor ?? `ms-field-${reactId}`;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;
  const invalid = Boolean(error);

  const ctx = useMemo<FormFieldContextValue>(
    () => ({ id: controlId, describedBy, invalid, required, disabled }),
    [controlId, describedBy, disabled, invalid, required],
  );

  return (
    <FormFieldContext.Provider value={ctx}>
      <div
        ref={ref}
        className={cx(
          'ms-field',
          invalid && 'ms-field--invalid',
          disabled && 'ms-field--disabled',
          className,
        )}
        {...rest}
      >
        {label && (
          <label htmlFor={controlId} className="ms-field__label">
            <span>{label}</span>
            {required && (
              <span className="ms-field__req" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}
        <div className="ms-field__control">{children}</div>
        {hint && !error && (
          <p id={hintId} className="ms-field__hint">
            {hint}
          </p>
        )}
        {error && (
          <p id={errorId} role="alert" className="ms-field__error">
            {error}
          </p>
        )}
        {hint && error && (
          <p id={hintId} className="ms-field__hint">
            {hint}
          </p>
        )}
      </div>
    </FormFieldContext.Provider>
  );
});
