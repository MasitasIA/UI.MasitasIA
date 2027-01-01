import { Link, useNavigate } from 'react-router-dom';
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
  status: 'En foco' | 'Planificado' | 'En evaluación';
  tone: 'primary' | 'secondary' | 'info';
  description: string;
  deliverables: string[];
}

const V060_FOCUS_ITEMS: RoadmapItem[] = [
  {
    id: 'cli-theme',
    title: 'Comando CLI: masitasui theme',
    category: 'CLI & Registry',
    target: 'v0.6.0',
    status: 'En foco',
    tone: 'primary',
    description:
      'Asistente interactivo en terminal para elegir paleta, escala --ms-px y estilo de bordes (sharp, pixel, pixel-lg) y aplicarlo directo a tokens.css.',
    deliverables: [
      'Selección de preset de colores y preview en terminal',
      'Actualización segura sin sobrescribir variables personalizadas',
    ],
  },
  {
    id: 'cli-blocks',
    title: 'Templates y Blocks instalables',
    category: 'CLI & Registry',
    target: 'v0.6.0',
    status: 'En foco',
    tone: 'primary',
    description:
      'Bloques completos listos para producción (Dashboard SaaS, Login retro, Pricing, Perfil RPG) instalables con un solo comando del CLI.',
    deliverables: [
      'Resolución automática de todos los componentes dependientes',
      'Código editable en TSX y JSX sin dependencias extra',
    ],
  },
  {
    id: 'playwright-e2e',
    title: 'Pruebas E2E en navegador real (Playwright)',
    category: 'Testing & CI',
    target: 'v0.6.0',
    status: 'En foco',
    tone: 'primary',
    description:
      'Verificación visual e interactiva en Chromium, Firefox y WebKit integrada dentro de GitHub Actions.',
    deliverables: [
      'Pruebas reales de drag & drop en PixelInventory y PixelCraftingGrid',
      'Validación de LiveEditor en iframe sandbox, modo claro/oscuro y responsive móvil',
    ],
  },
  {
    id: 'docs-bundle-split',
    title: 'Optimización de bundle en apps/docs',
    category: 'Rendimiento',
    target: 'v0.6.0',
    status: 'En foco',
    tone: 'primary',
    description:
      'División más fina de chunks compartidos en la documentación para reducir el JavaScript inicial y mejorar Core Web Vitals (LCP/INP).',
    deliverables: [
      'Separar chunks pesados compartidos entre ejemplos y páginas',
      'Auditoría continua de peso de bundles en CI',
    ],
  },
  {
    id: 'theme-exporter',
    title: 'Exportador interactivo en /temas',
    category: 'Documentación',
    target: 'v0.6.0',
    status: 'En foco',
    tone: 'primary',
    description:
      'Generación con un clic de tokens.override.css o configuración createTheme(...) lista para copiar o descargar desde el editor de temas.',
    deliverables: [
      'Descarga directa de archivo CSS y copia rápida con feedback visual',
      'Previsualización simultánea de contraste en modo claro y oscuro',
    ],
  },
];

const FUTURE_BACKLOG: RoadmapItem[] = [
  {
    id: 'tailwind-v4',
    title: 'Integración opt-in con Tailwind CSS v4',
    category: 'Ecosistema',
    target: 'v0.7.0+',
    status: 'En evaluación',
    tone: 'info',
    description:
      'Guía práctica y utilidades mínimas para convivir con Tailwind v4 aprovechando las capas @layer masitas sin conflictos de especificidad.',
    deliverables: [
      'Ejemplo funcional con Tailwind v4 en examples/',
      'Mapeo de tokens --ms-* a @theme de Tailwind',
    ],
  },
  {
    id: 'forced-colors',
    title: 'Soporte reforzado de High Contrast (forced-colors)',
    category: 'Accesibilidad',
    target: 'v0.7.0+',
    status: 'Planificado',
    tone: 'secondary',
    description:
      'Ajustes dedicados con @media (forced-colors: active) para preservar bordes pixelados, indicadores de foco y gráficos en modo alto contraste del sistema.',
    deliverables: [
      'Auditoría en Windows High Contrast sobre los 77 componentes',
      'Fallback de colores del sistema para SVG y anillos focus-visible',
    ],
  },
];

const V050_DELIVERED = [
  { name: 'tree-view', label: 'TreeView' },
  { name: 'stepper', label: 'Stepper' },
  { name: 'pixel-quest-log', label: 'PixelQuestLog' },
  { name: 'pixel-crafting-grid', label: 'PixelCraftingGrid' },
  { name: 'radar-chart', label: 'RadarChart' },
];

const COMPLETED_MILESTONES = [
  {
    version: 'v0.5.0',
    components: String(CATALOG_ITEMS.length),
    focus: 'Bloque A completado: TreeView, Stepper, PixelQuestLog, PixelCraftingGrid y RadarChart con ejemplos avanzados y suite de pruebas dedicada.',
  },
  {
    version: 'v0.4.0',
    components: '72',
    focus: 'Validaciones críticas P0, mejoras P1, AreaChart, PieChart, FunnelChart, a11y en todos los .meta.ts, prerender SEO estático y /roadmap.',
  },
  {
    version: 'v0.3.0',
    components: '69',
    focus: 'PixelInventory, PixelDialogue, DonutChart, GaugeChart, ContextMenu y sistema de bordes redondeados Pixel Art.',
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
        <Card key={item.id}>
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
  const totalPending = V060_FOCUS_ITEMS.length + FUTURE_BACKLOG.length;
  const completedCount = COMPLETED_MILESTONES.length;

  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Flex gap={2} align="center" wrap="wrap">
          <Badge tone="primary">ROADMAP PÚBLICO</Badge>
          <Badge tone="secondary">ACTUAL: v{CATALOG_VERSION}</Badge>
          <Badge tone="info">PRÓXIMA: v0.6.0</Badge>
        </Flex>
        <h1 className="docs-h1">Roadmap y pendientes</h1>
        <p className="docs-lead">
          Seguimiento abierto de la evolución de MasitasUI. Con el lanzamiento de{' '}
          <strong>v{CATALOG_VERSION}</strong> quedó completado el <strong>Bloque A</strong> (5
          nuevos componentes). Para <strong>v0.6.0</strong> el foco combina herramientas de{' '}
          <strong>CLI &amp; DX</strong> con <strong>Playwright E2E y rendimiento</strong>.
        </p>
      </Stack>

      <Grid columns={3} gap={4}>
        <StatCard
          label="COMPONENTES PUBLICADOS"
          value={String(CATALOG_ITEMS.length)}
          delta={`v${CATALOG_VERSION} estable`}
          trend="up"
          hint="7 categorías · Cero dependencias"
          icon={<PixelIcon name="check" size={18} />}
        />
        <StatCard
          label="EN FOCO PARA v0.6.0"
          value={String(V060_FOCUS_ITEMS.length)}
          delta="Bloque B + C"
          trend="up"
          hint="CLI theme, Blocks, Playwright y Perf"
          icon={<PixelIcon name="sparkles" size={18} />}
        />
        <StatCard
          label="INICIATIVAS PENDIENTES"
          value={String(totalPending)}
          delta={`${completedCount} versiones entregadas`}
          hint="v0.6.0 + v0.7.0+"
          icon={<PixelIcon name="code" size={18} />}
        />
      </Grid>

      <PixelPanel title="ENTREGADO EN v0.5.0 Y PROGRESO GENERAL">
        <Stack gap={3}>
          <Progress
            value={completedCount}
            max={completedCount + 2}
            label={`Hitos completados hacia v1.0.0 (${completedCount} lanzamientos publicados)`}
            showValue
            segmented
            tone="primary"
          />
          <Flex gap={2} wrap="wrap" align="center">
            <span
              style={{
                fontFamily: 'var(--ms-font-display)',
                fontSize: 11,
                color: 'var(--ms-color-text-muted)',
              }}
            >
              COMPLETADOS EN v0.5.0:
            </span>
            {V050_DELIVERED.map((comp) => (
              <Link
                key={comp.name}
                to={`/componentes/${comp.name}`}
                style={{ textDecoration: 'none' }}
              >
                <Badge tone="success">{comp.label} ✓</Badge>
              </Link>
            ))}
          </Flex>
          <Alert tone="info" title="Próximo ciclo: v0.6.0 — Experiencia de desarrollo, E2E y Rendimiento">
            La siguiente iteración prioriza productividad con el CLI (<code>masitasui theme</code> y
            blocks instalables), pruebas automatizadas en navegador real con Playwright y
            optimización de bundles de documentación.
          </Alert>
        </Stack>
      </PixelPanel>

      <Tabs defaultValue="v060">
        <TabList aria-label="Etapas del roadmap">
          <Tab value="v060">v0.6.0 · En foco ({V060_FOCUS_ITEMS.length})</Tab>
          <Tab value="future">v0.7.0+ · Evaluación ({FUTURE_BACKLOG.length})</Tab>
          <Tab value="done">Hitos entregados ({COMPLETED_MILESTONES.length})</Tab>
        </TabList>

        <TabPanel value="v060">
          <Stack gap={4}>
            <p style={{ margin: 0, color: 'var(--ms-color-text-muted)', fontSize: 14 }}>
              Iniciativas seleccionadas para <strong>v0.6.0</strong> combinando CLI, Templates,
              Playwright E2E, rendimiento y exportador de temas.
            </p>
            <RoadmapCardList items={V060_FOCUS_ITEMS} />
          </Stack>
        </TabPanel>

        <TabPanel value="future">
          <Stack gap={4}>
            <p style={{ margin: 0, color: 'var(--ms-color-text-muted)', fontSize: 14 }}>
              Líneas en evaluación para futuras iteraciones rumbo a la versión 1.0.
            </p>
            <RoadmapCardList items={FUTURE_BACKLOG} />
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
        <Button onClick={() => navigate('/componentes')}>
          Explorar los {CATALOG_ITEMS.length} componentes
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
            Proponer componente en GitHub
          </Button>
        </a>
      </Flex>
    </Stack>
  );
}
