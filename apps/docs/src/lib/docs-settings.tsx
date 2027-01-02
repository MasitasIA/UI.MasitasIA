import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { createTheme, type ThemeOptions, type ThemeVars } from 'masitasui';
import masitasConfig from '@masitasui/config';

export interface DocsCustomThemeState {
  enabled: boolean;
  presetId: string;
  primaryLight: string;
  primaryDark: string;
  secondaryLight: string;
  secondaryDark: string;
  accentLight: string;
  accentDark: string;
  bgLight: string;
  bgDark: string;
  surfaceLight: string;
  surfaceDark: string;
  textLight: string;
  textDark: string;
  borderLight: string;
  borderDark: string;
  px: number;
  borderWidth: number;
  spacingScale: number;
  shadowOffset: number;
  displayFont: string;
  bodyFont: string;
}

export const DEFAULT_CUSTOM_THEME: DocsCustomThemeState = {
  enabled: false,
  presetId: 'masitas',
  primaryLight: '#c92a4b',
  primaryDark: '#ff5c7a',
  secondaryLight: '#e39539',
  secondaryDark: '#f2b35e',
  accentLight: '#2dbe8c',
  accentDark: '#55d6a6',
  bgLight: '#fffbf3',
  bgDark: '#17100d',
  surfaceLight: '#fffdf8',
  surfaceDark: '#221813',
  textLight: '#1e110c',
  textDark: '#fff4de',
  borderLight: '#2f1b14',
  borderDark: '#7f6b4f',
  px: 2,
  borderWidth: 2,
  spacingScale: 1,
  shadowOffset: 2,
  displayFont: masitasConfig.tokens.scales.font.display,
  bodyFont: masitasConfig.tokens.scales.font.body,
};

const STORAGE_KEY = 'masitas-docs-custom-theme-v1';

function loadSavedTheme(): DocsCustomThemeState {
  if (typeof window === 'undefined') return DEFAULT_CUSTOM_THEME;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CUSTOM_THEME;
    const parsed = JSON.parse(raw) as Partial<DocsCustomThemeState>;
    return { ...DEFAULT_CUSTOM_THEME, ...parsed };
  } catch {
    return DEFAULT_CUSTOM_THEME;
  }
}

export function buildThemeOptionsFromState(state: DocsCustomThemeState): ThemeOptions {
  const shadowPx = Math.max(0, state.shadowOffset);
  return {
    colors: {
      primary: [state.primaryLight, state.primaryDark],
      secondary: [state.secondaryLight, state.secondaryDark],
      accent: [state.accentLight, state.accentDark],
      bg: [state.bgLight, state.bgDark],
      surface: [state.surfaceLight, state.surfaceDark],
      text: [state.textLight, state.textDark],
      border: [state.borderLight, state.borderDark],
    },
    px: state.px,
    borderWidth: state.borderWidth,
    spacing: state.spacingScale !== 1 ? state.spacingScale : undefined,
    fonts: {
      display: state.displayFont,
      body: state.bodyFont,
    },
    shadows:
      shadowPx === 0
        ? { sm: 'none', md: 'none', lg: 'none' }
        : {
            sm: `${Math.max(1, Math.round(shadowPx * 0.5))}px ${Math.max(1, Math.round(shadowPx * 0.5))}px 0 0 var(--ms-color-shadow)`,
            md: `${shadowPx}px ${shadowPx}px 0 0 var(--ms-color-shadow)`,
            lg: `${shadowPx * 2}px ${shadowPx * 2}px 0 0 var(--ms-color-shadow)`,
          },
  };
}

interface DocsSettingsContextValue {
  pxScale: string;
  setPxScale: (val: string) => void;
  customThemeState: DocsCustomThemeState;
  setCustomThemeState: (
    next: DocsCustomThemeState | ((prev: DocsCustomThemeState) => DocsCustomThemeState),
  ) => void;
  resetCustomTheme: () => void;
  activeRootThemeVars: ThemeVars;
}

const DocsSettingsContext = createContext<DocsSettingsContextValue | null>(null);

export function DocsSettingsProvider({ children }: { children: ReactNode }) {
  const [pxScale, setPxScale] = useState<string>(masitasConfig.ui.defaultPixelSize);
  const [customThemeState, setCustomThemeRaw] = useState<DocsCustomThemeState>(loadSavedTheme);

  const setCustomThemeState = useCallback(
    (next: DocsCustomThemeState | ((prev: DocsCustomThemeState) => DocsCustomThemeState)) => {
      setCustomThemeRaw((prev) => {
        const resolved = typeof next === 'function' ? next(prev) : next;
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(resolved));
        } catch {
          // ignore storage quota / private mode errors
        }
        return resolved;
      });
    },
    [],
  );

  const resetCustomTheme = useCallback(() => {
    setCustomThemeState(DEFAULT_CUSTOM_THEME);
    setPxScale(masitasConfig.ui.defaultPixelSize);
  }, [setCustomThemeState]);

  const activeRootThemeVars = useMemo<ThemeVars>(() => {
    if (customThemeState.enabled) {
      return createTheme(buildThemeOptionsFromState(customThemeState));
    }
    return createTheme({ px: pxScale });
  }, [customThemeState, pxScale]);

  const value = useMemo<DocsSettingsContextValue>(
    () => ({
      pxScale: customThemeState.enabled ? `${customThemeState.px}px` : pxScale,
      setPxScale,
      customThemeState,
      setCustomThemeState,
      resetCustomTheme,
      activeRootThemeVars,
    }),
    [activeRootThemeVars, customThemeState, pxScale, resetCustomTheme, setCustomThemeState],
  );

  return <DocsSettingsContext.Provider value={value}>{children}</DocsSettingsContext.Provider>;
}

export function useDocsSettings(): DocsSettingsContextValue {
  const ctx = useContext(DocsSettingsContext);
  if (!ctx) {
    throw new Error('useDocsSettings debe usarse dentro de <DocsSettingsProvider>.');
  }
  return ctx;
}
