'use client';

import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { useFormFieldContext } from '../form-field/form-field';
import './textarea.css';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  resize?: 'vertical' | 'none' | 'both';
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    id,
    invalid,
    resize = 'vertical',
    corners,
    borderStyle,
    rows = 4,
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
        'ms-textarea-wrap',
        isInvalid && 'ms-textarea-wrap--invalid',
        isDisabled && 'ms-textarea-wrap--disabled',
        cornerClasses(corners, borderStyle),
        className,
      )}
      style={style}
    >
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
          'ms-textarea--embedded',
          `ms-textarea--resize-${resize}`,
          isInvalid && 'ms-textarea--invalid',
        )}
        {...rest}
      />
    </div>
  );
});
