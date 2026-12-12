import type { HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import './crt-scanlines.css';

export interface CRTScanlinesProps extends HTMLAttributes<HTMLDivElement> {
  intensity?: 'subtle' | 'medium' | 'strong';
  vignette?: boolean;
}

export function CRTScanlines({
  intensity = 'subtle',
  vignette = true,
  className,
  children,
  ...rest
}: CRTScanlinesProps) {
  return (
    <div
      className={cx(
        'ms-crt',
        `ms-crt--${intensity}`,
        vignette && 'ms-crt--vignette',
        className,
      )}
      {...rest}
    >
      <div className="ms-crt__content">{children}</div>
      <div aria-hidden="true" className="ms-crt__overlay" />
    </div>
  );
}
