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
  status: 'En foco' | 'Planificado' | 'En evaluación';
  tone: 'primary' | 'secondary' | 'info';
  description: string;
  deliverables: string[];
}

const V070_BORDERS_FOCUS: RoadmapItem[] = [
  {
    id: 'corners-prop-native',
    title: 'Prop nativa corners en componentes Core y Contenedores',
    category: 'Sistema de Diseño',
    target: 'v0.7.0',
    status: 'En foco',
    tone: 'primary',
    description:
      'Extender la prop dedicada corners="sharp | pixel | pixel-lg" (hasta ahora en Button y PixelBarChart) de forma nativa a Card, Modal, Drawer, Alert, Badge, PixelPanel, PixelCard y Tabs.',
    deliverables: [
      'Tipado compartido MasitasCorners exportado desde la librería',
      'Herencia automática desde <MasitasProvider defaultCorners="..."> con override puntual por componente',
    ],
  },
  {
    id: 'corners-forms-overlays',
    title: 'Bordes escalonados en Formularios y Overlays',
    category: 'Core UI',
    target: 'v0.7.0',
    status: 'En foco',
    tone: 'primary',
    description:
      'Soporte completo y sin recortes de relleno ni foco para Input, Select, Textarea, Combobox, DatePicker, Popover, DropdownMenu, ContextMenu y CommandPalette.',
    deliverables: [
      'Bordes consistentes en triggers y paneles desplegables sin cortar sombras ni focus-visible',
      'Compatibilidad con --ms-px 2px, 3px y 4px en modo claro y oscuro',
    ],
  },
  {
    id: 'corners-dataviz-rpg',
    title: 'Esquinas pixel en Gráficos, Tablas y Pixel Art',
    category: 'Data Viz & Pixel Art',
    target: 'v0.7.0',
    status: 'En foco',
    tone: 'primary',
    description:
      'Integrar variantes de esquinas escalonadas en ChartsContainer, StatCard, Table/DataTable, Progress, PixelDialogue, PixelInventory, PixelQuestLog y PixelCraftingGrid.',
    deliverables: [
      'Ajuste de barras, tooltips, celdas activas y paneles internos',
      'Actualización integral del laboratorio interactivo /bordes con toda la matriz',
    ],
  },
  {
    id: 'corners-docs-audit',
    title: 'Auditoría visual Playwright de esquinas sharp / pixel / pixel-lg',
    category: 'Calidad & Visual',
    target: 'v0.7.0',
    status: 'En foco',
    tone: 'primary',
    description:
      'Ampliar la suite Playwright para verificar que ningún borde pixel corte contenido ni pierda contraste en móvil, escritorio y ambos temas.',
    deliverables: [
      'Pruebas automatizadas sobre /bordes en light y dark mode',
      'Guía de diseño en /filosofia sobre cuándo combinar sharp, pixel y pixel-lg',
    ],
  },
];

const FUTURE_BACKLOG: RoadmapItem[] = [
  {
    id: 'tailwind-v4',
    title: 'Integración opt-in con Tailwind CSS v4',
    category: 'Ecosistema',
    target: 'v0.8.0+',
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
    target: 'v0.8.0+',
    status: 'Planificado',
    tone: 'secondary',
    description:
      'Ajustes dedicados con @media (forced-colors: active) para preservar bordes pixelados, indicadores de foco y gráficos en modo alto contraste del sistema.',
    deliverables: [
      'Auditoría en Windows High Contrast sobre todos los componentes',
      'Fallback de colores del sistema para SVG y anillos focus-visible',
    ],
  },
];

const COMPLETED_MILESTONES = [
  {
    version: 'v0.6.0',
    components: String(CATALOG_ITEMS.length),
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
    focus: 'PixelInventory, PixelDialogue, DonutChart, GaugeChart, ContextMenu y sistema base de bordes redondeados Pixel Art.',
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
  const totalPending = V070_BORDERS_FOCUS.length + FUTURE_BACKLOG.length;
  const completedCount = COMPLETED_MILESTONES.length;

  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Flex gap={2} align="center" wrap="wrap">
          <Badge tone="primary">ROADMAP PÚBLICO</Badge>
          <Badge tone="secondary">ACTUAL: v{CATALOG_VERSION}</Badge>
          <Badge tone="info">PRÓXIMA: v0.7.0</Badge>
        </Flex>
        <h1 className="docs-h1">Roadmap y pendientes</h1>
        <p className="docs-lead">
          Seguimiento abierto de la evolución de MasitasUI. Con <strong>v{CATALOG_VERSION}</strong>{' '}
          quedaron listos los comandos CLI <code>theme</code> y <code>block</code>, el exportador de
          temas, el code-splitting de docs y Playwright E2E. La próxima versión{' '}
          <strong>v0.7.0</strong> estará dedicada a{' '}
          <strong>ampliar el uso de los bordes redondeados Pixel Art</strong> en toda la biblioteca.
        </p>
      </Stack>

      <Grid columns={3} gap={4}>
        <StatCard
          label="COMPONENTES PUBLICADOS"
          value={String(CATALOG_ITEMS.length)}
          delta={`v${CATALOG_VERSION} estable`}
          trend="up"
          hint="7 categorías + 4 blocks CLI"
          icon={<PixelIcon name="check" size={18} />}
        />
        <StatCard
          label="FOCO PRINCIPAL v0.7.0"
          value={String(V070_BORDERS_FOCUS.length)}
          delta="Bordes Pixel Art"
          trend="up"
          hint="Prop corners nativa en todo el catálogo"
          icon={<PixelIcon name="sparkles" size={18} />}
        />
        <StatCard
          label="INICIATIVAS PENDIENTES"
          value={String(totalPending)}
          delta={`${completedCount} versiones entregadas`}
          hint="v0.7.0 + v0.8.0+"
          icon={<PixelIcon name="code" size={18} />}
        />
      </Grid>

      <PixelPanel title="PROGRESO RUMBO A v1.0.0">
        <Stack gap={3}>
          <Progress
            value={completedCount}
            max={completedCount + 2}
            label={`Hitos completados (${completedCount} lanzamientos publicados)`}
            showValue
            segmented
            tone="primary"
          />
          <Alert tone="info" title="Próximo ciclo: v0.7.0 — Ampliación de bordes redondeados Pixel Art">
            El foco de <code>v0.7.0</code> es llevar <code>corners=&quot;sharp | pixel | pixel-lg&quot;</code>{' '}
            de forma nativa y consistente a contenedores, formularios, overlays, gráficos y
            componentes RPG sin depender de clases manuales ni recortar el relleno.
          </Alert>
        </Stack>
      </PixelPanel>

      <Tabs defaultValue="v070">
        <TabList aria-label="Etapas del roadmap">
          <Tab value="v070">v0.7.0 · Bordes Pixel ({V070_BORDERS_FOCUS.length})</Tab>
          <Tab value="future">v0.8.0+ · Evaluación ({FUTURE_BACKLOG.length})</Tab>
          <Tab value="done">Hitos entregados ({COMPLETED_MILESTONES.length})</Tab>
        </TabList>

        <TabPanel value="v070">
          <Stack gap={4}>
            <p style={{ margin: 0, color: 'var(--ms-color-text-muted)', fontSize: 14 }}>
              Objetivos dedicados a la expansión integral de bordes escalonados Pixel Art en{' '}
              <strong>v0.7.0</strong>.
            </p>
            <RoadmapCardList items={V070_BORDERS_FOCUS} />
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
        <Button onClick={() => navigate('/bordes')}>
          Probar laboratorio de bordes actual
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
            Proponer mejora en GitHub
          </Button>
        </a>
      </Flex>
    </Stack>
  );
}
