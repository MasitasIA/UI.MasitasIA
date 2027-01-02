import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Flex,
  Grid,
  PixelIcon,
  PixelPanel,
  Progress,
  Stack,
  StatCard,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from 'masitasui';
import masitasConfig from '@masitasui/config';
import { CATALOG_ITEMS, CATALOG_VERSION } from '../generated/catalog';

interface RoadmapItem {
  id: string;
  title: string;
  category: string;
  target: string;
  status: 'En foco' | 'Planificado' | 'Meta 1.0';
  tone: 'primary' | 'secondary' | 'info';
  description: string;
  deliverables: string[];
}

const V080_AUDIT_FOCUS: RoadmapItem[] = [
  {
    id: 'audit-bugs-edge-cases',
    title: 'Auditoría integral de bugs y casos borde en los 78 componentes',
    category: 'Estabilidad',
    target: 'v0.8.0',
    status: 'En foco',
    tone: 'primary',
    description:
      'Revisión sistemática componente por componente para detectar y corregir bugs sutiles de estado, foco, resize, hidratación SSR, mobile responsive y renderizado en light/dark mode.',
    deliverables: [
      'Barrido de advertencias React/act en suites Vitest y consola del navegador',
      'Verificación visual en Playwright sobre móvil, tablet y escritorio',
    ],
  },
  {
    id: 'audit-api-consistency',
    title: 'Consistencia de props, tipos y congelamiento de API (API Freeze)',
    category: 'Arquitectura',
    target: 'v0.8.0',
    status: 'En foco',
    tone: 'primary',
    description:
      'Alinear convenciones de props transversales (corners, borderStyle, size, tone, variant, invalid, disabled, callbacks) y tokens --ms-* antes de comprometer estabilidad SemVer 1.x.',
    deliverables: [
      'Revisión completa de exports de @masitasia/ui y archivos .meta.ts',
      'Documentación de estabilidad de API para la serie 1.x',
    ],
  },
  {
    id: 'audit-a11y-forced-colors',
    title: 'Auditoría WCAG 2.2 AA + modo High Contrast (forced-colors)',
    category: 'Accesibilidad',
    target: 'v0.8.0',
    status: 'En foco',
    tone: 'primary',
    description:
      'Reforzar @media (forced-colors: active), contrastes, anillos focus-visible sobre esquinas clip-path y navegación por teclado en todos los componentes interactivos.',
    deliverables: [
      'Fallback de colores del sistema para bordes pixel art y gráficos SVG',
      'Ampliación de cobertura vitest-axe y pruebas de teclado',
    ],
  },
  {
    id: 'audit-packaging-ecosystem',
    title: 'Verificación de empaquetado npm, CLI externo y Tailwind v4 opt-in',
    category: 'Distribución',
    target: 'v0.8.0',
    status: 'En foco',
    tone: 'primary',
    description:
      'Validar tarball real de @masitasia/ui (dist, README, LICENSE, bin CLI) en proyectos externos Vite TS/JS y Next.js App Router, más guía práctica de convivencia con Tailwind CSS v4.',
    deliverables: [
      'Smoke test de npm pack + CLI apuntando al registry público',
      'Ejemplo y guía de uso junto a Tailwind CSS v4 respetando @layer masitas',
    ],
  },
];

const V100_RELEASE_GOALS: RoadmapItem[] = [
  {
    id: 'release-1-0',
    title: 'Lanzamiento oficial MasitasUI v1.0.0 en npm',
    category: 'Release Mayor',
    target: 'v1.0.0',
    status: 'Meta 1.0',
    tone: 'info',
    description:
      'Primera versión estable pública de @masitasia/ui con garantía SemVer, 78+ componentes verificados, CLI completo y documentación interactiva en producción.',
    deliverables: [
      'Publicación opcional de 1.0.0-rc.1 seguida de 1.0.0 estable en npm',
      'Guía de adopción y notas de lanzamiento en /changelog',
    ],
  },
];

const COMPLETED_MILESTONES = [
  {
    version: 'v1.0.0',
    components: String(CATALOG_ITEMS.length),
    focus: 'Lanzamiento oficial estable en npm (@masitasia/ui) con garantía SemVer 1.x, 82 componentes en 8 categorías, 4 blocks CLI, 91 rutas SEO y suite completa Vitest + Playwright.',
  },
  {
    version: 'v0.9.0',
    components: '82',
    focus: 'Nueva categoría Transitions (8 categorías, 82 componentes): PixelShatter (agrietamiento y desintegración en bloques 2×2/4×4/8×8 con gravedad/dispersión), PixelDissolve (Bayer 4×4/8×8), PixelWipe (6 modos incluyendo iris circular) y PixelGlitchTransition (scanlines + RGB).',
  },
  {
    version: 'v0.8.0',
    components: '78',
    focus: 'Gran Auditoría Integral pre-1.0: directivas "use client" en los 78 componentes, 25 .meta.ts sincronizados (API Freeze), @media (forced-colors: active) completo, prefers-reduced-motion al 100%, guía Tailwind v4, script verify:pack (tarball .tgz real) y Playwright E2E móvil + escritorio.',
  },
  {
    version: 'v0.7.1',
    components: String(CATALOG_ITEMS.length),
    focus: 'Reparación completa del editor CSS en vivo del sandbox, eliminación de franja subpixel en círculos, paddings reactivos a --ms-px, sombra continua en <PixelFrame> y estilos bevel/double.',
  },
  {
    version: 'v0.7.0',
    components: String(CATALOG_ITEMS.length),
    focus: 'Motor CSS matemático de 6 formas pixel art (incluyendo pixel-xl, pill y círculos Bresenham 16×16), 5 estilos de borde (solid/bevel/double/dashed/none), cornersScope="all", props nativas en 27 componentes y nuevo <PixelFrame>.',
  },
  {
    version: 'v0.6.0',
    components: '77',
    focus: 'CLI `theme` (tokens.override.css) y `block list/add` (4 templates), exportador en /temas, code-splitting en docs y suite Playwright E2E en CI.',
  },
  {
    version: 'v0.5.0',
    components: '77',
    focus: 'Bloque A: TreeView, Stepper, PixelQuestLog, PixelCraftingGrid y RadarChart con ejemplos avanzados y suite dedicada.',
  },
  {
    version: 'v0.4.0',
    components: '72',
    focus: 'Validaciones críticas P0, mejoras P1, AreaChart, PieChart, FunnelChart, a11y en todos los .meta.ts, prerender SEO estático y /roadmap.',
  },
  {
    version: 'v0.3.0',
    components: '69',
    focus: 'PixelInventory, PixelDialogue, DonutChart, GaugeChart, ContextMenu y sistema inicial de bordes redondeados Pixel Art.',
  },
  {
    version: 'v0.2.0',
    components: '64',
    focus: 'Sandbox aislado en iframe, seguridad CLI (update/remove/doctor), BrowserRouter, Ctrl+K y 6 componentes Core UI.',
  },
  {
    version: 'v0.1.0',
    components: '58',
    focus: 'Lanzamiento inicial, 7 categorías, tokens @layer masitas, CLI + Registry y despliegue en Cloudflare Workers.',
  },
];

function RoadmapCardList({ items }: { items: readonly RoadmapItem[] }) {
  return (
    <Grid columns={2} gap={4}>
      {items.map((item) => (
        <Card key={item.id} corners="pixel">
          <CardHeader
            title={item.title}
            subtitle={`${item.category} · Objetivo ${item.target}`}
            action={<Badge tone={item.tone}>{item.status}</Badge>}
          />
          <CardBody>
            <Stack gap={3}>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--ms-color-text-muted)' }}>
                {item.description}
              </p>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 4, fontSize: 13 }}>
                {item.deliverables.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </Stack>
          </CardBody>
        </Card>
      ))}
    </Grid>
  );
}

export function RoadmapPage() {
  const navigate = useNavigate();
  const completedCount = COMPLETED_MILESTONES.length;

  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Flex gap={2} align="center" wrap="wrap">
          <Badge tone="primary">ROADMAP PÚBLICO</Badge>
          <Badge tone="secondary">ACTUAL: v{CATALOG_VERSION}</Badge>
          <Badge tone="info">ESTABLE · SERIE 1.x</Badge>
        </Flex>
        <h1 className="docs-h1">Roadmap y pendientes</h1>
        <p className="docs-lead">
          <strong>MasitasUI v{CATALOG_VERSION}</strong> ya es una versión estable pública con{' '}
          <strong>{CATALOG_ITEMS.length} componentes</strong> en 8 categorías, garantía SemVer 1.x,
          accesibilidad WCAG 2.2 AA + <code>forced-colors</code>, CLI completo y empaquetado npm
          verificado.
        </p>
      </Stack>

      <Grid columns={3} gap={4}>
        <StatCard
          corners="pixel"
          label="COMPONENTES ESTABLES"
          value={String(CATALOG_ITEMS.length)}
          delta={`v${CATALOG_VERSION} SemVer`}
          trend="up"
          hint="8 categorías + 8 blocks CLI"
          icon={<PixelIcon name="check" size={18} />}
        />
        <StatCard
          corners="pixel"
          label="AUDITORÍA PRE-1.0"
          value={`${V080_AUDIT_FOCUS.length}/${V080_AUDIT_FOCUS.length}`}
          delta="Completada"
          trend="up"
          hint="Bugs, API Freeze, A11y y npm pack"
          icon={<PixelIcon name="sparkles" size={18} />}
        />
        <StatCard
          corners="pixel"
          label="VERSIÓN ACTUAL"
          value={`v${CATALOG_VERSION}`}
          delta={`${completedCount} hitos entregados`}
          hint="Lanzamiento oficial en npm"
          icon={<PixelIcon name="star" size={18} />}
        />
      </Grid>

      <PixelPanel corners="pixel" title="ESTADO DE LA SERIE 1.x">
        <Stack gap={3}>
          <Progress
            value={completedCount}
            max={completedCount}
            label={`Hoja de ruta hacia v1.0.0 completada (${completedCount} de ${completedCount} hitos)`}
            showValue
            segmented
            tone="primary"
          />
          <Alert corners="pixel" tone="success" title={`MasitasUI v${CATALOG_VERSION} en producción`}>
            Los {CATALOG_ITEMS.length} componentes, 8 blocks SaaS/E-commerce/RPG, el Responsive
            Preview, el Comparador 2D, el Personalizador Visual y la suite Playwright están
            verificados bajo garantía SemVer 1.x.
          </Alert>
        </Stack>
      </PixelPanel>

      <Tabs defaultValue="done">
        <TabList aria-label="Etapas del roadmap">
          <Tab value="done">Hitos entregados ({COMPLETED_MILESTONES.length})</Tab>
          <Tab value="v100">v1.0.0 · Lanzamiento ({V100_RELEASE_GOALS.length})</Tab>
          <Tab value="v080">v0.8.0 · Auditoría completada ({V080_AUDIT_FOCUS.length})</Tab>
        </TabList>

        <TabPanel value="v080">
          <Stack gap={4}>
            <p style={{ margin: 0, color: 'var(--ms-color-text-muted)', fontSize: 14 }}>
              Frentes de auditoría planificados para <strong>v0.8.0</strong> antes del lanzamiento
              mayor.
            </p>
            <RoadmapCardList items={V080_AUDIT_FOCUS} />
          </Stack>
        </TabPanel>

        <TabPanel value="v100">
          <Stack gap={4}>
            <p style={{ margin: 0, color: 'var(--ms-color-text-muted)', fontSize: 14 }}>
              Hito final de estabilización y publicación pública de la serie 1.x.
            </p>
            <RoadmapCardList items={V100_RELEASE_GOALS} />
          </Stack>
        </TabPanel>

        <TabPanel value="done">
          <Stack gap={4}>
            <Table caption="Hitos ya publicados de MasitasUI" hideCaption striped>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Versión</TableHeaderCell>
                  <TableHeaderCell>Componentes</TableHeaderCell>
                  <TableHeaderCell>Resumen entregado</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {COMPLETED_MILESTONES.map((row) => (
                  <TableRow key={row.version}>
                    <TableCell>
                      <Badge tone={row.version === `v${CATALOG_VERSION}` ? 'primary' : 'neutral'}>
                        {row.version}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <strong>{row.components}</strong>
                    </TableCell>
                    <TableCell>{row.focus}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Stack>
        </TabPanel>
      </Tabs>

      <Divider variant="pixel" label="ACCIONES" />

      <Flex gap={3} wrap="wrap">
        <Button onClick={() => navigate('/ejemplos')}>
          Explorar galería de 8 Blocks
        </Button>
        <Button variant="outline" onClick={() => navigate('/bordes')}>
          Laboratorio de bordes Pixel Art
        </Button>
        <Button variant="outline" onClick={() => navigate('/changelog')}>
          Ver Changelog completo
        </Button>
        <a
          href={`${masitasConfig.urls.githubWeb}/issues`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ textDecoration: 'none' }}
        >
          <Button variant="ghost" rightIcon={<PixelIcon name="external" size={14} />}>
            Proponer mejora o reportar issue
          </Button>
        </a>
      </Flex>
    </Stack>
  );
}
