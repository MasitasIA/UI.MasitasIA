'use client';

import {
  forwardRef,
  useId,
  type CSSProperties,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx';
import { useControllableState } from '../../lib/use-controllable-state';
import './slider.css';

export interface SliderProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'defaultValue' | 'onChange'> {
  label?: ReactNode;
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  showValue?: boolean;
  formatValue?: (value: number) => string;
  onValueChange?: (value: number) => void;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    id,
    label,
    value,
    defaultValue = 50,
    min = 0,
    max = 100,
    step = 1,
    showValue = true,
    formatValue,
    onValueChange,
    disabled,
    className,
    style,
    ...rest
  },
  ref,
) {
  const reactId = useId();
  const inputId = id ?? `ms-slider-${reactId}`;
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  const ratio = max > min ? Math.min(100, Math.max(0, ((current - min) / (max - min)) * 100)) : 0;
  const vars = {
    '--ms-slider-pct': `${ratio}%`,
    ...style,
  } as CSSProperties;

  return (
    <div className={cx('ms-slider', disabled && 'ms-slider--disabled', className)} style={vars}>
      {(label || showValue) && (
        <div className="ms-slider__head">
          {label && (
            <label htmlFor={inputId} className="ms-slider__label">
              {label}
            </label>
          )}
          {showValue && (
            <output htmlFor={inputId} className="ms-slider__value">
              {formatValue ? formatValue(current) : current}
            </output>
          )}
        </div>
      )}
      <input
        ref={ref}
        id={inputId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        disabled={disabled}
        onChange={(e) => setCurrent(Number(e.target.value))}
        className="ms-slider__input"
        {...rest}
      />
    </div>
  );
});
