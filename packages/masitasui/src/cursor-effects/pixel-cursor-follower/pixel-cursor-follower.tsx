'use client';

import { forwardRef, useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { composeRefs } from '../../lib/compose-refs';
import { cx } from '../../lib/cx';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import './pixel-cursor-follower.css';

export type CursorFollowerVariant = 'ring' | 'crosshair' | 'sprite' | 'dot';

export interface PixelCursorFollowerProps extends HTMLAttributes<HTMLDivElement> {
  /** `'container'` acota el seguidor al contenedor; `'global'` sigue al cursor en toda la ventana. */
  scope?: 'container' | 'global';
  /** Estilo visual pixel art del seguidor. */
  variant?: CursorFollowerVariant;
  /** Tamaño del indicador en px. */
  size?: number;
  /** Factor de suavizado/inercia (0.05 muy suave a 1 instantáneo). */
  lag?: number;
  /** Color CSS personalizado (admite `var(--ms-*)`). */
  color?: string;
  /** Factor de escala al pasar sobre enlaces o botones. */
  hoverScale?: number;
  /** Oculta el cursor nativo dentro del alcance (desactivado por defecto para mejor accesibilidad). */
  hideNativeCursor?: boolean;
  /** Permite activar el seguidor en pantallas táctiles. */
  enableOnTouch?: boolean;
  disabled?: boolean;
  children?: ReactNode;
}

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], input, select, textarea, summary';

export const PixelCursorFollower = forwardRef<HTMLDivElement, PixelCursorFollowerProps>(
  function PixelCursorFollower(
    {
      scope = 'container',
      variant = 'ring',
      size = 24,
      lag = 0.18,
      color = 'var(--ms-color-primary)',
      hoverScale = 1.35,
      hideNativeCursor = false,
      enableOnTouch = false,
      disabled = false,
      className,
      children,
      ...rest
    },
    forwardedRef,
  ) {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const indicatorRef = useRef<HTMLDivElement | null>(null);
    const reducedMotion = useReducedMotion();
    const [visible, setVisible] = useState(false);
    const [hovering, setHovering] = useState(false);

    useEffect(() => {
      if (disabled || reducedMotion || typeof window === 'undefined') return;
      if (!enableOnTouch && window.matchMedia?.('(pointer: coarse)').matches) return;

      const host = hostRef.current;
      if (scope === 'container' && !host) return;

      if (scope === 'global' && hideNativeCursor) {
        document.documentElement.classList.add('ms-cursor-follower--hide-native');
      }

      const targetPos = { x: -100, y: -100 };
      const currentPos = { x: -100, y: -100 };
      let initialized = false;
      let rafId = 0;
      const safeLag = Math.max(0.04, Math.min(1, lag));

      const tick = () => {
        currentPos.x += (targetPos.x - currentPos.x) * safeLag;
        currentPos.y += (targetPos.y - currentPos.y) * safeLag;

        const el = indicatorRef.current;
        if (el) {
          el.style.transform = `translate3d(${Math.round(currentPos.x)}px, ${Math.round(currentPos.y)}px, 0) translate(-50%, -50%)`;
        }

        const dx = Math.abs(targetPos.x - currentPos.x);
        const dy = Math.abs(targetPos.y - currentPos.y);
        if (dx > 0.3 || dy > 0.3) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = 0;
        }
      };

      const onMove = (e: PointerEvent) => {
        if (!enableOnTouch && e.pointerType === 'touch') return;
        let x = e.clientX;
        let y = e.clientY;
        if (scope === 'container' && host) {
          const rect = host.getBoundingClientRect();
          x -= rect.left;
          y -= rect.top;
        }
        targetPos.x = x;
        targetPos.y = y;
        if (!initialized) {
          currentPos.x = x;
          currentPos.y = y;
          initialized = true;
        }
        setVisible(true);

        const targetEl = e.target instanceof Element ? e.target : null;
        setHovering(Boolean(targetEl?.closest(INTERACTIVE_SELECTOR)));

        if (!rafId) {
          rafId = requestAnimationFrame(tick);
        }
      };

      const onLeave = () => {
        setVisible(false);
        setHovering(false);
      };

      const listenTarget: HTMLElement | Window = scope === 'global' ? window : host!;
      listenTarget.addEventListener('pointermove', onMove as EventListener, { passive: true });
      if (scope === 'container' && host) {
        host.addEventListener('pointerleave', onLeave);
      } else {
        document.addEventListener('pointerleave', onLeave);
      }

      return () => {
        listenTarget.removeEventListener('pointermove', onMove as EventListener);
        if (scope === 'container' && host) {
          host.removeEventListener('pointerleave', onLeave);
        } else {
          document.removeEventListener('pointerleave', onLeave);
        }
        if (scope === 'global' && hideNativeCursor) {
          document.documentElement.classList.remove('ms-cursor-follower--hide-native');
        }
        if (rafId) cancelAnimationFrame(rafId);
      };
    }, [disabled, enableOnTouch, hideNativeCursor, lag, reducedMotion, scope]);

    const indicatorStyle = {
      '--ms-cf-size': `${Math.max(8, size)}px`,
      '--ms-cf-color': color,
      '--ms-cf-hover-scale': String(hoverScale),
    } as CSSProperties;

    const indicator = (
      <div
        ref={indicatorRef}
        aria-hidden="true"
        className={cx(
          'ms-cursor-follower__indicator',
          `ms-cursor-follower__indicator--${variant}`,
          scope === 'global' && 'ms-cursor-follower__indicator--global',
          visible && !disabled && !reducedMotion && 'ms-cursor-follower__indicator--visible',
          hovering && 'ms-cursor-follower__indicator--hover',
        )}
        style={indicatorStyle}
      >
        <span className="ms-cursor-follower__inner" />
      </div>
    );

    if (scope === 'global') {
      return (
        <>
          {children}
          {indicator}
        </>
      );
    }

    return (
      <div
        ref={composeRefs(hostRef, forwardedRef)}
        className={cx(
          'ms-cursor-follower',
          hideNativeCursor && !disabled && !reducedMotion && 'ms-cursor-follower--hide-native',
          className,
        )}
        {...rest}
      >
        {indicator}
        <div className="ms-cursor-follower__content">{children}</div>
      </div>
    );
  },
);
