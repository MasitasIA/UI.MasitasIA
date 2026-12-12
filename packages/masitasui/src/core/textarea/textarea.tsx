'use client';

import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import { useFormFieldContext } from '../form-field/form-field';
import './textarea.css';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  resize?: 'vertical' | 'none' | 'both';
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    id,
    invalid,
    resize = 'vertical',
    rows = 4,
    disabled,
    required,
    'aria-describedby': ariaDescribedBy,
    className,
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
    <textarea
      ref={ref}
      id={id ?? field?.id}
      rows={rows}
      disabled={isDisabled}
      required={isRequired}
      aria-invalid={isInvalid || undefined}
      aria-describedby={describedBy}
      className={cx(
        'ms-textarea',
        `ms-textarea--resize-${resize}`,
        isInvalid && 'ms-textarea--invalid',
        className,
      )}
      {...rest}
    />
  );
});
