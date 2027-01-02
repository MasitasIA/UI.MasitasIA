'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx';
import { Portal } from '../../lib/portal';
import { Alert, type AlertTone } from '../alert/alert';
import './toast.css';

export interface ToastInput {
  id?: string;
  title?: ReactNode;
  description?: ReactNode;
  tone?: AlertTone;
  /** Duración en ms antes de cerrarse solo (`0` mantiene visible hasta cerrarlo). */
  duration?: number;
}

export interface ToastEntry extends ToastInput {
  id: string;
}

export interface ToastContextValue {
  toasts: ToastEntry[];
  toast: (item: ToastInput) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export interface ToastProviderProps {
  children: ReactNode;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  maxVisible?: number;
}

export function ToastProvider({
  children,
  position = 'bottom-right',
  maxVisible = 4,
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const seqRef = useRef(0);
  const timersRef = useRef(new Map<string, number>());

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined && typeof window !== 'undefined') {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clear = useCallback(() => {
    if (typeof window !== 'undefined') {
      for (const timer of timersRef.current.values()) window.clearTimeout(timer);
    }
    timersRef.current.clear();
    setToasts([]);
  }, []);

  const toast = useCallback(
    (input: ToastInput) => {
      seqRef.current += 1;
      const id = input.id ?? `ms-toast-${seqRef.current}`;
      const duration = input.duration ?? 4000;
      const entry: ToastEntry = { ...input, id };
      const limit = Math.max(1, maxVisible);
      setToasts((prev) => {
        const keepCount = Math.max(0, limit - 1);
        const evicted = keepCount === 0 ? prev : prev.slice(0, Math.max(0, prev.length - keepCount));
        if (typeof window !== 'undefined') {
          for (const old of evicted) {
            const oldTimer = timersRef.current.get(old.id);
            if (oldTimer !== undefined) {
              window.clearTimeout(oldTimer);
              timersRef.current.delete(old.id);
            }
          }
        }
        const kept = keepCount === 0 ? [] : prev.slice(-keepCount);
        return [...kept, entry];
      });

      if (duration > 0 && typeof window !== 'undefined') {
        const handle = window.setTimeout(() => dismiss(id), duration);
        timersRef.current.set(id, handle);
      }
      return id;
    },
    [dismiss, maxVisible],
  );

  useEffect(() => clear, [clear]);

  const ctx = useMemo<ToastContextValue>(
    () => ({ toasts, toast, dismiss, clear }),
    [clear, dismiss, toast, toasts],
  );

  return (
    <ToastContext.Provider value={ctx}>
      {children}
      <Portal>
        <div
          className={cx('ms-toast-viewport', `ms-toast-viewport--${position}`)}
          role="region"
          aria-label="Notificaciones"
          aria-live="polite"
        >
          {toasts.map((item) => (
            <div key={item.id} className="ms-toast-item">
              <Alert
                tone={item.tone ?? 'info'}
                title={item.title}
                role="status"
                onDismiss={() => dismiss(item.id)}
              >
                {item.description}
              </Alert>
            </div>
          ))}
        </div>
      </Portal>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast debe usarse dentro de <ToastProvider>.');
  }
  return ctx;
}
