import {
  Badge,
  Divider,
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

export function HooksPage() {
  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Badge tone="secondary">API PROGRAMÁTICA</Badge>
        <h1 className="docs-h1">Hooks y Utilidades</h1>
        <p className="docs-lead">
          Referencia de los hooks de React y utilidades puras exportadas públicamente desde{' '}
          <code>{masitasConfig.packageName}</code>.
        </p>
      </Stack>

      <Stack gap={3}>
        <h2 className="docs-h2">Hooks de contexto y estado</h2>
        <Table caption="Hooks públicos de MasitasUI" hideCaption striped compact>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Hook</TableHeaderCell>
              <TableHeaderCell>Descripción</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell><code>useTheme()</code></TableCell>
              <TableCell>Accede y modifica <code>theme</code>, <code>resolvedTheme</code>, <code>toggleTheme</code>, <code>corners</code>, <code>setCorners</code> y <code>cornersScope</code> dentro de <code>&lt;MasitasProvider&gt;</code>.</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>useToast()</code></TableCell>
              <TableCell>Dispara, cierra o limpia notificaciones (<code>toast</code>, <code>dismiss</code>, <code>clear</code>) dentro de <code>&lt;ToastProvider&gt;</code>.</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>useFormFieldContext()</code></TableCell>
              <TableCell>Permite crear controles personalizados que hereden <code>id</code>, <code>invalid</code>, <code>disabled</code>, <code>required</code> y <code>describedBy</code> desde <code>&lt;FormField&gt;</code>.</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>useControllableState(opts)</code></TableCell>
              <TableCell>Gestiona patrones controlados y no controlados (<code>value</code> / <code>defaultValue</code> / <code>onChange</code>) de forma uniforme.</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>useReducedMotion()</code></TableCell>
              <TableCell>Devuelve <code>true</code> cuando el sistema solicita <code>prefers-reduced-motion: reduce</code> (seguro en SSR).</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>useInView(ref, options)</code></TableCell>
              <TableCell>Detecta visibilidad en viewport con <code>IntersectionObserver</code> para pausar animaciones fuera de pantalla.</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Stack>

      <Divider variant="pixel" label="UTILIDADES" />

      <Stack gap={3}>
        <h2 className="docs-h2">Utilidades de temas, clases, bordes y matrices pixel art</h2>
        <Table caption="Utilidades públicas de MasitasUI" hideCaption striped compact>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Utilidad</TableHeaderCell>
              <TableHeaderCell>Descripción</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell><code>createTheme(options)</code></TableCell>
              <TableCell>Genera un mapa tipado de variables <code>--ms-*</code> (colores claro/oscuro, <code>px</code>, <code>borderWidth</code>, <code>spacing</code>, <code>fonts</code>, <code>shadows</code>, <code>focus</code>).</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>themeToCss(selector, vars)</code></TableCell>
              <TableCell>Serializa el resultado de <code>createTheme()</code> en una regla CSS lista para guardar o inyectar.</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>cornerClasses(corners, borderStyle)</code></TableCell>
              <TableCell>Genera las clases CSS del motor de esquinas pixel art (<code>.ms-corners-*</code> y <code>.ms-border-*</code>).</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>cx(...classes)</code></TableCell>
              <TableCell>Concatena nombres de clase ignorando valores falsy sin dependencias externas.</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>composeRefs(...refs)</code></TableCell>
              <TableCell>Combina múltiples refs (callback u objeto) en un solo ref estable.</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>Portal</code></TableCell>
              <TableCell>Renderiza contenido en <code>document.body</code> de forma segura en SSR.</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>matrixToPath / mirrorMatrix / rotateMatrix</code></TableCell>
              <TableCell>Convierte matrices ASCII de píxeles en rutas SVG optimizadas para íconos y sprites propios.</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Stack>

      <CodeBlock
        label="EJEMPLO: CREATETHEME + USETHEME"
        code={`import { Button, createTheme, MasitasProvider, useTheme } from '${masitasConfig.packageName}';

const custom = createTheme({
  colors: { primary: ['#157c5b', '#55d6a6'] },
  px: 3,
  spacing: 1.1,
});

function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useTheme();
  return <Button onClick={toggleTheme}>Modo actual: {resolvedTheme}</Button>;
}

export function App() {
  return (
    <MasitasProvider customTheme={custom}>
      <ThemeToggle />
    </MasitasProvider>
  );
}`}
      />
    </Stack>
  );
}
