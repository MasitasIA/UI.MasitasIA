import React, { Component, type ComponentType, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '@masitasui/src/styles/tokens.css';
import * as MasitasUI from 'masitasui';
import { transformLiveCss } from './transform-live-css';

const params = new URLSearchParams(window.location.search);
const CHANNEL = params.get('channel') ?? '';

const REACT_HOOKS = {
  useState: React.useState,
  useEffect: React.useEffect,
  useLayoutEffect: React.useLayoutEffect,
  useMemo: React.useMemo,
  useRef: React.useRef,
  useCallback: React.useCallback,
  useReducer: React.useReducer,
  useContext: React.useContext,
  useId: React.useId,
  useTransition: React.useTransition,
  useDeferredValue: React.useDeferredValue,
  createContext: React.createContext,
  forwardRef: React.forwardRef,
  memo: React.memo,
  startTransition: React.startTransition,
  Fragment: React.Fragment,
  Children: React.Children,
  cloneElement: React.cloneElement,
  isValidElement: React.isValidElement,
};

interface RenderPayload {
  type: 'render';
  channel: string;
  runId: number;
  js: string;
  css: string;
  theme: 'light' | 'dark' | 'system';
  corners?: MasitasUI.CornerStyle;
  cornersScope?: MasitasUI.CornersScope;
  pxScale: string;
}

interface CssPayload {
  type: 'css';
  channel: string;
  css: string;
  pxScale: string;
}

function postToParent(payload: Record<string, unknown>) {
  if (!CHANNEL || window.parent === window) return;
  window.parent.postMessage({ ...payload, channel: CHANNEL }, '*');
}

class SandboxErrorBoundary extends Component<
  { runId: number; onError: (msg: string) => void; children: ReactNode },
  { error: string | null }
> {
  state: { error: string | null } = { error: null };

  static getDerivedStateFromError(err: Error) {
    return { error: err.message || String(err) };
  }

  componentDidUpdate(prevProps: { runId: number }) {
    if (prevProps.runId !== this.props.runId && this.state.error) {
      this.setState({ error: null });
    }
  }

  componentDidCatch(err: Error, _info: ErrorInfo) {
    this.props.onError(err.message || String(err));
  }

  render() {
    if (this.state.error) {
      return (
        <MasitasUI.Alert tone="danger" title="Error en tiempo de ejecución">
          <code>{this.state.error}</code>
        </MasitasUI.Alert>
      );
    }
    return this.props.children;
  }
}

let currentRunId = 0;

window.addEventListener('error', (event) => {
  postToParent({
    type: 'error',
    runId: currentRunId,
    message: event.message || 'Error inesperado en el sandbox.',
  });
});

window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason;
  postToParent({
    type: 'error',
    runId: currentRunId,
    message: reason instanceof Error ? reason.message : String(reason),
  });
});

const rootEl = document.getElementById('sandbox-root')!;
const root = createRoot(rootEl);

const baseStyleEl = document.createElement('style');
baseStyleEl.id = 'masitas-sandbox-base';
document.head.appendChild(baseStyleEl);

const styleEl = document.createElement('style');
styleEl.id = 'masitas-sandbox-css';
document.head.appendChild(styleEl);

function applyBasePxScale(pxScale: string) {
  baseStyleEl.textContent = pxScale ? `:root { --ms-px: ${pxScale}; }` : '';
}

function applyUserCss(css: string) {
  styleEl.textContent = transformLiveCss(css);
}

const FLOATING_SELECTOR =
  '[role="listbox"], [role="menu"], [role="dialog"]:not(dialog), .ms-combobox__listbox, .ms-datepicker__popover, .ms-popover__content, .ms-dropdown__menu';

let resizeRaf = 0;
function scheduleResizeMeasure() {
  if (resizeRaf) cancelAnimationFrame(resizeRaf);
  resizeRaf = requestAnimationFrame(() => {
    resizeRaf = 0;
    // Medimos únicamente el contenido de #sandbox-root (no document.body.scrollHeight)
    // para que el iframe pueda encogerse limpiamente al cerrar popovers/menús.
    const rootRect = rootEl.getBoundingClientRect();
    let maxBottom = Math.max(
      240,
      Math.ceil(rootRect.bottom + 16),
      Math.ceil(rootEl.scrollHeight + 16),
    );
    const floating = document.querySelectorAll<HTMLElement>(FLOATING_SELECTOR);
    for (const el of floating) {
      const rect = el.getBoundingClientRect();
      if (rect.height > 0) {
        maxBottom = Math.max(maxBottom, Math.ceil(rect.bottom + 24));
      }
    }
    postToParent({ type: 'resize', height: maxBottom });
  });
}

if (typeof ResizeObserver !== 'undefined') {
  const ro = new ResizeObserver(() => scheduleResizeMeasure());
  ro.observe(rootEl);
}

if (typeof MutationObserver !== 'undefined') {
  const mo = new MutationObserver(() => scheduleResizeMeasure());
  mo.observe(document.body, { childList: true, subtree: true });
}

function renderCompiled(payload: RenderPayload) {
  currentRunId = payload.runId;
  document.documentElement.setAttribute('data-theme', payload.theme);
  if (payload.corners && payload.corners !== 'sharp') {
    document.documentElement.setAttribute('data-corners', payload.corners);
  } else {
    document.documentElement.removeAttribute('data-corners');
  }
  if (payload.cornersScope === 'all') {
    document.documentElement.setAttribute('data-corners-scope', 'all');
  } else {
    document.documentElement.removeAttribute('data-corners-scope');
  }
  applyBasePxScale(payload.pxScale);
  applyUserCss(payload.css);

  try {
    const scopeKeys = [...Object.keys(REACT_HOOKS), ...Object.keys(MasitasUI)];
    const scopeVals = [...Object.values(REACT_HOOKS), ...Object.values(MasitasUI)];

    const factory = new Function(
      'React',
      ...scopeKeys,
      `"use strict";\n${payload.js}\nreturn typeof __LiveDefault !== 'undefined' ? __LiveDefault : null;`,
    );
    const LiveComp = factory(React, ...scopeVals) as ComponentType | null;
    if (typeof LiveComp !== 'function') {
      const msg =
        'Exportá un componente por defecto (`export default function Demo() { ... }`) o escribí JSX válido.';
      root.render(
        <MasitasUI.Alert tone="danger" title="Error de exportación">
          <code>{msg}</code>
        </MasitasUI.Alert>,
      );
      postToParent({ type: 'error', runId: payload.runId, message: msg });
      return;
    }

    root.render(
      <MasitasUI.MasitasProvider
        scope="local"
        defaultTheme={payload.theme}
        defaultCorners={payload.corners ?? 'sharp'}
        defaultCornersScope={payload.cornersScope ?? 'buttons'}
      >
        <MasitasUI.ToastProvider>
          <SandboxErrorBoundary
            runId={payload.runId}
            onError={(msg) => postToParent({ type: 'error', runId: payload.runId, message: msg })}
          >
            <LiveComp />
          </SandboxErrorBoundary>
        </MasitasUI.ToastProvider>
      </MasitasUI.MasitasProvider>,
    );

    // Usamos setTimeout(0) en lugar de depender solo de requestAnimationFrame
    // porque Chromium pausa rAF en iframes de origen opaco que están fuera del viewport inicial.
    window.setTimeout(() => {
      scheduleResizeMeasure();
      postToParent({ type: 'rendered', runId: payload.runId });
    }, 0);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    root.render(
      <MasitasUI.Alert tone="danger" title="Error de ejecución">
        <code>{msg}</code>
      </MasitasUI.Alert>,
    );
    postToParent({ type: 'error', runId: payload.runId, message: msg });
  }
}

window.addEventListener('message', (event) => {
  if (event.source !== window.parent) return;
  const data = event.data as
    Partial<RenderPayload> | Partial<CssPayload> | { type?: string; channel?: string } | null;
  if (!data || typeof data !== 'object' || data.channel !== CHANNEL) return;
  if (data.type === 'ping') {
    postToParent({ type: 'ready' });
    return;
  }
  if (data.type === 'css' && 'css' in data && typeof data.css === 'string') {
    if ('pxScale' in data && typeof data.pxScale === 'string') {
      applyBasePxScale(data.pxScale);
    }
    applyUserCss(data.css);
    scheduleResizeMeasure();
    return;
  }
  if (data.type === 'render' && 'js' in data && typeof data.js === 'string') {
    renderCompiled(data as RenderPayload);
  }
});

postToParent({ type: 'ready' });
