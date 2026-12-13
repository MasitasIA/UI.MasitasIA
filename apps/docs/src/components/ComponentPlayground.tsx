import { useEffect, useMemo, useState, type ComponentType, type ReactNode } from 'react';
import {
  AccordionItem,
  Badge,
  BentoItem,
  Button,
  DropdownItem,
  FormField,
  Input,
  PixelBarChart,
  PixelIcon,
  Radio,
  Select,
  SidebarItem,
  SidebarSection,
  Slider,
  Spinner,
  Switch,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from 'masitasui';
import masitasConfig from '@masitasui/config';
import type { DocsCatalogItem } from '../generated/catalog';
import { CodeBlock } from './CodeBlock';

const SAMPLE_HEATMAP = Array.from({ length: 36 }, (_, i) => ({
  label: `Día ${i + 1}`,
  value: ((i * 7 + 3) % 11) * (i % 4 === 0 ? 0 : 1),
}));

const SAMPLE_CHART = [
  { label: 'Lun', value: 42 },
  { label: 'Mar', value: 68 },
  { label: 'Mié', value: 55 },
  { label: 'Jue', value: 91 },
];

const SAMPLE_SPRITE_FRAMES = [
  [
    '...#####...',
    '.#CCCCCC#..',
    '#CC#CC#CC#.',
    '#CCCCCCCC#.',
    '#C##CCC#C#.',
    '#CCRRRRCC#.',
    '.#CCCCCC#..',
    '...#####...',
  ],
  [
    '...........',
    '...#####...',
    '.#CCCCCC#..',
    '#CC#CC#CC#.',
    '#CCCCCCCC#.',
    '#C##CCC#C#.',
    '#CCRRRRCC#.',
    '.########..',
  ],
];

const SAMPLE_SPRITE_COLORS = {
  '#': 'var(--ms-color-border)',
  C: 'var(--ms-color-secondary)',
  R: 'var(--ms-color-primary)',
};

const SAMPLE_BOX_STYLE = {
  padding: '8px 12px',
  border: 'var(--ms-border-width) solid var(--ms-color-border)',
  background: 'var(--ms-color-surface)',
  fontFamily: 'var(--ms-font-display)',
  fontSize: 12,
};

function buildExtraProps(
  itemName: string,
  values: Record<string, string | number | boolean>,
  page: number,
  setPage: (p: number) => void,
): { extraProps: Record<string, unknown>; fallbackChildren?: ReactNode } {
  switch (itemName) {
    case 'icon-button':
      return { extraProps: { icon: <PixelIcon name="heart" size={16} /> } };
    case 'select':
      return {
        extraProps: {
          'aria-label': 'Selector de ejemplo',
          options: [
            { value: 'casual', label: 'Casual' },
            { value: 'normal', label: 'Normal' },
            { value: 'hardcore', label: 'Hardcore' },
          ],
        },
      };
    case 'tooltip':
      return {
        extraProps: {},
        fallbackChildren: (
          <Button variant="outline" size="sm">
            Pasá el cursor o enfocá
          </Button>
        ),
      };
    case 'form-field':
      return {
        extraProps: { error: values.error ? String(values.error) : undefined },
        fallbackChildren: <Input placeholder="masita_99" />,
      };
    case 'accordion':
      return {
        extraProps: {},
        fallbackChildren: (
          <>
            <AccordionItem title="¿Qué incluye?" open>
              Código fuente limpio listo para editar.
            </AccordionItem>
            <AccordionItem title="¿Tiene dependencias externas?">
              Ninguna. Solo React y CSS puro.
            </AccordionItem>
          </>
        ),
      };
    case 'pagination':
      return {
        extraProps: {
          page: Math.min(page, Number(values.totalPages ?? 12)),
          onPageChange: setPage,
        },
      };
    case 'sidebar':
      return {
        extraProps: {},
        fallbackChildren: (
          <SidebarSection title="Navegación">
            <SidebarItem active icon={<PixelIcon name="home" size={14} />}>
              Inicio
            </SidebarItem>
            <SidebarItem icon={<PixelIcon name="sparkles" size={14} />}>
              Catálogo
            </SidebarItem>
          </SidebarSection>
        ),
      };
    case 'table':
      return {
        extraProps: {},
        fallbackChildren: (
          <>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Jugador</TableHeaderCell>
                <TableHeaderCell>Rango</TableHeaderCell>
                <TableHeaderCell>Puntos</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell>Ada_8bit</TableCell>
                <TableCell>
                  <Badge tone="primary">S+</Badge>
                </TableCell>
                <TableCell>98.420</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>ChocoChip</TableCell>
                <TableCell>
                  <Badge tone="secondary">A</Badge>
                </TableCell>
                <TableCell>84.110</TableCell>
              </TableRow>
            </TableBody>
          </>
        ),
      };
    case 'heatmap-grid':
      return { extraProps: { cells: SAMPLE_HEATMAP } };
    case 'charts-container':
      return {
        extraProps: {},
        fallbackChildren: <PixelBarChart data={SAMPLE_CHART} height={140} />,
      };
    case 'click-particles':
      return {
        extraProps: {},
        fallbackChildren: <Button variant="secondary">¡Hacé clic acá!</Button>,
      };
    case 'flex':
    case 'stack':
    case 'grid':
      return {
        extraProps: {},
        fallbackChildren: (
          <>
            <div style={SAMPLE_BOX_STYLE}>Bloque A</div>
            <div style={SAMPLE_BOX_STYLE}>Bloque B</div>
            <div style={SAMPLE_BOX_STYLE}>Bloque C</div>
          </>
        ),
      };
    case 'bento-grid':
      return {
        extraProps: { columns: Number(values.columns ?? 3) as 2 | 3 | 4 },
        fallbackChildren: (
          <>
            <BentoItem title="Celda 1" description="Resumen rápido" />
            <BentoItem title="Celda 2" description="Métricas clave" tone="primary" />
            <BentoItem title="Celda 3" description="Acciones" tone="accent" />
          </>
        ),
      };
    case 'pixel-sprite':
      return {
        extraProps: {
          frames: SAMPLE_SPRITE_FRAMES,
          colors: SAMPLE_SPRITE_COLORS,
          label: 'Masita animada',
        },
      };
    case 'radio':
      return {
        extraProps: { defaultValue: 'cli' },
        fallbackChildren: (
          <>
            <Radio value="cli" label="CLI + Registry" />
            <Radio value="npm" label="Paquete npm" />
          </>
        ),
      };
    case 'dropdown-menu':
      return {
        extraProps: {},
        fallbackChildren: (
          <>
            <DropdownItem icon={<PixelIcon name="copy" size={14} />}>Duplicar</DropdownItem>
            <DropdownItem icon={<PixelIcon name="settings" size={14} />}>Preferencias</DropdownItem>
          </>
        ),
      };
    case 'crt-scanlines':
      return {
        extraProps: {
          style: {
            width: '100%',
            padding: '28px 20px',
            background: 'var(--ms-color-primary-subtle)',
            border: 'var(--ms-border-width) solid var(--ms-color-border)',
            textAlign: 'center',
            fontFamily: 'var(--ms-font-display)',
            fontSize: 15,
          },
        },
      };
    case 'pixel-reveal':
      return {
        extraProps: {
          style: SAMPLE_BOX_STYLE,
        },
      };
    default:
      return { extraProps: {} };
  }
}

function serializeJsx(
  componentName: string,
  values: Record<string, string | number | boolean>,
  defaults: Record<string, string | number | boolean>,
  childrenProp?: string,
): string {
  const attrParts: string[] = [];
  let childValue: string | undefined;

  for (const [key, val] of Object.entries(values)) {
    if (key === childrenProp) {
      childValue = String(val);
      continue;
    }
    if (val === defaults[key] && typeof val === 'boolean' && !val) continue;
    if (typeof val === 'boolean') {
      attrParts.push(val ? key : `${key}={false}`);
    } else if (typeof val === 'number') {
      attrParts.push(`${key}={${val}}`);
    } else if (val !== '') {
      attrParts.push(`${key}="${val}"`);
    }
  }

  const attrs = attrParts.length > 0 ? ` ${attrParts.join(' ')}` : '';
  if (childValue !== undefined) {
    return `<${componentName}${attrs}>${childValue}</${componentName}>`;
  }
  return `<${componentName}${attrs} />`;
}

export function ComponentPlayground({
  item,
  onSendToEditor,
}: {
  item: DocsCatalogItem;
  onSendToEditor?: (code: string) => void;
}) {
  const pg = item.playground;
  const [values, setValues] = useState<Record<string, string | number | boolean>>(
    () => ({ ...(pg?.defaults ?? {}) }),
  );
  const [page, setPage] = useState(3);
  const [replayCount, setReplayCount] = useState(0);
  const [loadedComp, setLoadedComp] = useState<ComponentType<Record<string, unknown>> | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showMatrix, setShowMatrix] = useState(false);
  const isAnimation = item.category === 'animations';

  useEffect(() => {
    if (!pg) return;
    let active = true;
    item
      .loadComponents()
      .then((mod) => {
        if (active) {
          setLoadedComp(() => mod[pg.component] ?? null);
          setLoadError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(err instanceof Error ? err.message : 'No se pudo cargar el componente.');
        }
      });
    return () => {
      active = false;
    };
  }, [item, pg]);

  const matrixCells = useMemo<Array<{ label: string; overrides: Record<string, unknown> }>>(() => {
    if (!pg) return [];
    const cells: Array<{ label: string; overrides: Record<string, unknown> }> = [];
    const entries = Object.entries(pg.controls);
    const primarySelect =
      entries.find(([k, c]) => c.type === 'select' && ['variant', 'tone', 'rarity'].includes(k)) ??
      entries.find(([, c]) => c.type === 'select');

    if (primarySelect && primarySelect[1].type === 'select') {
      const [propName, ctrl] = primarySelect;
      for (const opt of ctrl.options.slice(0, 6)) {
        cells.push({ label: `${propName}="${opt}"`, overrides: { [propName]: opt } });
      }
    }

    const stateBooleans = entries.filter(
      ([k, c]) =>
        c.type === 'boolean' &&
        ['disabled', 'loading', 'invalid', 'checked', 'dot', 'interactive', 'striped'].includes(k),
    );
    for (const [propName] of stateBooleans.slice(0, 4)) {
      cells.push({ label: `${propName}={true}`, overrides: { [propName]: true } });
    }
    return cells.slice(0, 10);
  }, [pg]);

  const snippet = useMemo(() => {
    if (!pg) return '';
    return serializeJsx(pg.component, values, pg.defaults, pg.childrenProp);
  }, [pg, values]);

  if (!pg) return null;

  const TargetComponent = loadedComp;

  const setProp = (key: string, val: string | number | boolean) => {
    setValues((prev) => ({ ...prev, [key]: val }));
    if (isAnimation) setReplayCount((c) => c + 1);
  };

  const { extraProps, fallbackChildren } = buildExtraProps(item.name, values, page, setPage);
  const mergedProps: Record<string, unknown> = {
    ...values,
    ...extraProps,
    ...(fallbackChildren !== undefined && values.children === undefined
      ? { children: fallbackChildren }
      : {}),
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="docs-playground">
        <div className="docs-playground__canvas">
          <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
            {loadError ? (
              <span style={{ fontSize: 13, color: 'var(--ms-color-danger-text)' }}>
                Error al cargar el playground: {loadError}
              </span>
            ) : TargetComponent ? (
              <TargetComponent
                key={isAnimation ? `${item.name}-${replayCount}` : item.name}
                {...mergedProps}
              />
            ) : (
              <Spinner label="Cargando componente…" />
            )}
          </div>
        </div>
        <div className="docs-playground__controls">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 6,
              marginBottom: 4,
            }}
          >
            <strong style={{ fontFamily: 'var(--ms-font-display)', fontSize: 12 }}>
              PROPIEDADES EN VIVO
            </strong>
            <div style={{ display: 'flex', gap: 4 }}>
              {isAnimation && (
                <Button size="sm" variant="outline" onClick={() => setReplayCount((c) => c + 1)}>
                  Reproducir
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setValues({ ...pg.defaults });
                  if (isAnimation) setReplayCount((c) => c + 1);
                }}
              >
                Reset
              </Button>
            </div>
          </div>
          {Object.entries(pg.controls).map(([propName, ctrl]) => {
            const current = values[propName];
            if (ctrl.type === 'boolean') {
              return (
                <Switch
                  key={propName}
                  size="sm"
                  label={propName}
                  checked={Boolean(current)}
                  onChange={(e) => setProp(propName, e.target.checked)}
                />
              );
            }
            if (ctrl.type === 'select') {
              return (
                <FormField key={propName} label={propName}>
                  <Select
                    size="sm"
                    value={String(current ?? '')}
                    onChange={(e) => setProp(propName, e.target.value)}
                    options={ctrl.options.map((opt) => ({ value: opt, label: opt }))}
                  />
                </FormField>
              );
            }
            if (ctrl.type === 'number') {
              return (
                <Slider
                  key={propName}
                  label={propName}
                  min={ctrl.min ?? 0}
                  max={ctrl.max ?? 100}
                  step={ctrl.step ?? 1}
                  value={Number(current ?? 0)}
                  onValueChange={(v) => setProp(propName, v)}
                />
              );
            }
            if (ctrl.type === 'color') {
              return (
                <FormField key={propName} label={propName}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="color"
                      aria-label={propName}
                      value={String(current ?? '#e83a5c')}
                      onChange={(e) => setProp(propName, e.target.value)}
                      style={{
                        width: 40,
                        height: 32,
                        padding: 0,
                        border: 'var(--ms-border-width) solid var(--ms-color-border)',
                        background: 'transparent',
                        cursor: 'pointer',
                      }}
                    />
                    <code style={{ fontSize: 12 }}>{String(current ?? '')}</code>
                  </div>
                </FormField>
              );
            }
            return (
              <FormField key={propName} label={propName}>
                <Input
                  size="sm"
                  value={String(current ?? '')}
                  onChange={(e) => setProp(propName, e.target.value)}
                />
              </FormField>
            );
          })}
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <CodeBlock label="JSX GENERADO" code={snippet} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {onSendToEditor && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                onSendToEditor(
                  `import { ${pg.component} } from '${masitasConfig.packageName}';\n\nexport default function Demo() {\n  return (\n    ${snippet}\n  );\n}`,
                )
              }
            >
              Abrir en el editor en tiempo real ↑
            </Button>
          )}
          {matrixCells.length > 1 && TargetComponent && (
            <Button
              size="sm"
              variant={showMatrix ? 'primary' : 'outline'}
              aria-expanded={showMatrix}
              onClick={() => setShowMatrix((v) => !v)}
            >
              {showMatrix
                ? 'Ocultar comparativa de variantes y estados'
                : `Comparar variantes y estados (${matrixCells.length})`}
            </Button>
          )}
        </div>
        {showMatrix && TargetComponent && matrixCells.length > 1 && (
          <div className="docs-matrix-grid">
            {matrixCells.map((cell) => (
              <div key={cell.label} className="docs-matrix-cell">
                <div className="docs-matrix-cell__label">{cell.label}</div>
                <div className="docs-matrix-cell__stage">
                  <TargetComponent {...mergedProps} {...cell.overrides} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
