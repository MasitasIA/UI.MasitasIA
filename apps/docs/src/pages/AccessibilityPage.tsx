import {
  Alert,
  Badge,
  Card,
  CardBody,
  CardHeader,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from 'masitasui';

export function AccessibilityPage() {
  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Badge tone="success">WCAG 2.2 AA</Badge>
        <h1 className="docs-h1">Accesibilidad en MasitasUI</h1>
        <p className="docs-lead">
          La estética Pixel Art jamás debe comprometer la lectura, el foco por teclado ni la
          compatibilidad con tecnologías de asistencia. Estas son las garantías implementadas y
          verificadas por test en toda la biblioteca.
        </p>
      </Stack>

      <Grid columns={2} gap={4}>
        <Card>
          <CardHeader title="Semántica HTML nativa primero" />
          <CardBody>
            <code>Modal</code>, <code>Dialog</code>, <code>Drawer</code> y{' '}
            <code>CommandPalette</code> usan <code>&lt;dialog&gt;.showModal()</code> (top-layer,
            inercia de fondo y retorno de foco nativo). <code>Accordion</code> usa{' '}
            <code>&lt;details&gt;/&lt;summary&gt;</code>.
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Alto Contraste (forced-colors)" />
          <CardBody>
            <code>tokens.css</code> incluye un bloque completo{' '}
            <code>@media (forced-colors: active)</code> que mapea tokens a System Colors (
            <code>Canvas</code>, <code>CanvasText</code>, <code>Highlight</code>), restaura bordes
            sólidos sobre <code>clip-path</code> y traza gráficos SVG con <code>CanvasText</code>.
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Movimiento reducido" />
          <CardBody>
            Todas las animaciones <code>@keyframes</code> y componentes Canvas 2D respetan{' '}
            <code>prefers-reduced-motion: reduce</code> (validado automáticamente por la suite de
            auditoría).
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Auditoría automática con vitest-axe" />
          <CardBody>
            La suite de tests ejecuta comprobaciones de accesibilidad automatizadas con{' '}
            <code>vitest-axe</code>, pruebas de navegación por teclado y verificación de anuncios{' '}
            <code>role=&quot;alert&quot;</code> ante datos inválidos.
          </CardBody>
        </Card>
      </Grid>

      <Stack gap={3}>
        <h2 className="docs-h2">Mapa de navegación por teclado</h2>
        <Table caption="Atajos de teclado estándar" hideCaption striped compact>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Componente</TableHeaderCell>
              <TableHeaderCell>Teclas soportadas</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell><code>Tabs</code></TableCell>
              <TableCell><code>ArrowLeft</code>, <code>ArrowRight</code>, <code>Home</code>, <code>End</code></TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>DropdownMenu</code> / <code>ContextMenu</code></TableCell>
              <TableCell><code>ArrowDown</code>, <code>ArrowUp</code>, <code>Enter</code>, <code>Space</code>, <code>Escape</code></TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>Combobox</code> / <code>CommandPalette</code></TableCell>
              <TableCell><code>ArrowDown</code>, <code>ArrowUp</code>, <code>Enter</code>, <code>Escape</code> (y <code>Ctrl+K</code> en docs)</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>Modal</code> / <code>Dialog</code> / <code>Drawer</code></TableCell>
              <TableCell><code>Tab</code> / <code>Shift+Tab</code> contenido en top-layer, <code>Escape</code> para cerrar y devolver el foco</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>DatePicker</code></TableCell>
              <TableCell>Flechas en la grilla de días, cambio de mes/año y <code>Escape</code></TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>TreeView</code></TableCell>
              <TableCell><code>ArrowDown</code>, <code>ArrowUp</code>, <code>ArrowRight</code> (expandir), <code>ArrowLeft</code> (contraer)</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Stack>

      <Alert tone="info" title="Checklist de accesibilidad por componente">
        Cada ficha del catálogo incluye su propia sección <strong>Accesibilidad garantizada</strong>{' '}
        con los roles ARIA, atributos y comportamientos específicos de ese componente.
      </Alert>
    </Stack>
  );
}
