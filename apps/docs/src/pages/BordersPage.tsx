import { useState } from 'react';
import {
  Alert,
  Avatar,
  Badge,
  BentoGrid,
  BentoItem,
  Button,
  Card,
  CardBody,
  CardHeader,
  ChartsContainer,
  Combobox,
  DatePicker,
  Divider,
  EmptyState,
  Flex,
  Grid,
  IconButton,
  Input,
  MasitasProvider,
  PixelAvatar,
  PixelBarChart,
  PixelCard,
  PixelDialogue,
  PixelFrame,
  PixelIcon,
  PixelInventory,
  PixelPanel,
  Select,
  Stack,
  StatCard,
  Textarea,
  type CornerStyle,
  type PixelBorderStyle,
} from 'masitasui';
import { CodeBlock } from '../components/CodeBlock';
import { CATALOG_ITEMS } from '../generated/catalog';

const CORNER_OPTIONS: Array<{ value: CornerStyle; label: string; desc: string }> = [
  {
    value: 'sharp',
    label: 'Recto (sharp)',
    desc: 'Esquinas clásicas de 90° con sombra dura de bloque.',
  },
  {
    value: 'pixel',
    label: 'Pixel (1 paso)',
    desc: 'Recorte escalonado sutil de 1 paso (--ms-px) en las 4 esquinas.',
  },
  {
    value: 'pixel-lg',
    label: 'Pixel+ (2 pasos)',
    desc: 'Curva pixel art marcada de 2 escalones en CSS puro.',
  },
  {
    value: 'pixel-xl',
    label: 'Pixel XL (3 pasos)',
    desc: 'Curva Bresenham de 3 pasos reales (5→3→2→1) sin fugas de relleno.',
  },
  {
    value: 'pill',
    label: 'Cápsula (pill)',
    desc: 'Curva pixel art proporcional de extremo a extremo para botones, badges e inputs.',
  },
  {
    value: 'circle',
    label: 'Círculo (circle)',
    desc: 'Círculo pixel art Bresenham 16×16 con aspect-ratio: 1 para avatares, botones y medallas.',
  },
];

const BORDER_STYLE_OPTIONS: Array<{ value: PixelBorderStyle; label: string }> = [
  { value: 'solid', label: 'Solid' },
  { value: 'bevel', label: 'Bevel 3D' },
  { value: 'double', label: 'Double RPG' },
  { value: 'dashed', label: 'Dashed' },
  { value: 'none', label: 'None' },
];

const PX_OPTIONS = ['2px', '3px', '4px'];

export function BordersPage() {
  const [corner, setCorner] = useState<CornerStyle>('pixel-xl');
  const [borderStyle, setBorderStyle] = useState<PixelBorderStyle>('solid');
  const [px, setPx] = useState('2px');

  // Para contenedores rectangulares grandes evitamos forzar aspect-ratio: 1 cuando el usuario prueba 'circle'
  const boxCorner: CornerStyle = corner === 'circle' ? 'pixel-xl' : corner;

  const usageCode = `// 1. Prop nativa \`corners\` y \`borderStyle\` en 33 componentes clave:
<Button corners="${corner}" borderStyle="${borderStyle}">Iniciar partida</Button>
<Card corners="${boxCorner}" borderStyle="${borderStyle}">...</Card>
<Avatar name="MasitasIA" corners="circle" borderStyle="${borderStyle}" />
<IconButton corners="circle" borderStyle="${borderStyle}" label="Estrella" icon={<PixelIcon name="star" />} />

// 2. Contenedor utilitario <PixelFrame> con sombra dura drop-shadow incluso en círculos:
<PixelFrame corners="circle" borderStyle="${borderStyle}" size={88} tone="primary">
  <PixelIcon name="sparkles" size={28} />
</PixelFrame>

// 3. Herencia global opcional para botones o para TODA la app:
<MasitasProvider defaultCorners="${boxCorner}" defaultCornersScope="all">
  <App />
</MasitasProvider>`;

  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Flex gap={2} wrap="wrap" align="center">
          <Badge tone="primary" corners={boxCorner} borderStyle={borderStyle}>
            LABORATORIO DE BORDES PIXEL ART
          </Badge>
          <Badge tone="secondary" corners="pill">
            6 FORMAS · 5 ESTILOS · 100% CSS PURO
          </Badge>
        </Flex>
        <h1 className="docs-h1">Bordes redondeados y círculos Pixel Art</h1>
        <p className="docs-lead">
          Probá las <strong>6 geometrías escalonadas</strong> (<code>sharp</code>,{' '}
          <code>pixel</code>, <code>pixel-lg</code>, <code>pixel-xl</code>, <code>pill</code> y{' '}
          <code>circle</code>), los <strong>5 estilos de contorno</strong> (<code>solid</code>,{' '}
          <code>bevel</code>, <code>double</code>, <code>dashed</code> y <code>none</code>) y la
          herencia global <code>cornersScope=&quot;all&quot;</code> sobre toda la biblioteca.
        </p>
      </Stack>

      {/* Controles del laboratorio */}
      <Card corners={boxCorner} borderStyle={borderStyle}>
        <CardHeader
          title="Controles de prueba en vivo"
          subtitle={CORNER_OPTIONS.find((o) => o.value === corner)?.desc}
        />
        <CardBody>
          <Stack gap={4}>
            <Flex gap={2} wrap="wrap" role="group" aria-label="Elegir forma de esquinas">
              {CORNER_OPTIONS.map((opt) => (
                <Button
                  key={opt.value}
                  size="sm"
                  corners={opt.value === 'circle' ? 'pill' : opt.value}
                  variant={corner === opt.value ? 'primary' : 'outline'}
                  aria-pressed={corner === opt.value}
                  onClick={() => setCorner(opt.value)}
                >
                  {opt.label}
                </Button>
              ))}
            </Flex>

            <Flex gap={4} wrap="wrap" align="center" justify="between">
              <Flex gap={2} wrap="wrap" align="center" role="group" aria-label="Elegir estilo de borde">
                <span
                  style={{
                    fontFamily: 'var(--ms-font-mono)',
                    fontSize: 12,
                    color: 'var(--ms-color-text-muted)',
                  }}
                >
                  borderStyle:
                </span>
                {BORDER_STYLE_OPTIONS.map((opt) => (
                  <Button
                    key={opt.value}
                    size="sm"
                    corners="pixel"
                    borderStyle={opt.value}
                    variant={borderStyle === opt.value ? 'accent' : 'outline'}
                    aria-pressed={borderStyle === opt.value}
                    onClick={() => setBorderStyle(opt.value)}
                  >
                    {opt.label}
                  </Button>
                ))}
              </Flex>

              <Flex gap={1} align="center" role="group" aria-label="Escala del píxel base">
                <span
                  style={{
                    fontFamily: 'var(--ms-font-mono)',
                    fontSize: 12,
                    color: 'var(--ms-color-text-muted)',
                    marginRight: 4,
                  }}
                >
                  --ms-px:
                </span>
                {PX_OPTIONS.map((val) => (
                  <Button
                    key={val}
                    size="sm"
                    corners={boxCorner}
                    variant={px === val ? 'secondary' : 'outline'}
                    aria-pressed={px === val}
                    onClick={() => setPx(val)}
                  >
                    {val}
                  </Button>
                ))}
              </Flex>
            </Flex>
          </Stack>
        </CardBody>
      </Card>

      <CodeBlock label="USO EN CÓDIGO" code={usageCode} />

      {/* Zona de demostración con --ms-px local */}
      <div style={{ ['--ms-px' as string]: px }}>
        <Stack gap={6}>
          {/* 1. Círculos, Cápsulas y PixelFrame */}
          <Stack gap={3}>
            <h2 className="docs-h2">Círculos Pixel Art, Cápsulas y &lt;PixelFrame&gt;</h2>
            <Flex gap={4} wrap="wrap" align="center">
              <PixelFrame
                corners="circle"
                borderStyle={borderStyle}
                size={84}
                padding="none"
                tone="primary"
              >
                <PixelIcon name="star" size={26} />
              </PixelFrame>
              <PixelFrame
                corners="circle"
                borderStyle={borderStyle}
                size={84}
                padding="none"
                tone="secondary"
              >
                <PixelIcon name="heart" size={26} />
              </PixelFrame>
              <PixelFrame
                corners="circle"
                borderStyle={borderStyle}
                size={84}
                padding="none"
                tone="accent"
              >
                <PixelIcon name="sparkles" size={26} />
              </PixelFrame>
              <Avatar name="MasitasIA" size="xl" corners="circle" borderStyle={borderStyle} />
              <PixelAvatar seed="circle-hero" size={64} corners="circle" borderStyle={borderStyle} />
              <IconButton
                size="lg"
                corners="circle"
                borderStyle={borderStyle}
                variant="primary"
                label="Acción circular"
                icon={<PixelIcon name="plus" size={18} />}
              />
              <Button corners="pill" borderStyle={borderStyle} variant="primary">
                Botón Cápsula
              </Button>
              <Badge corners="pill" borderStyle={borderStyle} tone="accent" variant="solid">
                BADGE PILL
              </Badge>
            </Flex>
          </Stack>

          <Divider variant="pixel" label="COMPONENTES NATIVOS" />

          {/* 2. Botones y Badges */}
          <Stack gap={3}>
            <h2 className="docs-h2">Botones, IconButton y Badges</h2>
            <Flex gap={3} wrap="wrap" align="center">
              <Button corners={boxCorner} borderStyle={borderStyle} variant="primary">
                Primary
              </Button>
              <Button corners={boxCorner} borderStyle={borderStyle} variant="secondary">
                Secondary
              </Button>
              <Button corners={boxCorner} borderStyle={borderStyle} variant="accent">
                Accent
              </Button>
              <Button corners={boxCorner} borderStyle={borderStyle} variant="outline">
                Outline
              </Button>
              <Button corners={boxCorner} borderStyle={borderStyle} variant="danger">
                Danger
              </Button>
              <IconButton
                corners={corner}
                borderStyle={borderStyle}
                label="Favorito"
                icon={<PixelIcon name="heart" size={16} />}
              />
              <IconButton
                corners={corner}
                borderStyle={borderStyle}
                label="Estrella"
                icon={<PixelIcon name="star" size={16} />}
              />
            </Flex>
            <Flex gap={2} wrap="wrap" align="center">
              <Badge tone="primary" corners={boxCorner} borderStyle={borderStyle}>
                PRIMARY
              </Badge>
              <Badge tone="secondary" corners={boxCorner} borderStyle={borderStyle}>
                SECONDARY
              </Badge>
              <Badge tone="accent" corners={boxCorner} borderStyle={borderStyle}>
                ACCENT
              </Badge>
              <Badge tone="info" corners={boxCorner} borderStyle={borderStyle}>
                INFO
              </Badge>
            </Flex>
          </Stack>

          {/* 3. Tarjetas, Alertas y Contenedores */}
          <Stack gap={3}>
            <h2 className="docs-h2">Tarjetas, Alertas y Paneles</h2>
            <Grid columns={2} gap={4}>
              <Card corners={boxCorner} borderStyle={borderStyle}>
                <CardHeader
                  title="Card con props nativas"
                  subtitle={`corners="${boxCorner}" · borderStyle="${borderStyle}"`}
                />
                <CardBody>
                  Contenedor con esquinas escalonadas Bresenham sin bordes borrosos ni fugas de
                  relleno.
                </CardBody>
              </Card>
              <PixelCard
                corners={boxCorner}
                borderStyle={borderStyle}
                rarity="legendary"
                badge="PIXEL CARD"
                title="Reliquia Pixel"
                subtitle="Compatible con las 6 formas y 5 estilos de contorno."
              />
              <PixelPanel corners={boxCorner} borderStyle={borderStyle} title="PIXEL PANEL">
                Panel retro reutilizable con <code>corners=&quot;{boxCorner}&quot;</code>.
              </PixelPanel>
              <StatCard
                corners={boxCorner}
                borderStyle={borderStyle}
                label="COMPONENTES"
                value={String(CATALOG_ITEMS.length)}
                delta="CSS puro"
                trend="up"
                icon={<PixelIcon name="sparkles" size={18} />}
              />
            </Grid>

            <Grid columns={2} gap={4}>
              <Alert
                corners={boxCorner}
                borderStyle={borderStyle}
                tone="info"
                title="Alert informativo"
              >
                Usá <code>corners=&quot;{boxCorner}&quot;</code> y{' '}
                <code>borderStyle=&quot;{borderStyle}&quot;</code> directamente como props.
              </Alert>
              <Alert
                corners={boxCorner}
                borderStyle={borderStyle}
                tone="success"
                title="Alert de éxito"
              >
                Conserva contraste accesible y foco interno visible en modo claro y oscuro.
              </Alert>
            </Grid>

            <EmptyState
              corners={boxCorner}
              borderStyle={borderStyle}
              tone="primary"
              title="EmptyState pixel redondeado"
              description="Compatible nativamente con todas las geometrías y estilos de contorno."
              action={
                <Button size="sm" corners={boxCorner} borderStyle={borderStyle}>
                  Acción principal
                </Button>
              }
            />

            <BentoGrid columns={2}>
              <BentoItem
                corners={boxCorner}
                borderStyle={borderStyle}
                eyebrow="LAYOUT"
                title="BentoItem"
                description="Acepta corners y borderStyle como props nativas."
                icon={<PixelIcon name="code" size={18} />}
              />
              <BentoItem
                corners={boxCorner}
                borderStyle={borderStyle}
                eyebrow="HERENCIA"
                title="MasitasProvider cornersScope"
                description="Podés propagar el estilo a toda tu app sin repetir props."
                tone="primary"
                icon={<PixelIcon name="settings" size={18} />}
              />
            </BentoGrid>
          </Stack>

          {/* 4. Formularios */}
          <Stack gap={3}>
            <h2 className="docs-h2">Controles de formulario</h2>
            <Grid columns={2} gap={4}>
              <Input
                corners={boxCorner}
                borderStyle={borderStyle}
                aria-label="Campo de texto con borde pixel"
                placeholder="Input con borde pixel…"
                leftAddon={<PixelIcon name="search" size={14} />}
              />
              <Select
                corners={boxCorner}
                borderStyle={borderStyle}
                aria-label="Selector con borde pixel"
                defaultValue="pixel-xl"
                options={[
                  { value: 'sharp', label: 'Recto' },
                  { value: 'pixel', label: 'Pixel (1 paso)' },
                  { value: 'pixel-lg', label: 'Pixel+ (2 pasos)' },
                  { value: 'pixel-xl', label: 'Pixel XL (3 pasos)' },
                  { value: 'pill', label: 'Cápsula (pill)' },
                ]}
              />
              <DatePicker
                corners={boxCorner}
                borderStyle={borderStyle}
                label="Fecha con borde pixel"
                defaultValue="2027-01-01"
              />
              <Combobox
                corners={boxCorner}
                borderStyle={borderStyle}
                label="Combobox de ejemplo"
                defaultValue="react"
                options={[
                  { value: 'react', label: 'React 19' },
                  { value: 'nextjs', label: 'Next.js' },
                  { value: 'vite', label: 'Vite' },
                ]}
              />
            </Grid>
            <Textarea
              corners={boxCorner}
              borderStyle={borderStyle}
              aria-label="Área de texto con borde pixel"
              rows={2}
              placeholder="Textarea envuelto con borde pixel redondeado real…"
            />
          </Stack>

          {/* 5. Herencia global cornersScope="all" */}
          <Stack gap={3}>
            <h2 className="docs-h2">Herencia global con cornersScope=&quot;all&quot;</h2>
            <MasitasProvider scope="local" corners={boxCorner} cornersScope="all">
              <div
                style={{
                  padding: 16,
                  border: '2px dashed var(--ms-color-border-muted)',
                  display: 'grid',
                  gap: 12,
                }}
              >
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ms-color-text-muted)' }}>
                  Ninguno de estos 3 elementos pasa la prop <code>corners</code>: todos heredan{' '}
                  <code>{boxCorner}</code> desde <code>&lt;MasitasProvider cornersScope=&quot;all&quot;&gt;</code>.
                </p>
                <Flex gap={3} wrap="wrap" align="center">
                  <Button size="sm">Botón heredado</Button>
                  <Badge tone="primary">Badge heredado</Badge>
                  <Input
                    size="sm"
                    aria-label="Input heredado"
                    placeholder="Input heredado…"
                    style={{ maxWidth: 220 }}
                  />
                </Flex>
              </div>
            </MasitasProvider>
          </Stack>

          {/* 6. Pixel Art y Data Viz */}
          <Stack gap={3}>
            <h2 className="docs-h2">Pixel Art y Data Visualization</h2>
            <PixelDialogue
              corners={boxCorner}
              borderStyle={borderStyle}
              speaker="GUÍA PIXEL"
              text="Cajas de diálogo RPG, inventarios, contenedores de gráficos y barras adoptan las 6 formas y los 5 estilos de contorno."
              speed={0}
            />
            <Grid columns={2} gap={4}>
              <PixelInventory
                corners={boxCorner}
                borderStyle={borderStyle}
                slots={4}
                columns={4}
                items={[
                  { id: '1', name: 'Poción', rarity: 'common', icon: 'heart', quantity: 3 },
                  { id: '2', name: 'Gema', rarity: 'rare', icon: 'star' },
                  { id: '3', name: 'Reliquia', rarity: 'legendary', icon: 'sparkles' },
                ]}
              />
              <ChartsContainer
                corners={boxCorner}
                borderStyle={borderStyle}
                title="ChartsContainer"
                subtitle={`Estilo activo: ${boxCorner} · ${borderStyle}`}
              >
                <PixelBarChart
                  height={120}
                  corners={boxCorner}
                  data={[
                    { label: 'Recto', value: 40 },
                    { label: 'Pixel', value: 78 },
                    { label: 'Pixel XL', value: 94 },
                  ]}
                />
              </ChartsContainer>
            </Grid>
          </Stack>
        </Stack>
      </div>
    </Stack>
  );
}
