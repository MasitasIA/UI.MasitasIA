import type { HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './sparkles.css';

export interface SparklesProps extends HTMLAttributes<HTMLSpanElement> {
  color?: string;
}

export function Sparkles({ color, className, children, ...rest }: SparklesProps) {
  return (
    <span className={cx('ms-sparkles', className)} {...rest}>
      <span className="ms-sparkles__content">{children}</span>
      <span
        aria-hidden="true"
        className="ms-sparkles__star ms-sparkles__star--a"
        style={color ? { color } : undefined}
      >
        <PixelIcon name="sparkles" size={14} />
      </span>
      <span
        aria-hidden="true"
        className="ms-sparkles__star ms-sparkles__star--b"
        style={color ? { color } : undefined}
      >
        <PixelIcon name="star" size={11} />
      </span>
    </span>
  );
}
