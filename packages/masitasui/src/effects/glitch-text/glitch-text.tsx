import type { HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import './glitch-text.css';

export interface GlitchTextProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  text: string;
  trigger?: 'hover' | 'loop';
}

export function GlitchText({
  text,
  trigger = 'hover',
  className,
  ...rest
}: GlitchTextProps) {
  return (
    <span
      data-text={text}
      className={cx('ms-glitch', `ms-glitch--${trigger}`, className)}
      {...rest}
    >
      {text}
    </span>
  );
}
