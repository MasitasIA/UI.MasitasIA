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
          Un sistema de diseño que combina la calidez táctil de los videojuegos clásicos con la
          claridad, accesibilidad y orden que exige una aplicación moderna en producción.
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
          <CardHeader title="2. Par tipográfico equilibrado" />
          <CardBody>
            Elijo <strong>Masitas Pixel (Silkscreen)</strong> exclusivamente para títulos, botones,
            insignias y marcadores numéricos. El cuerpo de texto, tablas y formularios emplea una
            pila sans-serif del sistema para lectura extensa sin fatiga.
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
          <h2 className="docs-h2">Por qué evito clip-path en bordes escalonados</h2>
          <p style={{ margin: 0 }}>
            Muchos kits retro recortan esquinas con <code>clip-path: polygon(...)</code>, lo que
            mutila tanto las sombras proyectadas como el anillo de foco <code>:focus-visible</code>.
            En MasitasUI construyo las esquinas escalonadas con <code>box-shadow</code> multicapa,
            manteniendo intacta la accesibilidad por teclado.
          </p>
        </Stack>
      </PixelPanel>

      <Alert tone="info" title="Independencia real por diseño">
        Ningún componente importa un archivo barril ni exige un reset CSS global: instalar un botón
        en un dashboard existente jamás altera tus estilos base.
      </Alert>
    </Stack>
  );
}
