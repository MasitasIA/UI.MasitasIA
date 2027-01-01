'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {
  isCornerStyle,
  type CornersScope,
  type CornerStyle,
} from '../../lib/corners';
import type { ThemeVars } from '../../lib/create-theme';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type { CornerStyle, CornersScope };

export interface ThemeContextValue {
  theme: ThemeMode;
  resolvedTheme: ResolvedTheme;
  systemTheme: ResolvedTheme;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  corners: CornerStyle;
  setCorners: (next: CornerStyle) => void;
  cornersScope: CornersScope;
  setCornersScope: (next: CornersScope) => void;
}

const THEME_CTX_KEY = Symbol.for('masitasui.ThemeContext');
const globalCtxStore = globalThis as Record<
  symbol,
  ReturnType<typeof createContext<ThemeContextValue | null>> | undefined
>;
const ThemeContext =
  globalCtxStore[THEME_CTX_KEY] ??
  (globalCtxStore[THEME_CTX_KEY] = createContext<ThemeContextValue | null>(null));

const DEFAULT_STORAGE_KEY = 'masitas-theme';
const DEFAULT_CORNERS_STORAGE_KEY = 'masitas-corners';
const DARK_MEDIA = '(prefers-color-scheme: dark)';

function readStoredCorners(storageKey: string, fallback: CornerStyle): CornerStyle {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (isCornerStyle(raw)) return raw;
  } catch {
    // ignore
  }
  return fallback;
}

function readSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia(DARK_MEDIA).matches ? 'dark' : 'light';
}

function readStoredTheme(storageKey: string, fallback: ThemeMode): ThemeMode {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw === 'light' || raw === 'dark') return raw;
  } catch {
    // Acceso bloqueado a localStorage: continuamos en memoria.
  }
  return fallback;
}

export interface MasitasProviderProps {
  children: ReactNode;
  /** Modo inicial cuando no hay preferencia guardada (`'system'` por defecto). */
  defaultTheme?: ThemeMode;
  /** Modo controlado desde afuera. */
  theme?: ThemeMode;
  onThemeChange?: (theme: ThemeMode) => void;
  /** Clave en `localStorage` (`null` desactiva la persistencia). */
  storageKey?: string | null;
  /** Geometría de esquinas por defecto (`'sharp'`, `'pixel'`, `'pixel-lg'`, `'pixel-xl'`, `'pill'` o `'circle'`). */
  defaultCorners?: CornerStyle;
  /** Geometría de esquinas controlada desde afuera. */
  corners?: CornerStyle;
  onCornersChange?: (corners: CornerStyle) => void;
  /** Clave en `localStorage` para persistir `corners` (`null` desactiva persistencia). */
  cornersStorageKey?: string | null;
  /** Alcance global de `corners`: `'buttons'` (por defecto) o `'all'` (extiende a tarjetas, formularios, overlays y Pixel Art). */
  defaultCornersScope?: CornersScope;
  /** Alcance controlado de `corners`. */
  cornersScope?: CornersScope;
  onCornersScopeChange?: (scope: CornersScope) => void;
  /** `'document'` sincroniza `<html>` y `<meta name="color-scheme">`; `'local'` envuelve un subárbol. */
  scope?: 'document' | 'local';
  /** Variables CSS generadas con `createTheme()`. */
  customTheme?: ThemeVars;
  className?: string;
}

export function MasitasProvider({
  children,
  defaultTheme = 'system',
  theme: controlledTheme,
  onThemeChange,
  storageKey = DEFAULT_STORAGE_KEY,
  defaultCorners = 'sharp',
  corners: controlledCorners,
  onCornersChange,
  cornersStorageKey = DEFAULT_CORNERS_STORAGE_KEY,
  defaultCornersScope = 'buttons',
  cornersScope: controlledCornersScope,
  onCornersScopeChange,
  scope = 'document',
  customTheme,
  className,
}: MasitasProviderProps) {
  const [uncontrolled, setUncontrolled] = useState<ThemeMode>(() =>
    storageKey && scope === 'document' ? readStoredTheme(storageKey, defaultTheme) : defaultTheme,
  );
  const [uncontrolledCorners, setUncontrolledCorners] = useState<CornerStyle>(() =>
    cornersStorageKey && scope === 'document'
      ? readStoredCorners(cornersStorageKey, defaultCorners)
      : defaultCorners,
  );
  const [uncontrolledScope, setUncontrolledScope] = useState<CornersScope>(defaultCornersScope);
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(readSystemTheme);

  const theme = controlledTheme ?? uncontrolled;
  const resolvedTheme: ResolvedTheme = theme === 'system' ? systemTheme : theme;
  const corners = controlledCorners ?? uncontrolledCorners;
  const cornersScope = controlledCornersScope ?? uncontrolledScope;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia(DARK_MEDIA);
    const handleChange = () => setSystemTheme(media.matches ? 'dark' : 'light');
    handleChange();
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (!storageKey || scope !== 'document' || typeof window === 'undefined') return;
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return;
      const next: ThemeMode =
        event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : 'system';
      if (controlledTheme === undefined) setUncontrolled(next);
      onThemeChange?.(next);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [controlledTheme, onThemeChange, scope, storageKey]);

  useEffect(() => {
    if (scope !== 'document' || typeof document === 'undefined') return;
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    if (corners === 'sharp') {
      root.removeAttribute('data-corners');
    } else {
      root.setAttribute('data-corners', corners);
    }
    if (cornersScope === 'all') {
      root.setAttribute('data-corners-scope', 'all');
    } else {
      root.removeAttribute('data-corners-scope');
    }
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', theme === 'system' ? 'light dark' : theme);
    }
    if (customTheme) {
      const entries = Object.entries(customTheme);
      for (const [key, value] of entries) root.style.setProperty(key, value);
      return () => {
        for (const [key] of entries) root.style.removeProperty(key);
      };
    }
    return undefined;
  }, [corners, cornersScope, customTheme, scope, theme]);

  const setTheme = useCallback(
    (next: ThemeMode) => {
      if (controlledTheme === undefined) setUncontrolled(next);
      if (storageKey && scope === 'document' && typeof window !== 'undefined') {
        try {
          if (next === 'system') window.localStorage.removeItem(storageKey);
          else window.localStorage.setItem(storageKey, next);
        } catch {
          // Ignorar errores de almacenamiento restringido.
        }
      }
      onThemeChange?.(next);
    },
    [controlledTheme, onThemeChange, scope, storageKey],
  );

  const setCorners = useCallback(
    (next: CornerStyle) => {
      if (controlledCorners === undefined) setUncontrolledCorners(next);
      if (cornersStorageKey && scope === 'document' && typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(cornersStorageKey, next);
        } catch {
          // Ignorar errores de almacenamiento restringido.
        }
      }
      onCornersChange?.(next);
    },
    [controlledCorners, cornersStorageKey, onCornersChange, scope],
  );

  const setCornersScope = useCallback(
    (next: CornersScope) => {
      if (controlledCornersScope === undefined) setUncontrolledScope(next);
      onCornersScopeChange?.(next);
    },
    [controlledCornersScope, onCornersScopeChange],
  );

  const toggleTheme = useCallback(() => {
    const target: ResolvedTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
    setTheme(target === systemTheme ? 'system' : target);
  }, [resolvedTheme, setTheme, systemTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      systemTheme,
      setTheme,
      toggleTheme,
      corners,
      setCorners,
      cornersScope,
      setCornersScope,
    }),
    [
      corners,
      cornersScope,
      resolvedTheme,
      setCorners,
      setCornersScope,
      setTheme,
      systemTheme,
      theme,
      toggleTheme,
    ],
  );

  if (scope === 'local') {
    return (
      <ThemeContext.Provider value={value}>
        <div
          data-theme={theme}
          data-corners={corners === 'sharp' ? undefined : corners}
          data-corners-scope={cornersScope === 'all' ? 'all' : undefined}
          className={className}
          style={customTheme as CSSProperties | undefined}
        >
          {children}
        </div>
      </ThemeContext.Provider>
    );
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export { MasitasProvider as ThemeProvider };

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme debe usarse dentro de <MasitasProvider>.');
  }
  return ctx;
}
