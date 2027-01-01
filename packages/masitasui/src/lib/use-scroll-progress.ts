'use client';

import { useEffect, useState, type RefObject } from 'react';

function findScrollParent(el: HTMLElement | null): HTMLElement | Window {
  if (typeof window === 'undefined' || !el) return window;
  let cur = el.parentElement;
  while (cur && cur !== document.body && cur !== document.documentElement) {
    const oy = getComputedStyle(cur).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && cur.scrollHeight > cur.clientHeight + 2) {
      return cur;
    }
    cur = cur.parentElement;
  }
  return window;
}

export type ScrollProgressStrategy = 'sticky' | 'viewport';

/**
 * Calcula un progreso continuo [0..1] a medida que el contenedor `hostRef`
 * avanza por el scroll respecto al viewport (window o ancestro scrolleable).
 * - `'sticky'`: recorre el tramo interno de un escenario sticky (con offset temprano de 64px).
 * - `'viewport'`: empieza en 0 apenas el elemento entra por abajo del viewport y llega a 1 al subir.
 */
export function useScrollProgress(
  hostRef: RefObject<HTMLElement | null>,
  stageRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  controlledProgress?: number,
  strategy: ScrollProgressStrategy = 'sticky',
): number {
  const [internal, setInternal] = useState(0);

  useEffect(() => {
    if (!enabled || controlledProgress !== undefined) return;
    const host = hostRef.current;
    if (!host || typeof window === 'undefined') return;

    const scrollTarget = findScrollParent(host);

    const update = () => {
      const hostRect = host.getBoundingClientRect();
      const viewportH =
        scrollTarget === window
          ? window.innerHeight
          : (scrollTarget as HTMLElement).getBoundingClientRect().height;
      const viewportTop =
        scrollTarget === window ? 0 : (scrollTarget as HTMLElement).getBoundingClientRect().top;

      if (strategy === 'viewport') {
        const relTop = hostRect.top - viewportTop;
        const start = viewportH * 0.96;
        const end = viewportH * 0.14;
        const next = (start - relTop) / Math.max(1, start - end);
        setInternal(Math.max(0, Math.min(1, next)));
        return;
      }

      const stageH = stageRef.current?.getBoundingClientRect().height || viewportH;
      const totalScrollable = Math.max(1, hostRect.height - stageH);
      const headerOffset = scrollTarget === window ? 64 : 0;
      const scrolled = viewportTop + headerOffset - hostRect.top;
      setInternal(Math.max(0, Math.min(1, scrolled / totalScrollable)));
    };

    update();
    scrollTarget.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      scrollTarget.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [controlledProgress, enabled, hostRef, stageRef, strategy]);

  if (controlledProgress !== undefined) {
    return Math.max(0, Math.min(1, controlledProgress));
  }
  return internal;
}

/**
 * Resuelve cualquier expresión de color CSS (incluyendo `var(--ms-*)` que internamente
 * usen `light-dark(...)` o `color-mix(...)`) a un string `rgb(...)` válido para Canvas 2D.
 */
export function resolveCanvasColor(
  el: HTMLElement | null,
  value: string | undefined,
  fallback: string,
): string {
  const raw = (value ?? fallback).trim();
  if (/^#|^rgb|^hsl/i.test(raw)) return raw;
  if (typeof window === 'undefined' || typeof document === 'undefined' || !el) return fallback;
  const probe = document.createElement('span');
  probe.style.position = 'absolute';
  probe.style.visibility = 'hidden';
  probe.style.pointerEvents = 'none';
  probe.style.color = raw;
  el.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  return resolved && /^rgb/i.test(resolved) ? resolved : fallback;
}

function isOpaqueColor(color: string | undefined | null): boolean {
  if (!color) return false;
  const c = color.trim().toLowerCase();
  if (!c || c === 'transparent' || c === 'rgba(0, 0, 0, 0)') return false;
  const rgbaMatch = c.match(/^rgba\([^,]+,[^,]+,[^,]+,\s*([0-9.]+)\)$/);
  if (rgbaMatch && Number(rgbaMatch[1]) === 0) return false;
  return true;
}

/**
 * Detecta el color de fondo real de una sección hermana (anterior o siguiente),
 * descendiendo hasta 3 niveles si el contenedor inmediato es transparente.
 */
export function detectSiblingBgColor(sibling: Element | null): string | null {
  if (typeof window === 'undefined' || !sibling) return null;
  const inspect = (node: Element | null, depth: number): string | null => {
    if (!node || depth > 3) return null;
    const bg = getComputedStyle(node).backgroundColor;
    if (isOpaqueColor(bg)) return bg;
    if (node.firstElementChild) {
      return inspect(node.firstElementChild, depth + 1);
    }
    return null;
  };
  return inspect(sibling, 0);
}
