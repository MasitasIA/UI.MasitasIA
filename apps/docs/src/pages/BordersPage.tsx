import { useState } from 'react';
import {
  Alert,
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
  EmptyState,
  Flex,
  Grid,
  IconButton,
  Input,
  PixelBarChart,
  PixelCard,
  PixelDialogue,
  PixelIcon,
  PixelInventory,
  PixelPanel,
  Select,
  Stack,
  StatCard,
  Textarea,
  type ButtonCorners,
} from 'masitasui';
import { CodeBlock } from '../components/CodeBlock';
import { CATALOG_ITEMS } from '../generated/catalog';

const CORNER_OPTIONS: Array<{ value: ButtonCorners; label: string; desc: string }> = [
  {
    value: 'sharp',
    label: 'Recto (sharp)',
    desc: 'Esquinas clásicas de 90° con sombra dura de bloque.',
  },
  {
    value: 'pixel',
    label: 'Pixel (1 escalón)',
    desc: 'Recorte escalonado de 1 paso (--ms-px) en las 4 esquinas.',
  },
  {
    value: 'pixel-lg',
    label: 'Pixel+ (2 escalones)',
    desc: 'Curva pixel art pronunciada de 2 pasos, 100% CSS puro.',
  },
];

const PX_OPTIONS = ['2px', '3px', '4px'];

export function BordersPage() {
  const [corner, setCorner] = useState<ButtonCorners>('pixel');
  const [px, setPx] = useState('2px');

  const cornerClass =
    corner === 'sharp'
      ? 'ms-corners-sharp'
      : corner === 'pixel'
        ? 'ms-corners-pixel'
        : 'ms-corners-pixel-lg';

  const usageCode =
    corner === 'sharp'
      ? `// Esquinas rectas clásicas (por defecto en contenedores)
<Button corners="sharp">Iniciar partida</Button>
<Card className="ms-corners-sharp">...</Card>`
      : `// 1. En botones con prop dedicada:
<Button corners="${corner}">Iniciar partida</Button>

// 2. En cualquier otro componente compatible con clase utilitaria:
<Card className="${cornerClass}">...</Card>
<Alert className="${cornerClass}" tone="info" title="Aviso">...</Alert>
<PixelPanel className="${cornerClass}">...</PixelPanel>

// 3. O de forma global para botones desde MasitasProvider:
<MasitasProvider defaultCorners="${corner}">
  <App />
</MasitasProvider>`;

  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Badge tone="primary" className={cornerClass}>
          LABORATORIO DE BORDES
        </Badge>
        <h1 className="docs-h1">Bordes redondeados Pixel Art</h1>
        <p className="docs-lead">
          Probá los tres estilos de esquinas escalonadas en CSS puro (<code>sharp</code>,{' '}
          <code>pixel</code> y <code>pixel-lg</code>) sobre todos los componentes compatibles y
          ajustá el tamaño del píxel base para ver cómo escala cada escalón.
        </p>
      </Stack>

      {/* Controles del laboratorio */}
      <Card className={cornerClass}>
        <CardHeader
          title="Controles de prueba en vivo"
          subtitle={CORNER_OPTIONS.find((o) => o.value === corner)?.desc}
        />
        <CardBody>
          <Flex gap={4} wrap="wrap" align="center" justify="between">
            <Flex gap={2} wrap="wrap" role="group" aria-label="Elegir estilo de borde">
              {CORNER_OPTIONS.map((opt) => (
                <Button
                  key={opt.value}
                  size="sm"
                  corners={opt.value}
                  variant={corner === opt.value ? 'primary' : 'outline'}
                  aria-pressed={corner === opt.value}
                  onClick={() => setCorner(opt.value)}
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
                  corners={corner}
                  variant={px === val ? 'secondary' : 'outline'}
                  aria-pressed={px === val}
                  onClick={() => setPx(val)}
                >
                  {val}
                </Button>
              ))}
            </Flex>
          </Flex>
        </CardBody>
      </Card>

      <CodeBlock label="USO EN CÓDIGO" code={usageCode} />

      {/* Zona de demostración con --ms-px local */}
      <div style={{ ['--ms-px' as string]: px }}>
        <Stack gap={6}>
          {/* 1. Botones y Badges */}
          <Stack gap={3}>
            <h2 className="docs-h2">Botones, IconButton y Badges</h2>
            <Flex gap={3} wrap="wrap" align="center">
              <Button corners={corner} variant="primary">
                Primary
              </Button>
              <Button corners={corner} variant="secondary">
                Secondary
              </Button>
              <Button corners={corner} variant="accent">
                Accent
              </Button>
              <Button corners={corner} variant="outline">
                Outline
              </Button>
              <Button corners={corner} variant="danger">
                Danger
              </Button>
              <IconButton
                className={cornerClass}
                label="Favorito"
                icon={<PixelIcon name="heart" size={16} />}
              />
              <IconButton
                className={cornerClass}
                label="Estrella"
                icon={<PixelIcon name="star" size={16} />}
              />
            </Flex>
            <Flex gap={2} wrap="wrap" align="center">
              <Badge tone="primary" className={cornerClass}>
                PRIMARY
              </Badge>
              <Badge tone="secondary" className={cornerClass}>
                SECONDARY
              </Badge>
              <Badge tone="accent" className={cornerClass}>
                ACCENT
              </Badge>
              <Badge tone="info" className={cornerClass}>
                INFO
              </Badge>
            </Flex>
          </Stack>

          {/* 2. Tarjetas, Alertas y Contenedores */}
          <Stack gap={3}>
            <h2 className="docs-h2">Tarjetas, Alertas y Paneles</h2>
            <Grid columns={2} gap={4}>
              <Card className={cornerClass}>
                <CardHeader title="Card con borde pixel" subtitle={cornerClass} />
                <CardBody>
                  Contenedor general con esquinas escalonadas sin bordes suaves ni anti-aliasing.
                </CardBody>
              </Card>
              <PixelCard
                className={cornerClass}
                rarity="legendary"
                badge="PIXEL CARD"
                title="Reliquia Pixel"
                subtitle="Compatible con las 3 variantes de esquina."
              />
              <PixelPanel className={cornerClass} title="PIXEL PANEL">
                Panel retro reutilizable con clase <code>{cornerClass}</code>.
              </PixelPanel>
              <StatCard
                className={cornerClass}
                label="COMPONENTES"
                value={String(CATALOG_ITEMS.length)}
                delta="CSS puro"
                trend="up"
                icon={<PixelIcon name="sparkles" size={18} />}
              />
            </Grid>

            <Grid columns={2} gap={4}>
              <Alert className={cornerClass} tone="info" title="Alert informativo">
                Aplica <code>{cornerClass}</code> directamente en la prop <code>className</code>.
              </Alert>
              <Alert className={cornerClass} tone="success" title="Alert de éxito">
                Mantiene contraste accesible y escala con <code>--ms-px</code>.
              </Alert>
            </Grid>

            <EmptyState
              className={cornerClass}
              tone="primary"
              title="EmptyState redondeado pixel"
              description="También podés combinar EmptyState con esquinas escalonadas."
              action={
                <Button size="sm" corners={corner}>
                  Acción principal
                </Button>
              }
            />

            <BentoGrid columns={2}>
              <BentoItem
                className={cornerClass}
                eyebrow="LAYOUT"
                title="BentoItem"
                description="Cada bloque del BentoGrid acepta la clase utilitaria de esquinas."
                icon={<PixelIcon name="code" size={18} />}
              />
              <BentoItem
                className={cornerClass}
                eyebrow="TEMA"
                title="Escalable"
                description="Cambiá --ms-px arriba (2px, 3px, 4px) para notar el escalón."
                tone="primary"
                icon={<PixelIcon name="settings" size={18} />}
              />
            </BentoGrid>
          </Stack>

          {/* 3. Formularios */}
          <Stack gap={3}>
            <h2 className="docs-h2">Controles de formulario</h2>
            <Grid columns={2} gap={4}>
              <Input
                className={cornerClass}
                aria-label="Campo de texto con borde pixel"
                placeholder="Input con borde pixel…"
                leftAddon={<PixelIcon name="search" size={14} />}
              />
              <Select
                className={cornerClass}
                aria-label="Selector con borde pixel"
                defaultValue="pixel"
                options={[
                  { value: 'sharp', label: 'Recto' },
                  { value: 'pixel', label: 'Pixel (1 escalón)' },
                  { value: 'pixel-lg', label: 'Pixel+ (2 escalones)' },
                ]}
              />
              <DatePicker
                className={cornerClass}
                label="Fecha con borde pixel"
                defaultValue="2026-12-13"
              />
              <Combobox
                className={cornerClass}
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
              className={cornerClass}
              aria-label="Área de texto con borde pixel"
              rows={2}
              placeholder="Textarea con borde pixel redondeado…"
            />
          </Stack>

          {/* 4. Pixel Art y Data Viz */}
          <Stack gap={3}>
            <h2 className="docs-h2">Pixel Art y Data Visualization</h2>
            <PixelDialogue
              className={cornerClass}
              speaker="GUÍA PIXEL"
              text="Incluso las cajas de diálogo RPG, inventarios y contenedores de gráficos aceptan bordes redondeados pixel art."
              speed={0}
            />
            <Grid columns={2} gap={4}>
              <PixelInventory
                className={cornerClass}
                slots={4}
                columns={4}
                items={[
                  { id: '1', name: 'Poción', rarity: 'common', icon: 'heart', quantity: 3 },
                  { id: '2', name: 'Gema', rarity: 'rare', icon: 'star' },
                  { id: '3', name: 'Reliquia', rarity: 'legendary', icon: 'sparkles' },
                ]}
              />
              <ChartsContainer
                className={cornerClass}
                title="ChartsContainer"
                subtitle={`Estilo activo: ${corner}`}
              >
                <PixelBarChart
                  height={120}
                  corners={corner}
                  data={[
                    { label: 'Recto', value: 40 },
                    { label: 'Pixel', value: 85 },
                    { label: 'Pixel+', value: 72 },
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
