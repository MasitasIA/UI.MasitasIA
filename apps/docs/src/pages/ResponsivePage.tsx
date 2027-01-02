import { Link } from 'react-router-dom';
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
import masitasConfig from '@masitasui/config';
import { CodeBlock } from '../components/CodeBlock';

export function ResponsivePage() {
  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Badge tone="accent">RESPONSIVE DESIGN</Badge>
        <h1 className="docs-h1">Diseño Responsive en MasitasUI</h1>
        <p className="docs-lead">
          Cómo se adaptan los layouts, tablas, menús y controles de MasitasUI entre escritorio,
          tablet y móvil, y cómo probar cualquier componente en el Responsive Preview integrado.
        </p>
      </Stack>

      <Table caption="Breakpoints y comportamiento de componentes" hideCaption striped compact>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Componente</TableHeaderCell>
            <TableHeaderCell>Comportamiento adaptativo</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell><code>Container</code></TableCell>
            <TableCell>Centra contenido con anchos máximos <code>sm (640px)</code>, <code>md (900px)</code>, <code>lg (1160px)</code> y <code>xl (1380px)</code> + padding fluido.</TableCell>
          </TableRow>
          <TableRow>
            <TableCell><code>Grid</code> / <code>BentoGrid</code></TableCell>
            <TableCell>Colapsan columnas automáticamente en pantallas pequeñas mediante <code>minmax(min(100%, ...), 1fr)</code> sin provocar scroll horizontal.</TableCell>
          </TableRow>
          <TableRow>
            <TableCell><code>Navbar</code> &amp; <code>Drawer</code></TableCell>
            <TableCell><code>Navbar</code> conmuta a menú móvil compacto; podés combinarlo con <code>Drawer</code> lateral para navegación unificada en <code>≤ 960px</code>.</TableCell>
          </TableRow>
          <TableRow>
            <TableCell><code>Table</code> &amp; <code>DataTable</code></TableCell>
            <TableCell>Contenedor con desplazamiento horizontal accesible y encabezado legible en pantallas angostas.</TableCell>
          </TableRow>
          <TableRow>
            <TableCell><code>Modal</code> &amp; <code>Dialog</code></TableCell>
            <TableCell>Ancho máximo acotado con <code>min(92vw, ...)</code> y scroll interno seguro sobre <code>&lt;dialog&gt;</code> nativo.</TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <Grid columns={2} gap={4}>
        <Card>
          <CardHeader title="Responsive Preview real en iframe" />
          <CardBody>
            En la ficha de cada componente (por ejemplo <Link to="/componentes/navbar">Navbar</Link>{' '}
            o <Link to="/componentes/bento-grid">BentoGrid</Link>), la barra de{' '}
            <strong>Viewport</strong> redimensiona el iframe del sandbox a <code>375px</code>,{' '}
            <code>768px</code>, <code>1280px</code> o cualquier ancho personalizado (
            <code>280–1440px</code>) evaluando <code>@media</code> queries reales.
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Paddings reactivos a --ms-px" />
          <CardBody>
            Las formas redondeadas (<code>pixel-xl</code>, <code>pill</code>, <code>circle</code>)
            calculan <code>--ms-corner-pad-x/y</code> dinámicamente con <code>max(...)</code> para
            que el texto nunca se recorte al cambiar de escala en pantallas táctiles.
          </CardBody>
        </Card>
      </Grid>

      <CodeBlock
        label="LAYOUT RESPONSIVE"
        code={`import { Container, Grid, Card, CardHeader, CardBody } from '${masitasConfig.packageName}';

export function ResponsiveDashboard() {
  return (
    <Container size="lg">
      <Grid columns={3} gap={4}>
        <Card><CardHeader title="Ventas" /><CardBody>1 columna en móvil, 3 en escritorio.</CardBody></Card>
        <Card><CardHeader title="Pedidos" /><CardBody>Sin overflow horizontal.</CardBody></Card>
        <Card><CardHeader title="Stock" /><CardBody>Escala fluida con --ms-space-*.</CardBody></Card>
      </Grid>
    </Container>
  );
}`}
      />

      <Alert tone="success" title="Verificación automatizada en 390×844">
        La suite E2E de Playwright comprueba ausencia de overflow horizontal y apertura correcta de
        menús móviles en viewport <code>390×844</code> antes de cada lanzamiento.
      </Alert>
    </Stack>
  );
}
