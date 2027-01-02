import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Alert, Badge, Button, Flex, PixelIcon, Select, useTheme } from 'masitasui';
import type { DocsCatalogItem } from '../generated/catalog';
import { useDocsSettings } from '../lib/docs-settings';
import { useCopyToClipboard } from '../lib/useCopyToClipboard';
import { validateLiveCss } from '../sandbox/transform-live-css';
import { CodeEditor } from './CodeEditor';

type TransformFn = (
  code: string,
  options: {
    transforms: Array<'typescript' | 'jsx'>;
    jsxRuntime: 'classic';
    jsxPragma: string;
    jsxFragmentPragma: string;
  },
) => { code: string };

type SandboxStatus = 'booting' | 'compiling' | 'running' | 'error' | 'resetting';

type ViewportPreset = 'fluid' | 'mobile' | 'tablet' | 'desktop' | 'custom';

const VIEWPORT_WIDTHS: Record<Exclude<ViewportPreset, 'fluid' | 'custom'>, number> = {
  mobile: 375,
  tablet: 768,
  desktop: 1280,
};

const EXECUTION_TIMEOUT_MS = 3500;
const COMPILE_DEBOUNCE_MS = 180;

function prepareSource(raw: string): string {
  // Quita imports de módulos y side-effect imports (`import './x.css';`)
  const withoutImports = raw
    .replace(/^\s*import\s+(?:type\s+)?[\s\S]*?\s+from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^\s*import\s+['"][^'"]+['"];?\s*$/gm, '');

  if (/export\s+default\s+function\s+[A-Za-z0-9_$]+/.test(withoutImports)) {
    return withoutImports.replace(
      /export\s+default\s+function\s+([A-Za-z0-9_$]+)/,
      'const __LiveDefault = function $1',
    );
  }
  if (/export\s+default\s+/.test(withoutImports)) {
    return withoutImports.replace(/export\s+default\s+/, 'const __LiveDefault = ');
  }
  // Soporte para `export function Demo() { ... }`
  const namedFn = withoutImports.match(/export\s+function\s+([A-Za-z0-9_$]+)/);
  if (namedFn) {
    return `${withoutImports.replace(/export\s+function\s+/, 'function ')}\nconst __LiveDefault = ${namedFn[1]};`;
  }
  return `const __LiveDefault = () => (${withoutImports.trim()});`;
}

function buildInitialCss(item: DocsCatalogItem): string {
  const varList =
    item.cssVars.length > 0
      ? `\n/* Variables propias de ${item.title}: ${item.cssVars.map((v) => v.name).join(', ')} */\n`
      : '';
  return `/* Editá cualquier valor para ver el cambio al instante */${varList}.live-scope {
  /* --ms-px: 3px; */
}
`;
}

function defaultValueForCssVar(varName: string): string {
  if (/(depth|width|size|radius|px|gap|pad)/.test(varName)) return '4px';
  if (/(fg|text|contrast)/.test(varName)) return '#ffffff';
  if (/(border)/.test(varName)) return '#6f3bbf';
  if (/(opacity)/.test(varName)) return '0.85';
  if (/(duration|speed)/.test(varName)) return '240ms';
  return '#6f3bbf';
}

function upsertScopedDecl(currentCss: string, prop: string, value: string): string {
  const declLine = `  ${prop}: ${value};`;
  const existingRe = new RegExp(
    `(^|\\n)\\s*${prop.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:[^;\\n]*;?`,
  );
  if (existingRe.test(currentCss)) {
    return currentCss.replace(existingRe, `$1${declLine}`);
  }
  const scopeMatch = currentCss.match(/\.live-scope\s*\{/);
  if (scopeMatch && scopeMatch.index !== undefined) {
    const insertAt = scopeMatch.index + scopeMatch[0].length;
    return `${currentCss.slice(0, insertAt)}\n${declLine}${currentCss.slice(insertAt)}`;
  }
  return `${currentCss.trimEnd()}\n\n.live-scope {\n${declLine}\n}\n`;
}

function createChannelId(baseId: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `ms-${baseId}-${rand}`;
}

export function LiveEditor({
  item,
  externalSeed,
}: {
  item: DocsCatalogItem;
  externalSeed?: { key: number; code: string | null };
}) {
  const { copy } = useCopyToClipboard();
  const { resolvedTheme, corners, cornersScope } = useTheme();
  const { pxScale } = useDocsSettings();
  const rawId = useId().replace(/:/g, '');
  const scopeId = `ms-live-${rawId}`;

  const [exampleIdx, setExampleIdx] = useState(0);
  const defaultExampleCode =
    item.examples[exampleIdx]?.code.trim() ??
    `import { ${item.api[0]?.name ?? item.title} } from 'masitasui';\n\nexport default function Demo() {\n  return <${item.api[0]?.name ?? item.title} />;\n}`;

  const [code, setCode] = useState(() => defaultExampleCode);
  const [debouncedCode, setDebouncedCode] = useState(() => defaultExampleCode);
  const [appliedSeedKey, setAppliedSeedKey] = useState(0);
  const [cssCode, setCssCode] = useState(() => buildInitialCss(item));
  const [activeTab, setActiveTab] = useState<'tsx' | 'css'>('tsx');
  const [previewTheme, setPreviewTheme] = useState<'inherit' | 'light' | 'dark'>('inherit');
  const [viewportPreset, setViewportPreset] = useState<ViewportPreset>('fluid');
  const [customWidth, setCustomWidth] = useState<number>(480);
  const [stackedLayout, setStackedLayout] = useState(false);

  const [transformFn, setTransformFn] = useState<TransformFn | null>(null);
  const [compilerError, setCompilerError] = useState<string | null>(null);

  const [sandboxEpoch, setSandboxEpoch] = useState(0);
  const [channelId, setChannelId] = useState(() => createChannelId(rawId));
  const [sandboxReady, setSandboxReady] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [lastCompletedKey, setLastCompletedKey] = useState<string | null>(null);
  const [runtimeError, setRuntimeError] = useState<{ key: string; message: string } | null>(null);
  const [iframeHeight, setIframeHeight] = useState(260);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const runCounterRef = useRef(0);
  const timeoutRef = useRef<number | null>(null);

  // Recibe código desde ComponentPlayground sin destruir el iframe ni perder el CSS en vivo
  if (
    externalSeed &&
    externalSeed.key > 0 &&
    externalSeed.key !== appliedSeedKey &&
    externalSeed.code
  ) {
    setAppliedSeedKey(externalSeed.key);
    setCode(externalSeed.code);
    setDebouncedCode(externalSeed.code);
    setActiveTab('tsx');
  }

  // Debounce en edición de TSX para evitar recompilar en cada tecla
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedCode(code);
    }, COMPILE_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [code]);

  useEffect(() => {
    let mounted = true;
    import('sucrase')
      .then((mod) => {
        if (mounted) setTransformFn(() => mod.transform as TransformFn);
      })
      .catch((err) => {
        if (mounted) {
          setCompilerError(
            `No se pudo cargar el compilador TSX: ${err instanceof Error ? err.message : String(err)}`,
          );
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const cssError = useMemo(() => validateLiveCss(cssCode), [cssCode]);

  const compiled = useMemo<{ js: string | null; error: string | null }>(() => {
    if (compilerError) return { js: null, error: compilerError };
    if (!transformFn) return { js: null, error: null };
    try {
      const prepared = prepareSource(debouncedCode);
      const { code: js } = transformFn(prepared, {
        transforms: ['typescript', 'jsx'],
        jsxRuntime: 'classic',
        jsxPragma: 'React.createElement',
        jsxFragmentPragma: 'React.Fragment',
      });
      return { js, error: null };
    } catch (err) {
      return {
        js: null,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }, [debouncedCode, compilerError, transformFn]);

  const effectiveTheme = previewTheme === 'inherit' ? resolvedTheme : previewTheme;
  const renderKey = `${sandboxEpoch}:${effectiveTheme}:${corners}:${cornersScope}:${debouncedCode}`;
  const renderKeyRef = useRef(renderKey);
  const cssCodeRef = useRef(cssCode);

  useEffect(() => {
    renderKeyRef.current = renderKey;
  }, [renderKey]);

  useEffect(() => {
    cssCodeRef.current = cssCode;
  }, [cssCode]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data as Record<string, unknown> | null;
      if (!data || typeof data !== 'object' || data.channel !== channelId) return;

      if (data.type === 'ready') {
        setSandboxReady(true);
        setIsResetting(false);
        return;
      }

      if (data.type === 'resize' && typeof data.height === 'number') {
        setIframeHeight(Math.min(720, Math.max(240, data.height)));
        return;
      }

      if (data.type === 'rendered' && data.runId === runCounterRef.current) {
        if (timeoutRef.current !== null) {
          window.clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        setRuntimeError(null);
        setLastCompletedKey(renderKeyRef.current);
        return;
      }

      if (data.type === 'error') {
        if (timeoutRef.current !== null) {
          window.clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        setRuntimeError({
          key: renderKeyRef.current,
          message: typeof data.message === 'string' ? data.message : 'Error de ejecución.',
        });
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [channelId]);

  useEffect(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (compiled.error || !sandboxReady || !compiled.js || !iframeRef.current?.contentWindow) {
      return;
    }

    const nextRunId = ++runCounterRef.current;
    const expectedKey = renderKey;

    iframeRef.current.contentWindow.postMessage(
      {
        type: 'render',
        channel: channelId,
        runId: nextRunId,
        js: compiled.js,
        css: cssCodeRef.current,
        theme: effectiveTheme,
        corners,
        cornersScope,
        pxScale,
      },
      '*',
    );

    timeoutRef.current = window.setTimeout(() => {
      if (runCounterRef.current === nextRunId) {
        setRuntimeError({
          key: expectedKey,
          message:
            'El código tardó demasiado en responder en el sandbox. Reiniciá el sandbox o revisá posibles bucles infinitos.',
        });
      }
    }, EXECUTION_TIMEOUT_MS);

    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [
    channelId,
    compiled.error,
    compiled.js,
    corners,
    cornersScope,
    effectiveTheme,
    pxScale,
    renderKey,
    sandboxReady,
  ]);

  // Actualización instantánea de CSS en vivo y `--ms-px` sin re-montar React en el sandbox
  useEffect(() => {
    if (!sandboxReady || !iframeRef.current?.contentWindow || cssError) return;
    iframeRef.current.contentWindow.postMessage(
      {
        type: 'css',
        channel: channelId,
        css: cssCode,
        pxScale,
      },
      '*',
    );
  }, [channelId, cssCode, cssError, pxScale, sandboxReady]);

  const activeError =
    compiled.error ??
    (activeTab === 'css' && cssError ? cssError : null) ??
    (runtimeError?.key === renderKey ? runtimeError.message : null);

  const status: SandboxStatus = isResetting
    ? 'resetting'
    : activeError
      ? 'error'
      : !sandboxReady
        ? 'booting'
        : lastCompletedKey === renderKey
          ? 'running'
          : 'compiling';

  const restartSandbox = () => {
    setIsResetting(true);
    setSandboxReady(false);
    setRuntimeError(null);
    setLastCompletedKey(null);
    setChannelId(createChannelId(rawId));
    setSandboxEpoch((n) => n + 1);
  };

  const handleReset = () => {
    setCode(defaultExampleCode);
    setDebouncedCode(defaultExampleCode);
    setCssCode(buildInitialCss(item));
    setViewportPreset('fluid');
    restartSandbox();
  };

  const handleCopy = () => {
    const text = activeTab === 'tsx' ? code : cssCode;
    void copy(text, {
      title: 'Código copiado',
      description: `${activeTab.toUpperCase()} copiado desde el editor en vivo.`,
    });
  };

  const statusMeta: Record<
    SandboxStatus,
    { label: string; tone: 'accent' | 'warning' | 'danger' | 'neutral' }
  > = {
    booting: { label: 'INICIANDO SANDBOX', tone: 'neutral' },
    compiling: { label: 'COMPILANDO', tone: 'warning' },
    running: { label: 'SANDBOX ACTIVO', tone: 'accent' },
    error: { label: 'ERROR', tone: 'danger' },
    resetting: { label: 'REINICIANDO', tone: 'warning' },
  };

  const activeStatus = statusMeta[status];
  const sandboxSrc = `${import.meta.env.BASE_URL}sandbox.html?channel=${encodeURIComponent(channelId)}`;

  const targetWidthPx: number | null =
    viewportPreset === 'fluid'
      ? null
      : viewportPreset === 'custom'
        ? Math.min(1440, Math.max(280, customWidth))
        : VIEWPORT_WIDTHS[viewportPreset];

  const isWideViewport = targetWidthPx !== null && targetWidthPx >= 768;

  return (
    <div className="docs-live">
      <div className="docs-live__bar">
        <Flex gap={2} align="center" wrap="wrap" role="group" aria-label="Modo del editor">
          <Badge tone={activeStatus.tone} dot>
            {activeStatus.label}
          </Badge>
          <Button
            size="sm"
            variant={activeTab === 'tsx' ? 'primary' : 'outline'}
            aria-pressed={activeTab === 'tsx'}
            onClick={() => setActiveTab('tsx')}
          >
            TSX / JSX
          </Button>
          <Button
            size="sm"
            variant={activeTab === 'css' ? 'primary' : 'outline'}
            aria-pressed={activeTab === 'css'}
            onClick={() => setActiveTab('css')}
          >
            CSS en vivo
          </Button>
          {item.examples.length > 1 && (
            <div style={{ width: 'min(210px, 100%)' }}>
              <Select
                size="sm"
                aria-label="Cargar ejemplo en el editor"
                value={String(exampleIdx)}
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  setExampleIdx(idx);
                  const next = item.examples[idx]?.code.trim();
                  if (next) {
                    setCode(next);
                    setDebouncedCode(next);
                  }
                }}
                options={item.examples.map((ex, i) => ({ value: String(i), label: ex.title }))}
              />
            </div>
          )}
        </Flex>

        <Flex gap={1} align="center" wrap="wrap">
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              setPreviewTheme((t) =>
                t === 'inherit' ? 'dark' : t === 'dark' ? 'light' : 'inherit',
              )
            }
          >
            Tema:{' '}
            {previewTheme === 'inherit' ? 'Auto' : previewTheme === 'dark' ? 'Oscuro' : 'Claro'}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            aria-pressed={stackedLayout || isWideViewport}
            onClick={() => setStackedLayout((v) => !v)}
          >
            {stackedLayout ? 'Lado a lado' : 'Apilar'}
          </Button>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<PixelIcon name="copy" size={13} />}
            onClick={handleCopy}
          >
            Copiar
          </Button>
          <Button size="sm" variant="ghost" onClick={restartSandbox}>
            Reiniciar
          </Button>
          <Button size="sm" variant="ghost" onClick={handleReset}>
            Restaurar
          </Button>
        </Flex>
      </div>

      {/* Barra de Responsive Preview */}
      <div className="docs-live__viewport-bar" role="group" aria-label="Vista previa responsive">
        <Flex gap={1} align="center" wrap="wrap">
          <span className="docs-live__css-tools-label">Viewport:</span>
          {(
            [
              { id: 'fluid', label: 'Fluido' },
              { id: 'mobile', label: 'Móvil (375px)' },
              { id: 'tablet', label: 'Tablet (768px)' },
              { id: 'desktop', label: 'Escritorio (1280px)' },
              { id: 'custom', label: 'Personalizado' },
            ] as const
          ).map((vp) => (
            <Button
              key={vp.id}
              size="sm"
              variant={viewportPreset === vp.id ? 'secondary' : 'ghost'}
              aria-pressed={viewportPreset === vp.id}
              onClick={() => setViewportPreset(vp.id)}
            >
              {vp.label}
            </Button>
          ))}
          {viewportPreset === 'custom' && (
            <label className="docs-live__custom-width">
              <span className="docs-live__sr">Ancho personalizado en píxeles</span>
              <input
                type="number"
                min={280}
                max={1440}
                step={10}
                value={customWidth}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (Number.isFinite(val)) setCustomWidth(val);
                }}
                aria-label="Ancho personalizado (px)"
                className="docs-live__width-input"
              />
              <span>px</span>
            </label>
          )}
        </Flex>
        <Badge tone="neutral">
          {targetWidthPx ? `${targetWidthPx}px × ${iframeHeight}px` : `100% × ${iframeHeight}px`}
        </Badge>
      </div>

      <div
        className={`docs-live__grid${stackedLayout || isWideViewport ? ' docs-live__grid--stacked' : ''}`}
      >
        <div className="docs-live__preview docs-live__preview--sandbox">
          {activeError && (
            <div className="docs-live__error-banner">
              <Alert
                tone="danger"
                title={
                  compiled.error
                    ? 'Error de compilación TSX'
                    : cssError
                      ? 'Error de sintaxis CSS'
                      : 'Error en sandbox'
                }
              >
                <code>{activeError}</code>
              </Alert>
            </div>
          )}
          <div
            className={`docs-live__viewport-stage${targetWidthPx ? ' docs-live__viewport-stage--framed' : ''}`}
          >
            <iframe
              key={sandboxEpoch}
              ref={iframeRef}
              title={`Vista previa aislada de ${item.title}`}
              src={sandboxSrc}
              sandbox="allow-scripts"
              className="docs-live__iframe"
              style={{
                height: iframeHeight,
                width: targetWidthPx ? `${targetWidthPx}px` : '100%',
              }}
              onLoad={() => {
                iframeRef.current?.contentWindow?.postMessage(
                  { type: 'ping', channel: channelId },
                  '*',
                );
              }}
            />
          </div>
        </div>

        <div className="docs-live__editor-pane">
          {activeTab === 'css' && (
            <div className="docs-live__css-tools">
              <span className="docs-live__css-tools-label">Probar rápido:</span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setCssCode((prev) => upsertScopedDecl(prev, '--ms-px', '4px'))}
              >
                Píxel 4px
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setCssCode((prev) => {
                    let next = upsertScopedDecl(prev, '--ms-color-primary', '#6f3bbf');
                    next = upsertScopedDecl(next, '--ms-color-primary-subtle', '#ede9fe');
                    next = upsertScopedDecl(next, '--ms-color-primary-text', '#4c1d95');
                    next = upsertScopedDecl(next, '--ms-color-border', '#4c1d95');
                    return next;
                  })
                }
              >
                Paleta violeta
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setCssCode((prev) => upsertScopedDecl(prev, 'background', '#1e1b2e'))
                }
              >
                Fondo oscuro
              </Button>
              {item.cssVars.slice(0, 3).map((v) => (
                <Button
                  key={v.name}
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    setCssCode((prev) =>
                      upsertScopedDecl(prev, v.name, defaultValueForCssVar(v.name)),
                    )
                  }
                >
                  + {v.name}
                </Button>
              ))}
            </div>
          )}
          <CodeEditor
            id={`${scopeId}-editor`}
            language={activeTab}
            ariaLabel={
              activeTab === 'tsx'
                ? 'Editor de código TSX en tiempo real'
                : 'Editor de CSS en tiempo real'
            }
            value={activeTab === 'tsx' ? code : cssCode}
            onChange={(val) => (activeTab === 'tsx' ? setCode(val) : setCssCode(val))}
          />
        </div>
      </div>
    </div>
  );
}
