import { Link } from 'react-router-dom';
import {
  Alert,
  Badge,
  Divider,
  Flex,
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

const { semanticColors, scales } = masitasConfig.tokens;

export function TokensPage() {
  const colorEntries = Object.entries(semanticColors);

  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Flex gap={2} wrap="wrap" align="center">
          <Badge tone="primary">DESIGN TOKENS</Badge>
          <Badge tone="accent">{colorEntries.length} COLORES SEMÁNTICOS</Badge>
        </Flex>
        <h1 className="docs-h1">Design Tokens y Personalización CSS</h1>
        <p className="docs-lead">
          Referencia completa de todas las variables <code>--ms-*</code> generadas en{' '}
          <code>tokens.css</code>, convenciones de clases <code>.ms-*</code> y estrategia de capas{' '}
          <code>@layer masitas</code>.
        </p>
      </Stack>

      <Alert tone="info" title="Regla de capas (@layer masitas)">
        Todos los estilos de MasitasUI viven dentro de <code>@layer masitas</code>. Cualquier CSS
        sin capa que escribas en tu proyecto gana automáticamente por cascada sin necesidad de usar{' '}
        <code>!important</code>. Si usás Tailwind CSS v4, declará{' '}
        <code>@layer theme, base, masitas, components, utilities;</code>.
      </Alert>

      {/* Tipografía */}
      <Stack gap={3}>
        <h2 className="docs-h2">Tipografía (Silkscreen + Quicksand)</h2>
        <Table caption="Tokens tipográficos" hideCaption striped compact>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Token</TableHeaderCell>
              <TableHeaderCell>Valor</TableHeaderCell>
              <TableHeaderCell>Uso recomendado</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell><code>--ms-font-display</code></TableCell>
              <TableCell><code>{scales.font.display}</code></TableCell>
              <TableCell>Títulos, botones, badges, encabezados y KPIs (Silkscreen embebida).</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>--ms-font-body</code></TableCell>
              <TableCell><code>{scales.font.body}</code></TableCell>
              <TableCell>Párrafos, formularios, tablas y lectura extensa (Quicksand embebida).</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><code>--ms-font-mono</code></TableCell>
              <TableCell><code>{scales.font.mono}</code></TableCell>
              <TableCell>Bloques de código, comandos CLI y valores numéricos técnicos.</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Stack>

      {/* Escalas */}
      <Stack gap={3}>
        <h2 className="docs-h2">Escalas: píxel base, espaciado, tamaño, z-index y motion</h2>
        <Table caption="Tokens de escala" hideCaption striped compact>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Grupo</TableHeaderCell>
              <TableHeaderCell>Variables</TableHeaderCell>
              <TableHeaderCell>Valores por defecto</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell><strong>Unidad pixel</strong></TableCell>
              <TableCell><code>--ms-px</code>, <code>--ms-border-width</code></TableCell>
              <TableCell><code>{scales.px}</code> (escala bordes, esquinas y sombras)</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><strong>Espaciado</strong></TableCell>
              <TableCell><code>--ms-space-0</code> … <code>--ms-space-12</code></TableCell>
              <TableCell><code>0</code>, <code>4px</code>, <code>8px</code>, <code>12px</code>, <code>16px</code> … <code>96px</code></TableCell>
            </TableRow>
            <TableRow>
              <TableCell><strong>Tamaños de texto</strong></TableCell>
              <TableCell><code>--ms-text-xs</code> … <code>--ms-text-4xl</code></TableCell>
              <TableCell><code>0.75rem</code> a <code>3rem</code></TableCell>
            </TableRow>
            <TableRow>
              <TableCell><strong>Sombras duras</strong></TableCell>
              <TableCell><code>--ms-shadow-sm / md / lg</code></TableCell>
              <TableCell>Desplazamientos sólidos <code>1× / 2× / 4× --ms-px</code> sin blur</TableCell>
            </TableRow>
            <TableRow>
              <TableCell><strong>Z-index</strong></TableCell>
              <TableCell><code>--ms-z-dropdown</code> … <code>--ms-z-tooltip</code></TableCell>
              <TableCell><code>1000</code>, <code>1100</code>, <code>1200</code>, <code>1300</code>, <code>1400</code></TableCell>
            </TableRow>
            <TableRow>
              <TableCell><strong>Animación</strong></TableCell>
              <TableCell><code>--ms-duration-fast/base/slow</code>, <code>--ms-ease-steps</code></TableCell>
              <TableCell><code>90ms / 160ms / 280ms</code>, <code>steps(4, jump-end)</code></TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Stack>

      {/* Personalización por CSS */}
      <Stack gap={3}>
        <h2 className="docs-h2">Personalización con clases .ms-* y overrides CSS</h2>
        <CodeBlock
          label="CUSTOM.CSS"
          code={`/* 1. Sobrescribir tokens globales en :root (modo claro y oscuro) */
:root {
  --ms-primary-light: #6f3bbf;
  --ms-primary-dark: #b98cff;
  --ms-px: 3px;
}

/* 2. Personalizar un bloque o componente puntual con clase .ms-* */
.mi-checkout .ms-btn--primary {
  --ms-btn-bg: #157c5b;
  --ms-btn-fg: #ffffff;
}`}
        />
        <p style={{ margin: 0, fontSize: 14 }}>
          ¿Preferís generar tu tema visualmente con vista previa Claro/Oscuro y verificación WCAG?{' '}
          <Link to="/temas">Abrí el Personalizador Visual en /temas →</Link>
        </p>
      </Stack>

      <Divider variant="pixel" label="COLORES SEMÁNTICOS" />

      <Stack gap={3}>
        <h2 className="docs-h2">Tabla completa de colores semánticos (--ms-color-*)</h2>
        <Table caption="Colores semánticos de MasitasUI" hideCaption striped compact>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Variable</TableHeaderCell>
              <TableHeaderCell>Modo Claro</TableHeaderCell>
              <TableHeaderCell>Modo Oscuro</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {colorEntries.map(([name, [light, dark]]) => (
              <TableRow key={name}>
                <TableCell>
                  <code>--ms-color-{name}</code>
                </TableCell>
                <TableCell>
                  <Flex gap={2} align="center">
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        display: 'inline-block',
                        backgroundColor: light,
                        border: '1px solid var(--ms-color-border)',
                      }}
                    />
                    <code>{light}</code>
                  </Flex>
                </TableCell>
                <TableCell>
                  <Flex gap={2} align="center">
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        display: 'inline-block',
                        backgroundColor: dark,
                        border: '1px solid var(--ms-color-border)',
                      }}
                    />
                    <code>{dark}</code>
                  </Flex>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Stack>
    </Stack>
  );
}
