'use client';

import {
  createContext,
  forwardRef,
  useContext,
  useId,
  useMemo,
  type FieldsetHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx';
import { useControllableState } from '../../lib/use-controllable-state';
import './radio.css';

interface RadioGroupContextValue {
  name: string;
  value?: string;
  disabled?: boolean;
  onSelect: (val: string) => void;
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export interface RadioGroupProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'onChange'> {
  legend?: ReactNode;
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: 'vertical' | 'horizontal';
}

export const RadioGroup = forwardRef<HTMLFieldSetElement, RadioGroupProps>(function RadioGroup(
  {
    legend,
    name,
    value,
    defaultValue = '',
    onValueChange,
    orientation = 'vertical',
    disabled,
    className,
    children,
    ...rest
  },
  ref,
) {
  const reactId = useId();
  const groupName = name ?? `ms-radio-${reactId}`;
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  const ctx = useMemo<RadioGroupContextValue>(
    () => ({
      name: groupName,
      value: selected,
      disabled,
      onSelect: (val) => setSelected(val),
    }),
    [disabled, groupName, selected, setSelected],
  );

  return (
    <RadioGroupContext.Provider value={ctx}>
      <fieldset
        ref={ref}
        disabled={disabled}
        className={cx('ms-radio-group', `ms-radio-group--${orientation}`, className)}
        {...rest}
      >
        {legend && <legend className="ms-radio-group__legend">{legend}</legend>}
        <div className="ms-radio-group__items">{children}</div>
      </fieldset>
    </RadioGroupContext.Provider>
  );
});

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  value: string;
  label?: ReactNode;
  description?: ReactNode;
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { id, value, label, description, disabled, name, checked, onChange, className, ...rest },
  ref,
) {
  const reactId = useId();
  const inputId = id ?? `ms-rad-${reactId}`;
  const group = useContext(RadioGroupContext);
  const isDisabled = disabled ?? group?.disabled ?? false;
  const isChecked = group ? group.value === value : checked;

  return (
    <label
      htmlFor={inputId}
      className={cx('ms-radio', isDisabled && 'ms-radio--disabled', className)}
    >
      <input
        ref={ref}
        id={inputId}
        type="radio"
        name={group?.name ?? name}
        value={value}
        disabled={isDisabled}
        checked={isChecked}
        onChange={(e) => {
          group?.onSelect(value);
          onChange?.(e);
        }}
        className="ms-radio__input"
        {...rest}
      />
      {(label || description) && (
        <span className="ms-radio__text">
          {label && <span className="ms-radio__label">{label}</span>}
          {description && <span className="ms-radio__desc">{description}</span>}
        </span>
      )}
    </label>
  );
});
