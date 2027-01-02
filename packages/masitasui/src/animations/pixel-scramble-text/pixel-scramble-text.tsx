'use client';

import { forwardRef, useCallback, useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { composeRefs } from '../../lib/compose-refs';
import { cx } from '../../lib/cx';
import { useInView } from '../../lib/use-in-view';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import './pixel-scramble-text.css';

export type ScrambleTrigger = 'mount' | 'inView' | 'hover';

export interface PixelScrambleTextProps extends HTMLAttributes<HTMLSpanElement> {
  /** Texto final que se decodifica paso a paso. */
  text: string;
  /** Conjunto de caracteres aleatorios usados durante la decodificación. */
  charset?: string;
  /** Intervalo entre pasos en milisegundos. */
  speed?: number;
  /** Cuándo se dispara la animación. */
  trigger?: ScrambleTrigger;
  /** Callback al completar la decodificación. */
  onComplete?: () => void;
}

const DEFAULT_CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@%*+';

export const PixelScrambleText = forwardRef<HTMLSpanElement, PixelScrambleTextProps>(
  function PixelScrambleText(
    {
      text,
      charset = DEFAULT_CHARSET,
      speed = 36,
      trigger = 'inView',
      onComplete,
      className,
      onMouseEnter,
      onFocus,
      ...rest
    },
    forwardedRef,
  ) {
    const hostRef = useRef<HTMLSpanElement | null>(null);
    const inView = useInView(hostRef, { once: true });
    const reducedMotion = useReducedMotion();
    const [display, setDisplay] = useState(text);
    const timerRef = useRef<number | null>(null);

    const runScramble = useCallback(() => {
      if (reducedMotion || typeof window === 'undefined' || text.length === 0) {
        setDisplay(text);
        return;
      }
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }

      let revealed = 0;
      const safeCharset = charset.length > 0 ? charset : DEFAULT_CHARSET;
      const safeSpeed = Math.max(16, Math.min(200, speed));

      timerRef.current = window.setInterval(() => {
        revealed += 1;
        let next = '';
        for (let i = 0; i < text.length; i++) {
          const ch = text[i]!;
          if (ch === ' ' || i < revealed) {
            next += ch;
          } else {
            next += safeCharset[Math.floor(Math.random() * safeCharset.length)]!;
          }
        }
        setDisplay(next);

        if (revealed >= text.length) {
          if (timerRef.current !== null) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
          setDisplay(text);
          onComplete?.();
        }
      }, safeSpeed);
    }, [charset, onComplete, reducedMotion, speed, text]);

    useEffect(() => {
      if (trigger === 'mount' || (trigger === 'inView' && inView)) {
        const startId = window.setTimeout(() => runScramble(), 0);
        return () => {
          window.clearTimeout(startId);
          if (timerRef.current !== null) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
        };
      }
      return () => {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
      };
    }, [inView, runScramble, trigger]);

    return (
      <span
        ref={composeRefs(hostRef, forwardedRef)}
        className={cx('ms-scramble', trigger === 'hover' && 'ms-scramble--interactive', className)}
        onMouseEnter={(e) => {
          onMouseEnter?.(e);
          if (trigger === 'hover') runScramble();
        }}
        onFocus={(e) => {
          onFocus?.(e);
          if (trigger === 'hover') runScramble();
        }}
        {...rest}
      >
        <span className="ms-scramble__sr">{text}</span>
        <span aria-hidden="true">{reducedMotion ? text : display}</span>
      </span>
    );
  },
);
