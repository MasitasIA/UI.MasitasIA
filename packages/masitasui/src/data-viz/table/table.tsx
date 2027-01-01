'use client';

import {
  forwardRef,
  useId,
  type HTMLAttributes,
  type ReactNode,
  type TableHTMLAttributes,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
} from 'react';
import { cx } from '../../lib/cx';
import './table.css';

export interface TableProps extends TableHTMLAttributes<HTMLTableElement> {
  caption?: ReactNode;
  hideCaption?: boolean;
  striped?: boolean;
  compact?: boolean;
}

export const Table = forwardRef<HTMLTableElement, TableProps>(function Table(
  {
    caption,
    hideCaption = false,
    striped = false,
    compact = false,
    className,
    children,
    ...rest
  },
  ref,
) {
  const captionId = useId();

  return (
    <div
      className="ms-table-region"
      role={caption ? 'region' : undefined}
      aria-labelledby={caption ? captionId : undefined}
      tabIndex={caption ? 0 : undefined}
    >
      <table
        ref={ref}
        className={cx(
          'ms-table',
          striped && 'ms-table--striped',
          compact && 'ms-table--compact',
          className,
        )}
        {...rest}
      >
        {caption && (
          <caption
            id={captionId}
            className={cx('ms-table__caption', hideCaption && 'ms-table__caption--sr')}
          >
            {caption}
          </caption>
        )}
        {children}
      </table>
    </div>
  );
});

export function TableHead({ className, ...rest }: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={cx('ms-table__head', className)} {...rest} />;
}

export function TableBody({ className, ...rest }: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cx('ms-table__body', className)} {...rest} />;
}

export function TableRow({ className, ...rest }: HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={cx('ms-table__row', className)} {...rest} />;
}

export function TableHeaderCell({
  scope = 'col',
  className,
  ...rest
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return <th scope={scope} className={cx('ms-table__th', className)} {...rest} />;
}

export function TableCell({ className, ...rest }: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cx('ms-table__td', className)} {...rest} />;
}
