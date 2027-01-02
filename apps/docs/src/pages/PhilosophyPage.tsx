import {
  Alert,
  Badge,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Grid,
  PixelPanel,
  Stack,
} from 'masitasui';

export function PhilosophyPage() {
  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Badge tone="primary">CONCEPTO Y SISTEMA</Badge>
        <h1 className="docs-h1">Filosofía visual de MasitasUI</h1>
        <p className="docs-lead">
          Un sistema de diseño que combina la calidez táctil del Pixel Art con la claridad,
          accesibilidad y consistencia que exige una aplicación SaaS o e-commerce moderna en
          producción.
        </p>
      </Stack>

      <Grid columns={2} gap={4}>
        <Card>
          <CardHeader title="1. Geometría definida, cero blur" />
          <CardBody>
            En lugar de sombras difusas genéricas, uso desplazamientos sólidos múltiplos de{' '}
            <code>--ms-px</code>. Los botones se hunden físicamente esa misma distancia al
            pulsarlos, dando respuesta táctil inmediata.
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="2. Par tipográfico: Silkscreen + Quicksand" />
          <CardBody>
            Uso <strong>Masitas Pixel (Silkscreen)</strong> exclusivamente para títulos, botones,
            insignias y marcadores numéricos. El cuerpo de texto, tablas, formularios y párrafos
            emplean <strong>Quicksand</strong> autoalojada (con respaldo del sistema) para ofrecer
            lectura amigable y descansada sin perder personalidad.
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="3. Paleta inspirada en masitas" />
          <CardBody>
            Crema, chocolate, frutilla, dulce de leche, menta y arándano conforman rampas cálidas y
            reconocibles, calibradas para superar contraste WCAG AA tanto en modo claro como oscuro.
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="4. Movimiento por pasos discretos" />
          <CardBody>
            Las transiciones y loaders emplean <code>steps()</code> inspirados en animación por
            sprites, pausándose fuera del viewport (<code>IntersectionObserver</code>) y
            desactivándose automáticamente ante <code>prefers-reduced-motion: reduce</code>.
          </CardBody>
        </Card>
      </Grid>

      <Divider variant="pixel" label="DETALLE TÉCNICO" />

      <PixelPanel notched rivets>
        <Stack gap={2}>
          <h2 className="docs-h2">Motor CSS puro de bordes escalonados sin fugas subpixel</h2>
          <p style={{ margin: 0 }}>
            Los bordes rectos (<code>sharp</code>) emplean bordes sólidos y sombras duras
            múltiplos de <code>--ms-px</code>. Cuando elegís geometrías redondeadas (
            <code>pixel</code>, <code>pixel-lg</code>, <code>pixel-xl</code>, <code>pill</code> o{' '}
            <code>circle</code>), el motor matemático genera polígonos Bresenham con{' '}
            <code>clip-path: polygon(...)</code> y un pseudo-elemento <code>::after</code> con{' '}
            <code>polygon(evenodd)</code> que recorta únicamente el hueco interior, eliminando
            cualquier sangrado subpixel. En modo Alto Contraste (<code>forced-colors: active</code>),
            el motor restaura bordes nativos del sistema y anillos de foco <code>Highlight</code>{' '}
            automáticamente.
          </p>
        </Stack>
      </PixelPanel>

      <Alert tone="info" title="Independencia real por diseño">
        Todos los estilos viven dentro de <code>@layer masitas</code> y ningún componente importa un
        archivo barril ni exige un reset CSS global: instalar un botón en un proyecto existente jamás
        altera tus estilos base ni compite con Tailwind CSS v4.
      </Alert>
    </Stack>
  );
}
