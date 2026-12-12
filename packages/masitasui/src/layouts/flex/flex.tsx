import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import './flex.css';

export type SpaceToken = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export interface FlexProps extends HTMLAttributes<HTMLDivElement> {
  direction?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  wrap?: 'nowrap' | 'wrap' | 'wrap-reverse';
  gap?: SpaceToken | string;
  inline?: boolean;
}

const ALIGN_MAP: Record<NonNullable<FlexProps['align']>, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  stretch: 'stretch',
  baseline: 'baseline',
};

const JUSTIFY_MAP: Record<NonNullable<FlexProps['justify']>, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
  around: 'space-around',
  evenly: 'space-evenly',
};

export function resolveSpace(gap: SpaceToken | string | undefined): string | undefined {
  if (gap === undefined) return undefined;
  return typeof gap === 'number' ? `var(--ms-space-${gap})` : gap;
}

export const Flex = forwardRef<HTMLDivElement, FlexProps>(function Flex(
  {
    direction = 'row',
    align = 'stretch',
    justify = 'start',
    wrap = 'nowrap',
    gap = 3,
    inline = false,
    className,
    style,
    ...rest
  },
  ref,
) {
  const vars = {
    '--ms-flex-dir': direction,
    '--ms-flex-align': ALIGN_MAP[align],
    '--ms-flex-justify': JUSTIFY_MAP[justify],
    '--ms-flex-wrap': wrap,
    '--ms-flex-gap': resolveSpace(gap),
    ...style,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      className={cx('ms-flex', inline && 'ms-flex--inline', className)}
      style={vars}
      {...rest}
    />
  );
});
