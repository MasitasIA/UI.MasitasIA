'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { useControllableState } from '../../lib/use-controllable-state';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './stepper.css';

export type StepStatus = 'pending' | 'active' | 'completed' | 'error' | 'locked';

export interface StepItem {
  id: string;
  title: string;
  description?: string;
  status?: StepStatus;
  optional?: boolean;
  icon?: ReactNode;
}

export interface StepperProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  steps: readonly StepItem[];
  /** Índice del paso activo (0-based, modo controlado). */
  activeStep?: number;
  /** Índice inicial del paso activo (modo no controlado). */
  defaultActiveStep?: number;
  /** Callback al seleccionar un paso permitido. */
  onStepChange?: (index: number, step: StepItem) => void;
  /** Disposición horizontal o vertical. */
  orientation?: 'horizontal' | 'vertical';
  /** Si es `true`, restringe los saltos hacia adelante a pasos ya completados o al siguiente inmediato. */
  linear?: boolean;
  /** Permite navegar haciendo clic sobre los pasos habilitados. */
  clickable?: boolean;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
  label?: string;
}

export function Stepper({
  steps,
  activeStep: controlledStep,
  defaultActiveStep = 0,
  onStepChange,
  orientation = 'horizontal',
  linear = false,
  clickable = true,
  corners,
  borderStyle,
  label = 'Progreso de pasos',
  className,
  ...rest
}: StepperProps) {
  const [current, setCurrent] = useControllableState<number>({
    value: controlledStep,
    defaultValue: defaultActiveStep,
  });

  const safeCurrent =
    steps.length === 0 ? 0 : Math.max(0, Math.min(steps.length - 1, current));

  const resolveStatus = (step: StepItem, idx: number): StepStatus => {
    if (step.status) return step.status;
    if (idx === safeCurrent) return 'active';
    if (idx < safeCurrent) return 'completed';
    return 'pending';
  };

  const canNavigateTo = (idx: number, status: StepStatus): boolean => {
    if (!clickable) return false;
    if (status === 'locked') return false;
    if (linear && idx > safeCurrent + 1 && status !== 'completed') return false;
    return true;
  };

  const handleSelect = (step: StepItem, idx: number, status: StepStatus) => {
    if (!canNavigateTo(idx, status)) return;
    setCurrent(idx);
    onStepChange?.(idx, step);
  };

  return (
    <nav
      aria-label={label}
      className={cx(
        'ms-stepper',
        orientation === 'vertical' ? 'ms-stepper--vertical' : 'ms-stepper--horizontal',
        className,
      )}
      {...rest}
    >
      <ol className="ms-stepper__list">
        {steps.map((step, idx) => {
          const status = resolveStatus(step, idx);
          const isCurrent = idx === safeCurrent;
          const isInteractive = canNavigateTo(idx, status);
          const isLast = idx === steps.length - 1;

          const indicatorContent =
            step.icon ??
            (status === 'completed' ? (
              <PixelIcon name="check" size={14} />
            ) : status === 'error' ? (
              <PixelIcon name="close" size={14} />
            ) : (
              <span>{idx + 1}</span>
            ));

          return (
            <li
              key={step.id}
              className={cx(
                'ms-stepper__item',
                `ms-stepper__item--${status}`,
                isCurrent && 'ms-stepper__item--current',
              )}
            >
              <button
                type="button"
                className={cx('ms-stepper__trigger', cornerClasses(corners, borderStyle))}
                disabled={!isInteractive}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Paso ${idx + 1}: ${step.title} (${status})`}
                onClick={() => handleSelect(step, idx, status)}
              >
                <span className="ms-stepper__badge" aria-hidden="true">
                  {indicatorContent}
                </span>
                <span className="ms-stepper__text">
                  <span className="ms-stepper__title">
                    {step.title}
                    {step.optional && <em className="ms-stepper__opt"> (Opcional)</em>}
                  </span>
                  {step.description && (
                    <span className="ms-stepper__desc">{step.description}</span>
                  )}
                </span>
              </button>

              {!isLast && (
                <span
                  aria-hidden="true"
                  className={cx(
                    'ms-stepper__connector',
                    status === 'completed' && 'ms-stepper__connector--done',
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
