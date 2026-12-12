import React, {
  Component,
  useEffect,
  useId,
  useMemo,
  useState,
  type ComponentType,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import * as MasitasUI from 'masitasui';
import { Alert, Badge, Button, Flex, MasitasProvider, PixelIcon, Select, useToast } from 'masitasui';
import type { DocsCatalogItem } from '../generated/catalog';

interface BoundaryProps {
  resetKey: string;
  children: ReactNode;
}

interface BoundaryState {
  error: string | null;
}

class LiveErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error: error.message || String(error) };
  }

  componentDidUpdate(prevProps: BoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // El error ya se muestra en el panel del editor en vivo.
  }

  render() {
    if (this.state.error) {
      return (
        <Alert tone="danger" title="Error en tiempo de ejecución">
          <code>{this.state.error}</code>
        </Alert>
      );
    }
    return this.props.children;
  }
}

type TransformFn = (
  code: string,
  options: {
    transforms: Array<'typescript' | 'jsx'>;
    jsxRuntime: 'classic';
    jsxPragma: string;
    jsxFragmentPragma: string;
  },
) => { code: string };

const REACT_HOOKS = {
  useState: React.useState,
  useEffect: React.useEffect,
  useMemo: React.useMemo,
  useRef: React.useRef,
  useCallback: React.useCallback,
  useId: React.useId,
  Fragment: React.Fragment,
};

function prepareSource(raw: string): string {
  // Quitamos imports (React y MasitasUI se inyectan en el scope del sandbox)
  const withoutImports = raw.replace(
    /^\s*import\s+(?:type\s+)?[\s\S]*?\s+from\s+['"][^'"]+['"];?\s*$/gm,
    '',
  );

  // Convertimos `export default function Foo` o `export default ...` en `const __LiveDefault = ...`
  if (/export\s+default\s+function\s+[A-Za-z0-9_$]+/.test(withoutImports)) {
    return withoutImports.replace(
      /export\s+default\s+function\s+([A-Za-z0-9_$]+)/,
      'const __LiveDefault = function $1',
    );
  }
  if (/export\s+default\s+/.test(withoutImports)) {
    return withoutImports.replace(/export\s+default\s+/, 'const __LiveDefault = ');
  }
  // Si el usuario pegó JSX suelto (p. ej. `<Button>Hola</Button>`), lo envolvemos en un componente
  return `const __LiveDefault = () => (${withoutImports.trim()});`;
}

function buildInitialCss(item: DocsCatalogItem): string {
  const varHints =
    item.cssVars.length > 0
      ? item.cssVars.map((v) => `  /* ${v.name}: ...;  ${v.description} */`).join('\n')
      : '  /* --ms-px: 3px; */\n  /* --ms-color-primary: #6f3bbf; */';
  return `/* Editá estilos o variables CSS en tiempo real para este preview */\n.live-scope {\n${varHints}\n}\n`;
}

function scopeCss(css: string, scopeId: string): string {
  return css.replace(/\.live-scope\b/g, `#${scopeId}`);
}

export function LiveEditor({
  item,
  initialOverride,
}: {
  item: DocsCatalogItem;
  initialOverride?: string | null;
}) {
  const { toast } = useToast();
  const rawId = useId().replace(/:/g, '');
  const scopeId = `ms-live-${rawId}`;

  const [exampleIdx, setExampleIdx] = useState(0);
  const defaultExampleCode =
    item.examples[exampleIdx]?.code.trim() ??
    `import { ${item.api[0]?.name ?? item.title} } from 'masitasui';\n\nexport default function Demo() {\n  return <${item.api[0]?.name ?? item.title} />;\n}`;

  const [code, setCode] = useState(() => initialOverride?.trim() || defaultExampleCode);
  const [cssCode, setCssCode] = useState(() => buildInitialCss(item));
  const [activeTab, setActiveTab] = useState<'tsx' | 'css'>('tsx');
  const [previewTheme, setPreviewTheme] = useState<'inherit' | 'light' | 'dark'>('inherit');
  const [transformFn, setTransformFn] = useState<TransformFn | null>(null);

  useEffect(() => {
    let mounted = true;
    import('sucrase').then((mod) => {
      if (mounted) setTransformFn(() => mod.transform as TransformFn);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const compiled = useMemo<{
    Component: ComponentType | null;
    error: string | null;
  }>(() => {
    if (!transformFn) return { Component: null, error: null };
    try {
      const prepared = prepareSource(code);
      const { code: js } = transformFn(prepared, {
        transforms: ['typescript', 'jsx'],
        jsxRuntime: 'classic',
        jsxPragma: 'React.createElement',
        jsxFragmentPragma: 'React.Fragment',
      });

      const scopeKeys = [...Object.keys(REACT_HOOKS), ...Object.keys(MasitasUI)];
      const scopeVals = [...Object.values(REACT_HOOKS), ...Object.values(MasitasUI)];

      const factory = new Function(
        'React',
        ...scopeKeys,
        `"use strict";\n${js}\nreturn typeof __LiveDefault !== 'undefined' ? __LiveDefault : null;`,
      );
      const result = factory(React, ...scopeVals) as ComponentType | null;
      if (typeof result !== 'function') {
        return {
          Component: null,
          error: 'Exportá un componente por defecto (`export default function Demo() { ... }`) o escribí JSX válido.',
        };
      }
      return { Component: result, error: null };
    } catch (err) {
      return {
        Component: null,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }, [code, transformFn]);

  const handleReset = () => {
    setCode(defaultExampleCode);
    setCssCode(buildInitialCss(item));
  };

  const handleCopy = async () => {
    const text = activeTab === 'tsx' ? code : cssCode;
    try {
      await navigator.clipboard.writeText(text);
      toast({
        tone: 'success',
        title: 'Código copiado',
        description: `${activeTab.toUpperCase()} copiado desde el editor en vivo.`,
        duration: 2000,
      });
    } catch {
      // ignore
    }
  };

  const LiveComp = compiled.Component;
  const scopedStyle = scopeCss(cssCode, scopeId);

  const previewNode = (
    <div id={scopeId} className="docs-live__stage-inner">
      <style>{scopedStyle}</style>
      {compiled.error ? (
        <Alert tone="danger" title="Error de sintaxis">
          <code>{compiled.error}</code>
        </Alert>
      ) : LiveComp ? (
        <LiveErrorBoundary resetKey={code}>
          <LiveComp />
        </LiveErrorBoundary>
      ) : (
        <span style={{ fontSize: 13, color: 'var(--ms-color-text-muted)' }}>
          Cargando compilador en vivo…
        </span>
      )}
    </div>
  );

  return (
    <div className="docs-live">
      <div className="docs-live__bar">
        <Flex gap={2} align="center" wrap="wrap">
          <Badge tone="accent" dot>
            EN VIVO
          </Badge>
          <Button
            size="sm"
            variant={activeTab === 'tsx' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('tsx')}
          >
            TSX / JSX
          </Button>
          <Button
            size="sm"
            variant={activeTab === 'css' ? 'primary' : 'outline'}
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
                  if (next) setCode(next);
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
              setPreviewTheme((t) => (t === 'inherit' ? 'dark' : t === 'dark' ? 'light' : 'inherit'))
            }
          >
            Tema: {previewTheme === 'inherit' ? 'Auto' : previewTheme === 'dark' ? 'Oscuro' : 'Claro'}
          </Button>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<PixelIcon name="copy" size={13} />}
            onClick={handleCopy}
          >
            Copiar
          </Button>
          <Button size="sm" variant="ghost" onClick={handleReset}>
            Restaurar
          </Button>
        </Flex>
      </div>

      <div className="docs-live__grid">
        <div className="docs-live__preview">
          {previewTheme === 'inherit' ? (
            previewNode
          ) : (
            <MasitasProvider scope="local" theme={previewTheme} className="docs-live__theme-box">
              {previewNode}
            </MasitasProvider>
          )}
        </div>

        <div className="docs-live__editor-pane">
          <label htmlFor={`${scopeId}-editor`} className="docs-live__sr">
            {activeTab === 'tsx' ? 'Editor de código TSX en tiempo real' : 'Editor de CSS en tiempo real'}
          </label>
          <textarea
            id={`${scopeId}-editor`}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            value={activeTab === 'tsx' ? code : cssCode}
            onChange={(e) =>
              activeTab === 'tsx' ? setCode(e.target.value) : setCssCode(e.target.value)
            }
            className="docs-live__textarea"
          />
        </div>
      </div>
    </div>
  );
}
