import { act, render, renderHook, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { composeRefs } from '../src/lib/compose-refs';
import { Portal } from '../src/lib/portal';
import { useControllableState } from '../src/lib/use-controllable-state';
import { useInView } from '../src/lib/use-in-view';
import { useReducedMotion } from '../src/lib/use-reduced-motion';

describe('Hooks & utilities', () => {
  describe('useControllableState', () => {
    it('manages internal state when uncontrolled and notifies onChange', () => {
      const onChange = vi.fn();
      const { result } = renderHook(() =>
        useControllableState({ defaultValue: 1, onChange }),
      );

      expect(result.current[0]).toBe(1);

      act(() => {
        result.current[1](2);
      });
      expect(result.current[0]).toBe(2);
      expect(onChange).toHaveBeenCalledWith(2);

      // Updater funcional
      act(() => {
        result.current[1]((prev) => prev + 3);
      });
      expect(result.current[0]).toBe(5);
      expect(onChange).toHaveBeenCalledWith(5);

      // Mismo valor: no vuelve a disparar onChange
      onChange.mockClear();
      act(() => {
        result.current[1](5);
      });
      expect(onChange).not.toHaveBeenCalled();
    });

    it('delegates state updates to parent when controlled', () => {
      const onChange = vi.fn();
      const { result, rerender } = renderHook(
        ({ val }) => useControllableState({ value: val, defaultValue: 'a', onChange }),
        { initialProps: { val: 'a' } },
      );

      act(() => {
        result.current[1]('b');
      });
      expect(onChange).toHaveBeenCalledWith('b');
      expect(result.current[0]).toBe('a');

      rerender({ val: 'b' });
      expect(result.current[0]).toBe('b');
    });
  });

  describe('composeRefs', () => {
    it('forwards node to both RefObject and callback refs', () => {
      const objRef = createRef<HTMLDivElement>();
      const fnRef = vi.fn();
      const node = document.createElement('div');

      const merged = composeRefs(objRef, fnRef, undefined);
      merged(node);

      expect(objRef.current).toBe(node);
      expect(fnRef).toHaveBeenCalledWith(node);
    });
  });

  describe('useReducedMotion', () => {
    it('tracks prefers-color-scheme / reduced-motion changes via matchMedia', () => {
      let matches = false;
      const listeners = new Set<() => void>();
      const original = window.matchMedia;

      window.matchMedia = vi.fn().mockImplementation((query: string) => ({
        get matches() {
          return matches;
        },
        media: query,
        addEventListener: (_: string, cb: () => void) => listeners.add(cb),
        removeEventListener: (_: string, cb: () => void) => listeners.delete(cb),
      }));

      try {
        const { result } = renderHook(() => useReducedMotion());
        expect(result.current).toBe(false);

        act(() => {
          matches = true;
          listeners.forEach((cb) => cb());
        });
        expect(result.current).toBe(true);
      } finally {
        window.matchMedia = original;
      }
    });
  });

  describe('useInView', () => {
    it('updates visibility from IntersectionObserver and disconnects when once=true', () => {
      let observerCb: ((entries: IntersectionObserverEntry[]) => void) | null = null;
      const disconnect = vi.fn();
      const observe = vi.fn();
      const OriginalIO = globalThis.IntersectionObserver;

      globalThis.IntersectionObserver = class {
        constructor(cb: (entries: IntersectionObserverEntry[]) => void) {
          observerCb = cb;
        }
        observe = observe;
        disconnect = disconnect;
        unobserve = vi.fn();
        takeRecords = () => [];
        root = null;
        rootMargin = '';
        thresholds = [];
      } as unknown as typeof IntersectionObserver;

      try {
        const el = document.createElement('div');
        const ref = { current: el };
        const { result } = renderHook(() => useInView(ref, { once: true }));

        expect(observe).toHaveBeenCalledWith(el);
        expect(result.current).toBe(false);

        act(() => {
          observerCb?.([{ isIntersecting: true } as IntersectionObserverEntry]);
        });
        expect(result.current).toBe(true);
        expect(disconnect).toHaveBeenCalledTimes(1);
      } finally {
        globalThis.IntersectionObserver = OriginalIO;
      }
    });
  });

  describe('Portal', () => {
    it('renders children into document.body or a custom container', () => {
      const customTarget = document.createElement('div');
      document.body.appendChild(customTarget);

      const { unmount } = render(
        <Portal container={customTarget}>
          <span>Dentro del portal</span>
        </Portal>,
      );

      expect(customTarget).toContainElement(screen.getByText('Dentro del portal'));
      unmount();
      customTarget.remove();
    });
  });
});
