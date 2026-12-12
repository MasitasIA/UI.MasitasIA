'use client';

import type { HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './pagination.css';

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  siblingCount?: number;
  label?: string;
}

function buildRange(page: number, totalPages: number, siblingCount: number): Array<number | 'dots'> {
  const totalNumbers = siblingCount * 2 + 5;
  if (totalPages <= totalNumbers) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const left = Math.max(page - siblingCount, 1);
  const right = Math.min(page + siblingCount, totalPages);
  const showLeftDots = left > 2;
  const showRightDots = right < totalPages - 1;

  if (!showLeftDots && showRightDots) {
    const leftCount = 3 + 2 * siblingCount;
    return [
      ...Array.from({ length: leftCount }, (_, i) => i + 1),
      'dots',
      totalPages,
    ];
  }
  if (showLeftDots && !showRightDots) {
    const rightCount = 3 + 2 * siblingCount;
    return [
      1,
      'dots',
      ...Array.from({ length: rightCount }, (_, i) => totalPages - rightCount + i + 1),
    ];
  }
  return [
    1,
    'dots',
    ...Array.from({ length: right - left + 1 }, (_, i) => left + i),
    'dots',
    totalPages,
  ];
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  siblingCount = 1,
  label = 'Paginación',
  className,
  ...rest
}: PaginationProps) {
  const safeTotal = Math.max(1, totalPages);
  const items = buildRange(page, safeTotal, siblingCount);

  return (
    <nav aria-label={label} className={cx('ms-pagination', className)} {...rest}>
      <button
        type="button"
        className="ms-pagination__btn"
        disabled={page <= 1}
        aria-label="Página anterior"
        onClick={() => onPageChange(Math.max(1, page - 1))}
      >
        <PixelIcon name="chevron-left" size={14} />
      </button>
      {items.map((entry, idx) =>
        entry === 'dots' ? (
          <span key={`dots-${idx}`} className="ms-pagination__dots" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={entry}
            type="button"
            aria-current={entry === page ? 'page' : undefined}
            aria-label={`Página ${entry}`}
            onClick={() => onPageChange(entry)}
            className={cx(
              'ms-pagination__btn',
              entry === page && 'ms-pagination__btn--active',
            )}
          >
            {entry}
          </button>
        ),
      )}
      <button
        type="button"
        className="ms-pagination__btn"
        disabled={page >= safeTotal}
        aria-label="Página siguiente"
        onClick={() => onPageChange(Math.min(safeTotal, page + 1))}
      >
        <PixelIcon name="chevron-right" size={14} />
      </button>
    </nav>
  );
}
