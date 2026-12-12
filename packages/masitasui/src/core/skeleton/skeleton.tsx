import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import './skeleton.css';

export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  width?: number | string;
  height?: number | string;
  variant?: 'block' | 'line' | 'avatar';
  animated?: boolean;
}

export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(
  { width, height, variant = 'block', animated = true, className, style, ...rest },
  ref,
) {
  const vars: CSSProperties = {
    ...style,
    ...(width !== undefined ? { width: typeof width === 'number' ? `${width}px` : width } : {}),
    ...(height !== undefined ? { height: typeof height === 'number' ? `${height}px` : height } : {}),
  };

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cx(
        'ms-skeleton',
        `ms-skeleton--${variant}`,
        animated && 'ms-skeleton--animated',
        className,
      )}
      style={vars}
      {...rest}
    />
  );
});
