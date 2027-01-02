import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Badge,
  BentoGrid,
  BentoItem,
  Button,
  ChartsContainer,
  ClickParticles,
  Container,
  CountUp,
  Divider,
  Flex,
  GlitchText,
  Grid,
  HealthBar,
  PixelAvatar,
  PixelBackground,
  PixelBarChart,
  PixelCard,
  PixelCursorTrail,
  PixelIcon,
  PixelShatter,
  PixelWindow,
  Sparkles,
  Stack,
  StatCard,
  Typewriter,
} from 'masitasui';
import { CATEGORIES, CATEGORY_LABELS } from '@masitasui/meta';
import masitasConfig from '@masitasui/config';
import { CATALOG_ITEMS } from '../generated/catalog';
import { CodeBlock } from '../components/CodeBlock';

const countByCategory = (cats: readonly string[]) =>
  CATALOG_ITEMS.filter((item) => cats.includes(item.category)).length;

const demoBars = [
  { label: 'Core', value: countByCategory(['core']), color: 'var(--ms-color-chart-1)' },
  { label: 'Layouts', value: countByCategory(['layouts']), color: 'var(--ms-color-chart-2)' },
  { label: 'DataViz', value: countByCategory(['data-viz']), color: 'var(--ms-color-chart-3)' },
  {
    label: 'Creativo',
    value: countByCategory([
      'pixel-art',
      'backgrounds',
      'animations',
      'transitions',
      'effects',
      'cursor-effects',
      'media',
      'ecommerce',
    ]),
    color: 'var(--ms-color-chart-4)',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const [trailEnabled, setTrailEnabled] = useState(false);

  return (
    <div>
      {trailEnabled && <PixelCursorTrail scope="global" pixelSize={6} shape="square" />}
      <PixelBackground
        variant="grid"
        animated
        cellSize={28}
        style={{ backgroundColor: 'var(--ms-color-bg)' }}
      >
        <Container size="lg" className="docs-hero-inner">
          <Stack gap={6} align="center" style={{ textAlign: 'center' }}>
            <img
              src={`${import.meta.env.BASE_URL}${masitasConfig.ui.logo}`}
              alt={masitasConfig.name}
              width={76}
              height={76}
              fetchPriority="high"
              decoding="async"
              className="docs-hero-logo"
            />
            <Sparkles>
              <Badge tone="primary" variant="solid" dot>
                REACT 18/19 · NEXT.JS · TYPESCRIPT PRIMERO
              </Badge>
            </Sparkles>

            <h1 className="docs-h1" style={{ maxWidth: 820 }}>
              Componentes React con alma <GlitchText text="PIXEL ART" trigger="hover" /> para
              productos modernos
            </h1>

            <p className="docs-lead">
              <Typewriter
                text="Instalá únicamente los componentes que necesitás dentro de tu proyecto o consumí el paquete npm completo."
                speed={22}
              />
            </p>

            <Flex gap={3} wrap="wrap" justify="center" className="docs-hero-actions">
              <ClickParticles>
                <Button
                  size="lg"
                  leftIcon={<PixelIcon name="sparkles" size={18} />}
                  onClick={() => navigate('/componentes')}
                >
                  Explorar {CATALOG_ITEMS.length} componentes
                </Button>
              </ClickParticles>
              <Button
                size="lg"
                variant="outline"
                rightIcon={<PixelIcon name="terminal" size={18} />}
                onClick={() => navigate('/instalacion')}
              >
                Instalación y compatibilidad
              </Button>
              <Button
                size="lg"
                variant={trailEnabled ? 'accent' : 'ghost'}
                aria-pressed={trailEnabled}
                leftIcon={<PixelIcon name="sparkles" size={16} />}
                onClick={() => setTrailEnabled((v) => !v)}
              >
                Estela de píxeles: {trailEnabled ? 'ON' : 'OFF'}
              </Button>
            </Flex>

            <div style={{ width: 'min(620px, 100%)', textAlign: 'left' }}>
              <PixelWindow
                title="inicio-rapido.sh"
                icon={<PixelIcon name="terminal" size={14} />}
              >
                <CodeBlock
                  label="BASH"
                  code={`${masitasConfig.cliCommand} init\n${masitasConfig.cliCommand} add button pixel-card pixel-background`}
                />
              </PixelWindow>
            </div>
          </Stack>
        </Container>
      </PixelBackground>

      <PixelShatter
        mode="divider"
        height={84}
        pixelSize={14}
        borderWidth={2}
        scrollSpeed={1.8}
        borderColor="var(--ms-color-border-muted)"
      />

      <div style={{ backgroundColor: 'var(--ms-color-bg-subtle)' }}>
        <Container size="lg" className="docs-below-fold" style={{ paddingBlock: 'var(--ms-space-9)' }}>
        <Stack gap={8}>
          <Stack gap={2}>
            <Badge tone="secondary">DEMOSTRACIÓN EN VIVO</Badge>
            <h2 className="docs-h2">Del dashboard SaaS a la interfaz retro sin cambiar de sistema</h2>
            <p className="docs-lead">
              Bordes nítidos, sombras de bloque sin desenfoque y tipografía legible para datos reales.
            </p>
          </Stack>

          <Grid columns={3} gap={4}>
            <StatCard
              label="COMPONENTES LISTOS"
              value={<CountUp to={CATALOG_ITEMS.length} />}
              delta={`${CATEGORIES.length} categorías`}
              trend="up"
              hint="TS + JS + CSS puro"
              icon={<PixelIcon name="code" size={18} />}
            />
            <StatCard
              label="DEPENDENCIAS DE RUNTIME"
              value="0"
              delta="100% código propio"
              trend="up"
              hint="SVG inline, CSS y Canvas"
              icon={<PixelIcon name="check" size={18} />}
            />
            <PixelCard
              rarity="legendary"
              badge="COLECCIONABLE"
              title="Masita Dorada"
              subtitle="Identicon + barra de energía integrados"
              footer={
                <Flex align="center" justify="between" wrap="wrap" style={{ width: '100%' }}>
                  <PixelAvatar seed="masita-hero" size={32} />
                  <HealthBar value={5} max={5} variant="hearts" label="Energía máxima" />
                </Flex>
              }
            />
          </Grid>

          <ChartsContainer
            title="Distribución del catálogo MasitasUI"
            subtitle="Gráfico SVG pixelado generado sin librerías externas"
            legend={[{ label: 'Componentes publicados', color: 'var(--ms-color-chart-1)' }]}
          >
            <PixelBarChart data={demoBars} height={170} />
          </ChartsContainer>

          <Divider variant="pixel" label="ARQUITECTURA" />

          <BentoGrid columns={3}>
            <BentoItem
              colSpan={2}
              eyebrow="INSPIRADO EN SHADCN/UI + REACT BITS"
              title="Tu código, tus reglas"
              description={`${masitasConfig.cliCommand} add resuelve dependencias automáticamente, adapta rutas relativas y copia TSX o JSX legible directo a tu repositorio.`}
              icon={<PixelIcon name="copy" size={20} />}
            />
            <BentoItem
              eyebrow="@LAYER MASITAS"
              title="Sin estilos globales intrusivos"
              description="tokens.css declara solo variables --ms-*. Cualquier regla CSS tuya sobrescribe a MasitasUI sin usar !important."
              tone="primary"
              icon={<PixelIcon name="settings" size={20} />}
            />
            <BentoItem
              eyebrow="ACCESIBILIDAD"
              title="HTML semántico real"
              description="Modales sobre <dialog>.showModal(), acordeones con <details>, tablas con aria-sort y auditoría automática axe."
              tone="accent"
              icon={<PixelIcon name="check" size={20} />}
            />
            <BentoItem
              colSpan={2}
              eyebrow="UNIDAD PIXEL ESCALABLE"
              title="Re-pixelá toda tu app con una sola variable"
              description="Cambiá --ms-px de 2px (SaaS sutil) a 3px o 4px (arcade marcado) desde la barra superior y mirá cómo responden bordes, sombras y anillos de foco."
              tone="secondary"
              icon={<PixelIcon name="sparkles" size={20} />}
            />
          </BentoGrid>

          <Stack gap={3}>
            <h2 className="docs-h2">Explorá por categoría</h2>
            <Grid minItemWidth={230} gap={3}>
              {CATEGORIES.map((cat) => {
                const count = CATALOG_ITEMS.filter((i) => i.category === cat).length;
                return (
                  <PixelCard
                    key={cat}
                    rarity={cat === 'pixel-art' ? 'legendary' : cat === 'effects' ? 'epic' : 'rare'}
                    badge={`${count} ÍTEMS`}
                    title={CATEGORY_LABELS[cat]}
                    subtitle={`${masitasConfig.cliCommand} list -c ${cat}`}
                    footer={
                      <Button
                        size="sm"
                        variant="outline"
                        fullWidth
                        rightIcon={<PixelIcon name="arrow-right" size={14} />}
                        onClick={() => navigate(`/componentes?cat=${cat}`)}
                      >
                        Abrir categoría
                      </Button>
                    }
                  />
                );
              })}
            </Grid>
          </Stack>
        </Stack>
      </Container>
      </div>
    </div>
  );
}
