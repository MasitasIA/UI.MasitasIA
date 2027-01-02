import { useEffect, useMemo, useState, type ComponentType, type ReactNode } from 'react';
import {
  AccordionItem,
  Badge,
  BentoItem,
  Button,
  DropdownItem,
  Flex,
  FormField,
  Input,
  MasitasProvider,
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
  createTheme,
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

const SAMPLE_MEDIA_DAY =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90" shape-rendering="crispEdges"><rect width="160" height="90" fill="#84a5ff"/><rect y="56" width="160" height="34" fill="#2dbe8c"/><rect x="118" y="14" width="18" height="18" fill="#ffd93f"/><rect x="42" y="34" width="44" height="22" fill="#e83a5c"/></svg>',
  );

const SAMPLE_MEDIA_NIGHT =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90" shape-rendering="crispEdges"><rect width="160" height="90" fill="#10193b"/><rect y="56" width="160" height="34" fill="#0c4433"/><rect x="118" y="14" width="16" height="16" fill="#fff3b8"/><rect x="42" y="34" width="44" height="22" fill="#78172d"/></svg>',
  );

const SAMPLE_GALLERY_ITEMS = [
  { id: 'g1', src: SAMPLE_MEDIA_DAY, alt: 'Escena día', caption: 'Escena día pixel art' },
  { id: 'g2', src: SAMPLE_MEDIA_NIGHT, alt: 'Escena noche', caption: 'Escena noche pixel art' },
  { id: 'g3', src: SAMPLE_MEDIA_DAY, alt: 'Escena extra', caption: 'Vista panorámica' },
];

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
            <SidebarItem icon={<PixelIcon name="sparkles" size={14} />}>Catálogo</SidebarItem>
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
    case 'pixel-cursor-trail':
    case 'pixel-cursor-follower':
    case 'pixel-cursor-spotlight':
    case 'pixel-cursor-ripple':
    case 'pixel-grid-pattern':
    case 'pixel-waves':
      return {
        extraProps: {
          style: {
            width: '100%',
            minHeight: 160,
            padding: 20,
            border: 'var(--ms-border-width) solid var(--ms-color-border)',
            background:
              itemName === 'pixel-grid-pattern' || itemName === 'pixel-waves'
                ? undefined
                : 'var(--ms-color-surface)',
            display: 'grid',
            placeItems: 'center',
          },
        },
        fallbackChildren: (
          <Button size="sm" variant="outline">
            Mové el cursor aquí
          </Button>
        ),
      };
    case 'pixel-cursor-magnet':
    case 'pixel-float':
      return {
        extraProps: {},
        fallbackChildren: <Button variant="primary">Pasá el cursor</Button>,
      };
    case 'pixel-image':
      return {
        extraProps: {
          src: SAMPLE_MEDIA_DAY,
          alt: 'Escena pixel art de muestra',
          caption: 'Vista previa de PixelImage',
          style: { maxWidth: 360 },
        },
      };
    case 'pixel-image-compare':
      return {
        extraProps: {
          beforeSrc: SAMPLE_MEDIA_DAY,
          afterSrc: SAMPLE_MEDIA_NIGHT,
          style: { maxWidth: 380 },
        },
      };
    case 'pixel-gallery':
      return {
        extraProps: {
          items: SAMPLE_GALLERY_ITEMS,
          columns: Number(values.columns ?? 3) as 2 | 3 | 4,
        },
      };
    case 'pixel-video-player':
      return {
        extraProps: {
          poster: SAMPLE_MEDIA_NIGHT,
          style: { maxWidth: 400 },
        },
      };
    case 'pixel-media-card':
      return {
        extraProps: {
          media: (
            <img
              src={SAMPLE_MEDIA_DAY}
              alt="Ilustración"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', imageRendering: 'pixelated' }}
            />
          ),
          meta: 'MasitasIA · 5 min',
          actions: <Button size="sm">Abrir</Button>,
        },
      };
    case 'pixel-prose':
      return {
        extraProps: {},
        fallbackChildren: (
          <>
            <h3>Artículo de prueba</h3>
            <p>
              Texto editorial con <strong>Quicksand</strong>, encabezados <code>Silkscreen</code> y
              medida controlada.
            </p>
            <blockquote>Cita destacada con borde pixel art.</blockquote>
          </>
        ),
      };
    case 'product-card':
      return {
        extraProps: {
          image: '/demo/ecommerce/hoodie-crimson.jpg',
          reviewCount: 128,
          style: { maxWidth: 280 },
          onAddToCart: () => {},
        },
      };
    case 'cart-item':
      return {
        extraProps: {
          image: '/demo/ecommerce/keyboard-retro.jpg',
          style: { maxWidth: 420 },
          onQuantityChange: () => {},
          onRemove: () => {},
        },
      };
    case 'cart-summary':
      return {
        extraProps: {
          style: { maxWidth: 360 },
          onApplyCoupon: () => {},
          onCheckout: () => {},
        },
      };
    default:
      return { extraProps: {} };
  }
}

/** Genera código JSX y módulo completo (con imports y props compuestas) sin omitir children/options. */
function serializeFullDemo(
  itemName: string,
  componentName: string,
  values: Record<string, string | number | boolean>,
  defaults: Record<string, string | number | boolean>,
  childrenProp?: string,
): { snippet: string; fullModule: string } {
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

  const imports = new Set<string>([componentName]);
  let extraAttrs = '';
  let bodyChildren = childValue;
  let preamble = '';

  switch (itemName) {
    case 'icon-button':
      imports.add('PixelIcon');
      extraAttrs = ' icon={<PixelIcon name="heart" size={16} />}';
      break;
    case 'select':
      extraAttrs =
        ' aria-label="Selector" options={[{ value: "casual", label: "Casual" }, { value: "normal", label: "Normal" }, { value: "hardcore", label: "Hardcore" }]}';
      break;
    case 'tooltip':
      imports.add('Button');
      bodyChildren =
        '\n      <Button variant="outline" size="sm">Pasá el cursor o enfocá</Button>\n    ';
      break;
    case 'form-field':
      imports.add('Input');
      bodyChildren = '\n      <Input placeholder="masita_99" />\n    ';
      break;
    case 'accordion':
      imports.add('AccordionItem');
      bodyChildren =
        '\n      <AccordionItem title="¿Qué incluye?" open>Código fuente limpio listo para editar.</AccordionItem>\n      <AccordionItem title="¿Tiene dependencias?">Ninguna. Solo React y CSS puro.</AccordionItem>\n    ';
      break;
    case 'pagination':
      preamble = '  const [page, setPage] = useState(3);\n';
      extraAttrs = ' page={page} onPageChange={setPage}';
      break;
    case 'sidebar':
      imports.add('SidebarSection');
      imports.add('SidebarItem');
      imports.add('PixelIcon');
      bodyChildren =
        '\n      <SidebarSection title="Navegación">\n        <SidebarItem active icon={<PixelIcon name="home" size={14} />}>Inicio</SidebarItem>\n        <SidebarItem icon={<PixelIcon name="sparkles" size={14} />}>Catálogo</SidebarItem>\n      </SidebarSection>\n    ';
      break;
    case 'table':
      ['TableHead', 'TableBody', 'TableRow', 'TableHeaderCell', 'TableCell', 'Badge'].forEach((s) =>
        imports.add(s),
      );
      bodyChildren =
        '\n      <TableHead><TableRow><TableHeaderCell>Jugador</TableHeaderCell><TableHeaderCell>Rango</TableHeaderCell></TableRow></TableHead>\n      <TableBody><TableRow><TableCell>Ada_8bit</TableCell><TableCell><Badge tone="primary">S+</Badge></TableCell></TableRow></TableBody>\n    ';
      break;
    case 'heatmap-grid':
      preamble =
        '  const cells = Array.from({ length: 28 }, (_, i) => ({ label: `Día ${i + 1}`, value: (i * 5) % 9 }));\n';
      extraAttrs = ' cells={cells}';
      break;
    case 'charts-container':
      imports.add('PixelBarChart');
      bodyChildren =
        '\n      <PixelBarChart data={[{ label: "Lun", value: 42 }, { label: "Mar", value: 68 }, { label: "Mié", value: 91 }]} height={140} />\n    ';
      break;
    case 'click-particles':
      imports.add('Button');
      bodyChildren = '\n      <Button variant="secondary">¡Hacé clic acá!</Button>\n    ';
      break;
    case 'flex':
    case 'stack':
    case 'grid':
      imports.add('Badge');
      bodyChildren =
        '\n      <Badge tone="primary">Bloque A</Badge>\n      <Badge tone="secondary">Bloque B</Badge>\n      <Badge tone="accent">Bloque C</Badge>\n    ';
      break;
    case 'bento-grid':
      imports.add('BentoItem');
      bodyChildren =
        '\n      <BentoItem title="Celda 1" description="Resumen rápido" />\n      <BentoItem title="Celda 2" description="Métricas clave" tone="primary" />\n      <BentoItem title="Celda 3" description="Acciones" tone="accent" />\n    ';
      break;
    case 'radio':
      imports.add('Radio');
      extraAttrs = ' defaultValue="cli"';
      bodyChildren =
        '\n      <Radio value="cli" label="CLI + Registry" />\n      <Radio value="npm" label="Paquete npm" />\n    ';
      break;
    case 'dropdown-menu':
      imports.add('DropdownItem');
      imports.add('PixelIcon');
      bodyChildren =
        '\n      <DropdownItem icon={<PixelIcon name="copy" size={14} />}>Duplicar</DropdownItem>\n      <DropdownItem icon={<PixelIcon name="settings" size={14} />}>Preferencias</DropdownItem>\n    ';
      break;
    case 'pixel-sprite':
      preamble =
        '  const frames = [["..###..",".#CCC#.","#CRCRC#",".#CCC#.","..###.."]];\n  const colors = { "#": "var(--ms-color-border)", C: "var(--ms-color-secondary)", R: "var(--ms-color-primary)" };\n';
      extraAttrs = ' frames={frames} colors={colors} label="Masita animada"';
      break;
    case 'pixel-cursor-trail':
    case 'pixel-cursor-follower':
    case 'pixel-cursor-spotlight':
    case 'pixel-cursor-ripple':
    case 'pixel-grid-pattern':
    case 'pixel-waves':
      imports.add('Button');
      extraAttrs = ' style={{ minHeight: 160, padding: 24, display: "grid", placeItems: "center" }}';
      bodyChildren = '\n      <Button size="sm" variant="outline">Mové el cursor aquí</Button>\n    ';
      break;
    case 'pixel-cursor-magnet':
    case 'pixel-float':
      imports.add('Button');
      bodyChildren = '\n      <Button variant="primary">Pasá el cursor</Button>\n    ';
      break;
    case 'pixel-image':
      extraAttrs = ' src="/Logo.png" alt="Logo MasitasUI" caption="Ejemplo PixelImage"';
      break;
    case 'pixel-image-compare':
      extraAttrs = ' beforeSrc="/Logo.png" afterSrc="/Logo.png"';
      break;
    case 'pixel-gallery':
      extraAttrs = ' items={[{ id: "1", src: "/Logo.png", alt: "Imagen 1" }, { id: "2", src: "/Logo.png", alt: "Imagen 2" }]}';
      break;
    case 'pixel-media-card':
      imports.add('Button');
      extraAttrs = ' media={<img src="/Logo.png" alt="Portada" style={{ width: "100%", display: "block" }} />} actions={<Button size="sm">Leer</Button>}';
      break;
    case 'pixel-prose':
      bodyChildren = '\n      <h2>Título editorial</h2>\n      <p>Contenido con Quicksand y Silkscreen.</p>\n    ';
      break;
    case 'product-card':
      extraAttrs = ' image="/demo/ecommerce/hoodie-crimson.jpg" reviewCount={128} onAddToCart={() => {}}';
      break;
    case 'cart-item':
      extraAttrs = ' image="/demo/ecommerce/keyboard-retro.jpg" onQuantityChange={() => {}} onRemove={() => {}}';
      break;
    case 'cart-summary':
      extraAttrs = ' onApplyCoupon={() => {}} onCheckout={() => {}}';
      break;
    default:
      break;
  }

  const attrs = `${attrParts.length > 0 ? ` ${attrParts.join(' ')}` : ''}${extraAttrs}`;
  const snippet =
    bodyChildren !== undefined
      ? `<${componentName}${attrs}>${bodyChildren}</${componentName}>`
      : `<${componentName}${attrs} />`;

  const importList = Array.from(imports).join(', ');
  const reactImport = preamble.includes('useState') ? "import { useState } from 'react';\n" : '';
  const fullModule = `${reactImport}import { ${importList} } from '${masitasConfig.packageName}';\n\nexport default function Demo() {\n${preamble}  return (\n    ${snippet}\n  );\n}`;

  return { snippet, fullModule };
}

interface AxisValue {
  label: string;
  propOverride?: Record<string, unknown>;
  themeOverride?: 'light' | 'dark';
  pxOverride?: number;
}

function resolveAxisValues(
  axisId: string,
  selectControls: ReadonlyArray<readonly [string, readonly string[]]>,
  booleanControls: readonly string[],
): AxisValue[] {
  if (axisId === '__none__') return [{ label: 'Base' }];
  if (axisId === '__theme__') {
    return [
      { label: 'Claro', themeOverride: 'light' },
      { label: 'Oscuro', themeOverride: 'dark' },
    ];
  }
  if (axisId === '__px__') {
    return [
      { label: 'px: 2px', pxOverride: 2 },
      { label: 'px: 3px', pxOverride: 3 },
      { label: 'px: 4px', pxOverride: 4 },
    ];
  }
  if (axisId === '__states__') {
    const states: AxisValue[] = [{ label: 'normal', propOverride: {} }];
    for (const b of booleanControls.slice(0, 4)) {
      states.push({ label: `${b}={true}`, propOverride: { [b]: true } });
    }
    return states;
  }
  const found = selectControls.find(([k]) => k === axisId);
  if (found) {
    return found[1].slice(0, 6).map((opt) => ({
      label: `${axisId}="${opt}"`,
      propOverride: { [axisId]: opt },
    }));
  }
  return [{ label: 'Base' }];
}

/** Comparador de entorno para componentes sin `item.playground` (cubre el 100% del catálogo). */
function EnvironmentComparatorFallback({
  item,
  onSendToEditor,
}: {
  item: DocsCatalogItem;
  onSendToEditor?: (code: string) => void;
}) {
  const [ExampleComp, setExampleComp] = useState<ComponentType | null>(null);
  const [px, setPx] = useState<number>(2);
  const firstExample = item.examples[0];

  useEffect(() => {
    if (!firstExample) return;
    let active = true;
    firstExample
      .load()
      .then((mod) => {
        if (active) setExampleComp(() => mod.default);
      })
      .catch(() => {
        // Silencioso: el ejemplo principal ya maneja errores en la sección de demostraciones
      });
    return () => {
      active = false;
    };
  }, [firstExample]);

  const customTheme = useMemo(() => createTheme({ px }), [px]);

  return (
    <div className="docs-env-compare">
      <Flex align="center" justify="between" wrap="wrap" gap={2} style={{ marginBottom: 12 }}>
        <Flex align="center" gap={2} wrap="wrap">
          <Badge tone="info">COMPARADOR CLARO / OSCURO</Badge>
          <span style={{ fontSize: 13, color: 'var(--ms-color-text-muted)' }}>
            Compará <strong>{item.title}</strong> en modo claro y oscuro ajustando la escala{' '}
            <code>--ms-px</code>.
          </span>
        </Flex>
        <Flex align="center" gap={2} wrap="wrap">
          <div style={{ width: 120 }}>
            <Select
              size="sm"
              aria-label="Escala de píxel para comparar"
              value={String(px)}
              onChange={(e) => setPx(Number(e.target.value))}
              options={[
                { value: '2', label: 'px: 2px' },
                { value: '3', label: 'px: 3px' },
                { value: '4', label: 'px: 4px' },
              ]}
            />
          </div>
          {onSendToEditor && firstExample && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onSendToEditor(firstExample.code.trim())}
            >
              Abrir en el editor en tiempo real ↑
            </Button>
          )}
        </Flex>
      </Flex>

      <div className="docs-compare-split">
        <MasitasProvider scope="local" defaultTheme="light" customTheme={customTheme}>
          <div className="docs-compare-split__pane">
            <div className="docs-compare-split__head">
              <span>MODO CLARO</span>
              <code>--ms-px: {px}px</code>
            </div>
            <div className="docs-compare-split__body">
              {ExampleComp ? <ExampleComp /> : <Spinner label="Cargando vista…" />}
            </div>
          </div>
        </MasitasProvider>

        <MasitasProvider scope="local" defaultTheme="dark" customTheme={customTheme}>
          <div className="docs-compare-split__pane">
            <div className="docs-compare-split__head">
              <span>MODO OSCURO</span>
              <code>--ms-px: {px}px</code>
            </div>
            <div className="docs-compare-split__body">
              {ExampleComp ? <ExampleComp /> : <Spinner label="Cargando vista…" />}
            </div>
          </div>
        </MasitasProvider>
      </div>
    </div>
  );
}

export function ComponentPlayground({
  item,
  onSendToEditor,
}: {
  item: DocsCatalogItem;
  onSendToEditor?: (code: string) => void;
}) {
  const pg = item.playground;
  const [values, setValues] = useState<Record<string, string | number | boolean>>(() => ({
    ...(pg?.defaults ?? {}),
  }));
  const [page, setPage] = useState(3);
  const [replayCount, setReplayCount] = useState(0);
  const [loadedComp, setLoadedComp] = useState<ComponentType<Record<string, unknown>> | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showMatrix, setShowMatrix] = useState(false);

  const selectControls = useMemo(() => {
    if (!pg) return [] as Array<[string, readonly string[]]>;
    return Object.entries(pg.controls)
      .filter(([, c]) => c.type === 'select')
      .map(([k, c]) => [k, (c as { type: 'select'; options: readonly string[] }).options] as const);
  }, [pg]);

  const booleanControls = useMemo(() => {
    if (!pg) return [] as string[];
    return Object.entries(pg.controls)
      .filter(([, c]) => c.type === 'boolean')
      .map(([k]) => k);
  }, [pg]);

  const defaultXAxis = selectControls[0]?.[0] ?? '__theme__';
  const defaultYAxis =
    selectControls[1]?.[0] ?? (booleanControls.length > 0 ? '__states__' : '__theme__');

  const [xAxis, setXAxis] = useState<string>(defaultXAxis);
  const [yAxis, setYAxis] = useState<string>(
    defaultYAxis === defaultXAxis ? '__none__' : defaultYAxis,
  );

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

  const xValues = useMemo(
    () => resolveAxisValues(xAxis, selectControls, booleanControls),
    [xAxis, selectControls, booleanControls],
  );
  const yValues = useMemo(
    () => resolveAxisValues(yAxis, selectControls, booleanControls),
    [yAxis, selectControls, booleanControls],
  );

  const serialized = useMemo(() => {
    if (!pg) return { snippet: '', fullModule: '' };
    return serializeFullDemo(item.name, pg.component, values, pg.defaults, pg.childrenProp);
  }, [item.name, pg, values]);

  if (!pg) {
    return <EnvironmentComparatorFallback item={item} onSendToEditor={onSendToEditor} />;
  }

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

  const axisOptions = [
    ...selectControls.map(([k]) => ({ value: k, label: `Prop: ${k}` })),
    ...(booleanControls.length > 0 ? [{ value: '__states__', label: 'Estados (booleanos)' }] : []),
    { value: '__theme__', label: 'Tema (Claro / Oscuro)' },
    { value: '__px__', label: 'Escala (--ms-px)' },
  ];

  const yAxisOptions = [{ value: '__none__', label: 'Sin eje Y (1D)' }, ...axisOptions];

  const renderCell = (xv: AxisValue, yv: AxisValue) => {
    if (!TargetComponent) return null;
    const cellProps = {
      ...mergedProps,
      ...(xv.propOverride ?? {}),
      ...(yv.propOverride ?? {}),
    };
    const theme = yv.themeOverride ?? xv.themeOverride;
    const px = yv.pxOverride ?? xv.pxOverride;
    const node = <TargetComponent {...cellProps} />;

    if (theme || px) {
      return (
        <MasitasProvider
          scope="local"
          defaultTheme={theme ?? 'light'}
          customTheme={px ? createTheme({ px }) : undefined}
        >
          <div className="docs-matrix-cell__themed">{node}</div>
        </MasitasProvider>
      );
    }
    return node;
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
        <CodeBlock label="JSX GENERADO (SINCRONIZADO)" code={serialized.snippet} />
        <Flex wrap="wrap" gap={2} align="center">
          {onSendToEditor && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onSendToEditor(serialized.fullModule)}
            >
              Abrir en el editor en tiempo real ↑
            </Button>
          )}
          {TargetComponent && (
            <Button
              size="sm"
              variant={showMatrix ? 'primary' : 'outline'}
              aria-expanded={showMatrix}
              onClick={() => setShowMatrix((v) => !v)}
            >
              {showMatrix
                ? 'Ocultar comparador visual 2D'
                : `Comparar variantes, estados y temas (${xValues.length * yValues.length})`}
            </Button>
          )}
        </Flex>

        {showMatrix && TargetComponent && (
          <div className="docs-comparator">
            <Flex
              gap={3}
              wrap="wrap"
              align="end"
              justify="between"
              className="docs-comparator__bar"
            >
              <Flex gap={3} wrap="wrap" align="end">
                <div style={{ minWidth: 'min(180px, 100%)', flex: '1 1 180px' }}>
                  <FormField label="Eje X (columnas)">
                    <Select
                      size="sm"
                      value={xAxis}
                      onChange={(e) => setXAxis(e.target.value)}
                      options={axisOptions}
                    />
                  </FormField>
                </div>
                <div style={{ minWidth: 'min(180px, 100%)', flex: '1 1 180px' }}>
                  <FormField label="Eje Y (filas)">
                    <Select
                      size="sm"
                      value={yAxis}
                      onChange={(e) => setYAxis(e.target.value)}
                      options={yAxisOptions}
                    />
                  </FormField>
                </div>
              </Flex>
              <Badge tone="neutral">
                {xValues.length} × {yValues.length} = {xValues.length * yValues.length} vistas
              </Badge>
            </Flex>

            {yAxis === '__none__' ? (
              <div className="docs-matrix-grid">
                {xValues.map((xv) => (
                  <div key={xv.label} className="docs-matrix-cell">
                    <div className="docs-matrix-cell__label">{xv.label}</div>
                    <div className="docs-matrix-cell__stage">
                      {renderCell(xv, { label: 'Base' })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="docs-matrix-2d-wrap">
                <table className="docs-matrix-2d">
                  <thead>
                    <tr>
                      <th scope="col">Eje Y \ Eje X</th>
                      {xValues.map((xv) => (
                        <th key={xv.label} scope="col">
                          {xv.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {yValues.map((yv) => (
                      <tr key={yv.label}>
                        <th scope="row">{yv.label}</th>
                        {xValues.map((xv) => (
                          <td key={`${yv.label}-${xv.label}`}>
                            <div className="docs-matrix-cell__stage">{renderCell(xv, yv)}</div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
