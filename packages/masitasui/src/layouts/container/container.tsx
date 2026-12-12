import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import './container.css';

export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: ContainerSize;
}

export const Container = forwardRef<HTMLDivElement, ContainerProps>(function Container(
  { size = 'lg', className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx('ms-container', `ms-container--${size}`, className)}
      {...rest}
    />
  );
});
