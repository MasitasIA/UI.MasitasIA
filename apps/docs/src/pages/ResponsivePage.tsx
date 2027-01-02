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

      <Alert tone="info" title="Contención responsive por defecto y opt-out explícito (v1.1.1)">
        Por defecto, todos los componentes <code>.ms-*</code> aplican contención segura (
        <code>max-width: 100%</code>, <code>min-width: 0</code>, <code>overflow-wrap</code> y
        colapso automático de columnas en <code>Grid</code> / <code>BentoGrid</code> según el ancho
        real del contenedor). Si en un caso puntual necesitás ignorar esta regla:
        <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
          <li>
            En cualquier componente o contenedor: agregá <code>data-ms-fit=&quot;off&quot;</code> o
            la clase <code>.ms-no-fit</code>.
          </li>
          <li>
            En <code>&lt;Grid&gt;</code> o <code>&lt;BentoGrid&gt;</code>: pasá{' '}
            <code>responsive=&#123;false&#125;</code> para mantener las columnas fijas sin colapsar.
          </li>
        </ul>
      </Alert>

      <Alert tone="success" title="Verificación automatizada en 360px, 390px y 768px">
        La suite E2E de Playwright comprueba ausencia de overflow horizontal tanto en el documento
        como dentro de tarjetas y grids en viewports móviles y tablet antes de cada lanzamiento.
      </Alert>
    </Stack>
  );
}
