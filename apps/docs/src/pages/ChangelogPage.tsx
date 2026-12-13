import { Link } from 'react-router-dom';
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Flex,
  Stack,
} from 'masitasui';
import { CATALOG_VERSION } from '../generated/catalog';

interface ReleaseEntry {
  version: string;
  date: string;
  tag: 'Actual' | 'Estable' | 'Inicial';
  tone: 'primary' | 'secondary' | 'neutral';
  summary: string;
  highlights: string[];
  newComponents?: Array<{ name: string; label: string }>;
}

const RELEASES: ReleaseEntry[] = [
  {
    version: '0.3.0',
    date: '2026-12',
    tag: 'Actual',
    tone: 'primary',
    summary:
      'Segunda tanda de expansión del catálogo (69 componentes totales) con foco en Pixel Art RPG, Data Visualization y menú contextual nativo.',
    highlights: [
      'Nuevos componentes: PixelInventory, PixelDialogue, DonutChart, GaugeChart y ContextMenu.',
      'Sistema de bordes redondeados pixel art en CSS puro (sharp, pixel y pixel-lg): prop corners en Button y PixelBarChart, soporte global en MasitasProvider (data-corners), clases utilitarias .ms-corners-pixel / .ms-corners-pixel-lg y laboratorio interactivo en /bordes.',
      'Snapshot histórico de 0.2.0 archivado para preservar compatibilidad y calcular la última versión modificada de cada componente en el sidebar.',
      'Secciones dedicadas de Changelog (/changelog), Licencia MIT (/licencia) y enlaces al portafolio y repositorio desde el pie de página.',
      'Correcciones de roles ARIA en PixelInventory y DatePicker verificadas con vitest-axe, y contexto estable en ThemeProvider.',
    ],
    newComponents: [
      { name: 'pixel-inventory', label: 'PixelInventory' },
      { name: 'pixel-dialogue', label: 'PixelDialogue' },
      { name: 'donut-chart', label: 'DonutChart' },
      { name: 'gauge-chart', label: 'GaugeChart' },
      { name: 'context-menu', label: 'ContextMenu' },
    ],
  },
  {
    version: '0.2.0',
    date: '2026-12',
    tag: 'Estable',
    tone: 'secondary',
    summary:
      'Salto de seguridad, arquitectura de documentación, CLI avanzado y primera tanda de 6 nuevos componentes Core UI (64 componentes).',
    highlights: [
      'LiveEditor aislado mediante <iframe sandbox="allow-scripts"> con comunicación autenticada vía postMessage, estados de ejecución y expansión automática para desplegables.',
      'CLI reforzado con validación estricta de manifiestos, protección contra path traversal, timeouts/límites de descarga y nuevos comandos: update, remove y doctor.',
      'Migración de HashRouter a BrowserRouter con redirección automática de enlaces heredados, SEO dinámico por ruta, sitemap.xml, robots.txt y búsqueda global Ctrl+K.',
      'Dogfooding completo en la web de docs con los nuevos Drawer, CommandPalette y EmptyState, más vista comparativa de variantes y estados.',
      'Matriz de CI ampliada a Node 20/22, React 18/19, apps de integración Vite y Next.js SSR, y pruebas de hidratación y teclado.',
    ],
    newComponents: [
      { name: 'date-picker', label: 'DatePicker' },
      { name: 'combobox', label: 'Combobox' },
      { name: 'command-palette', label: 'CommandPalette' },
      { name: 'file-upload', label: 'FileUpload' },
      { name: 'empty-state', label: 'EmptyState' },
      { name: 'drawer', label: 'Drawer' },
    ],
  },
  {
    version: '0.1.0',
    date: '2026-12',
    tag: 'Inicial',
    tone: 'neutral',
    summary:
      'Lanzamiento fundacional de MasitasUI (@masitasia/ui) con 58 componentes, sistema de tokens en @layer masitas, CLI + Registry y documentación interactiva.',
    highlights: [
      '58 componentes iniciales distribuidos en 7 categorías: Core UI, Layouts, Pixel Art, Fondos, Animaciones, Efectos y Data Visualization.',
      'Distribución dual desde una única fuente de verdad: instalación selectiva vía CLI + Registry y paquete npm con tree-shaking.',
      'Modo claro/oscuro basado en color-scheme + light-dark(), fuente Silkscreen autoalojada (SIL OFL 1.1) y cero dependencias visuales externas.',
      'Despliegue en Cloudflare Workers con dominio propio ui.masitasia.com.ar.',
    ],
  },
];

export function ChangelogPage() {
  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Flex gap={2} align="center" wrap="wrap">
          <Badge tone="primary">HISTORIAL DE VERSIONES</Badge>
          <Badge tone="secondary">v{CATALOG_VERSION}</Badge>
        </Flex>
        <h1 className="docs-h1">Changelog</h1>
        <p className="docs-lead">
          Registro cronológico de lanzamientos, nuevos componentes, mejoras de seguridad y cambios
          del CLI y la documentación de MasitasUI.
        </p>
      </Stack>

      <Stack gap={4}>
        {RELEASES.map((rel) => (
          <Card key={rel.version}>
            <CardHeader
              title={`v${rel.version}`}
              subtitle={rel.date}
              action={<Badge tone={rel.tone}>{rel.tag}</Badge>}
            />
            <CardBody>
              <Stack gap={3}>
                <p style={{ margin: 0 }}>{rel.summary}</p>
                <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 6, fontSize: 14 }}>
                  {rel.highlights.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                {rel.newComponents && rel.newComponents.length > 0 && (
                  <>
                    <Divider />
                    <Flex gap={2} wrap="wrap" align="center">
                      <span
                        style={{
                          fontFamily: 'var(--ms-font-display)',
                          fontSize: 11,
                          color: 'var(--ms-color-text-muted)',
                        }}
                      >
                        NUEVOS COMPONENTES:
                      </span>
                      {rel.newComponents.map((comp) => (
                        <Link
                          key={comp.name}
                          to={`/componentes/${comp.name}`}
                          style={{ textDecoration: 'none' }}
                        >
                          <Badge tone="info">{comp.label} →</Badge>
                        </Link>
                      ))}
                    </Flex>
                  </>
                )}
              </Stack>
            </CardBody>
          </Card>
        ))}
      </Stack>
    </Stack>
  );
}
