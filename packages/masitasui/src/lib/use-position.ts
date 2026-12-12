import { useCallback, useEffect, useState, type RefObject } from 'react';

export type Placement =
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'top-start'
  | 'top-end'
  | 'bottom-start'
  | 'bottom-end';

export interface PositionResult {
  x: number;
  y: number;
  resolvedPlacement: Placement;
  ready: boolean;
  update: () => void;
}

/**
 * Posiciona un panel flotante respecto a un elemento disparador y lo voltea o desplaza
 * si choca contra los bordes del viewport. Cero dependencias externas.
 */
export function usePosition(options: {
  anchorRef: RefObject<HTMLElement | null>;
  floatingRef: RefObject<HTMLElement | null>;
  open: boolean;
  placement?: Placement;
  offset?: number;
  viewportPadding?: number;
}): PositionResult {
  const {
    anchorRef,
    floatingRef,
    open,
    placement = 'bottom',
    offset = 8,
    viewportPadding = 8,
  } = options;

  const [coords, setCoords] = useState<{
    x: number;
    y: number;
    resolvedPlacement: Placement;
    ready: boolean;
  }>({
    x: 0,
    y: 0,
    resolvedPlacement: placement,
    ready: false,
  });

  const update = useCallback(() => {
    const anchor = anchorRef.current;
    const floating = floatingRef.current;
    if (!anchor || !floating || typeof window === 'undefined') return;

    const a = anchor.getBoundingClientRect();
    const f = floating.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const [baseSide, align] = placement.split('-') as [
      'top' | 'bottom' | 'left' | 'right',
      'start' | 'end' | undefined,
    ];

    let side = baseSide;
    if (side === 'bottom' && a.bottom + offset + f.height > vh - viewportPadding && a.top - offset - f.height >= viewportPadding) {
      side = 'top';
    } else if (side === 'top' && a.top - offset - f.height < viewportPadding && a.bottom + offset + f.height <= vh - viewportPadding) {
      side = 'bottom';
    } else if (side === 'right' && a.right + offset + f.width > vw - viewportPadding && a.left - offset - f.width >= viewportPadding) {
      side = 'left';
    } else if (side === 'left' && a.left - offset - f.width < viewportPadding && a.right + offset + f.width <= vw - viewportPadding) {
      side = 'right';
    }

    let x = 0;
    let y = 0;

    if (side === 'top' || side === 'bottom') {
      y = side === 'top' ? a.top - f.height - offset : a.bottom + offset;
      if (align === 'start') x = a.left;
      else if (align === 'end') x = a.right - f.width;
      else x = a.left + (a.width - f.width) / 2;
    } else {
      x = side === 'left' ? a.left - f.width - offset : a.right + offset;
      y = a.top + (a.height - f.height) / 2;
    }

    x = Math.round(Math.max(viewportPadding, Math.min(x, vw - f.width - viewportPadding)));
    y = Math.round(Math.max(viewportPadding, Math.min(y, vh - f.height - viewportPadding)));

    const resolvedPlacement = (
      align && (side === 'top' || side === 'bottom') ? `${side}-${align}` : side
    ) as Placement;

    setCoords((prev) =>
      prev.x === x && prev.y === y && prev.resolvedPlacement === resolvedPlacement && prev.ready
        ? prev
        : { x, y, resolvedPlacement, ready: true },
    );
  }, [anchorRef, floatingRef, offset, placement, viewportPadding]);

  useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    const raf = window.requestAnimationFrame(update);
    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('scroll', update, { capture: true, passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [open, update]);

  return {
    x: coords.x,
    y: coords.y,
    resolvedPlacement: open ? coords.resolvedPlacement : placement,
    ready: open && coords.ready,
    update,
  };
}
