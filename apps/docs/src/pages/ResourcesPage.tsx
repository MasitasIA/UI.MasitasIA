import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Flex,
  Grid,
  Input,
  PIXEL_ICONS,
  PixelIcon,
  Select,
  Stack,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  useToast,
  type PixelIconName,
} from 'masitasui';
import { CodeBlock } from '../components/CodeBlock';

interface FontPairing {
  id: string;
  name: string;
  badge: string;
  displayFont: string;
  bodyFont: string;
  displayStack: string;
  bodyStack: string;
  license: string;
  bestFor: string;
  googleFontsLink?: string;
}

const FONT_PAIRINGS: FontPairing[] = [
  {
    id: 'masitas-oficial',
    name: 'Silkscreen + Quicksand',
    badge: 'Incluida por defecto',
    displayFont: 'Silkscreen',
    bodyFont: 'Quicksand',
    displayStack: "'Silkscreen', 'Courier New', monospace",
    bodyStack: "'Quicksand', system-ui, -apple-system, sans-serif",
    license: 'SIL OFL 1.1',
    bestFor: 'SaaS moderno con identidad pixel art equilibrada y excelente legibilidad.',
  },
  {
    id: 'editorial-pixel',
    name: 'Pixelify Sans + Plus Jakarta Sans',
    badge: 'E-Commerce y Editorial',
    displayFont: 'Pixelify Sans',
    bodyFont: 'Plus Jakarta Sans',
    displayStack: "'Pixelify Sans', 'Silkscreen', monospace",
    bodyStack: "'Plus Jakarta Sans', system-ui, sans-serif",
    license: 'SIL OFL 1.1',
    bestFor: 'Tiendas online, landings de producto y encabezados pixel suaves con múltiples pesos.',
    googleFontsLink:
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" />',
  },
  {
    id: 'arcade-clasico',
    name: 'Press Start 2P + Space Grotesk',
    badge: 'Arcade / Gaming',
    displayFont: 'Press Start 2P',
    bodyFont: 'Space Grotesk',
    displayStack: "'Press Start 2P', 'Silkscreen', monospace",
    bodyStack: "'Space Grotesk', system-ui, sans-serif",
    license: 'SIL OFL 1.1',
    bestFor: 'Paneles indie, perfiles RPG, rankings y pantallas con acento 8-bit marcado.',
    googleFontsLink:
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Grotesk:wght@400;600;700&display=swap" />',
  },
  {
    id: 'terminal-dev',
    name: 'VT323 + IBM Plex Mono',
    badge: 'DevTools / Terminal',
    displayFont: 'VT323',
    bodyFont: 'IBM Plex Mono',
    displayStack: "'VT323', 'Silkscreen', monospace",
    bodyStack: "'IBM Plex Mono', ui-monospace, monospace",
    license: 'SIL OFL 1.1',
    bestFor: 'Consolas técnicas, observabilidad, logs y herramientas para desarrolladores.',
    googleFontsLink:
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=VT323&display=swap" />',
  },
  {
    id: 'neo-retro',
    name: 'DotGothic16 + DM Sans',
    badge: 'Minimal Retro',
    displayFont: 'DotGothic16',
    bodyFont: 'DM Sans',
    displayStack: "'DotGothic16', 'Silkscreen', monospace",
    bodyStack: "'DM Sans', system-ui, sans-serif",
    license: 'SIL OFL 1.1',
    bestFor: 'Interfaces limpias con inspiración japonesa bitmap y párrafos compactos.',
    googleFontsLink:
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700&family=DotGothic16&display=swap" />',
  },
  {
    id: 'saas-denso',
    name: 'Silkscreen + Inter',
    badge: 'CRM / Datos densos',
    displayFont: 'Silkscreen',
    bodyFont: 'Inter',
    displayStack: "'Silkscreen', monospace",
    bodyStack: "'Inter', system-ui, sans-serif",
    license: 'SIL OFL 1.1',
    bestFor: 'Tablas extensas, analítica y formularios corporativos donde prima la densidad.',
    googleFontsLink:
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" />',
  },
];

interface RecommendedPalette {
  id: string;
  name: string;
  category: string;
  description: string;
  mode: 'light' | 'dark';
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    bg: string;
    surface: string;
    text: string;
    border: string;
  };
}

const RECOMMENDED_PALETTES: RecommendedPalette[] = [
  {
    id: 'masitas-clasico',
    name: 'Masitas Clásico',
    category: 'Oficial · Cálido',
    description: 'Crema papel, chocolate profundo y acento frutilla. El equilibrio original de la librería.',
    mode: 'light',
    colors: {
      primary: '#e83a5c',
      secondary: '#c8782a',
      accent: '#1c9c72',
      bg: '#fffbf3',
      surface: '#fff4de',
      text: '#2f1b14',
      border: '#573224',
    },
  },
  {
    id: 'carmesi-storefront',
    name: 'Carmesí Storefront',
    category: 'E-Commerce',
    description: 'Alto contraste editorial sobre marfil limpio, diseñado para destacar fotos de producto y precios.',
    mode: 'light',
    colors: {
      primary: '#c92a4b',
      secondary: '#1e293b',
      accent: '#d97706',
      bg: '#faf9f6',
      surface: '#ffffff',
      text: '#111827',
      border: '#1f2937',
    },
  },
  {
    id: 'cobalto-saas',
    name: 'Cobalto SaaS',
    category: 'SaaS / B2B',
    description: 'Azul técnico sobrio con gris frío y verde menta para estados activos y métricas.',
    mode: 'light',
    colors: {
      primary: '#2563eb',
      secondary: '#4f46e5',
      accent: '#0d9488',
      bg: '#f8fafc',
      surface: '#ffffff',
      text: '#0f172a',
      border: '#1e293b',
    },
  },
  {
    id: 'matcha-bosque',
    name: 'Matcha Bosque',
    category: 'Orgánico / Wellness',
    description: 'Verdes botánicos combinados con arena cálida, ideal para tiendas sustentables o apps de hábitos.',
    mode: 'light',
    colors: {
      primary: '#15803d',
      secondary: '#a16207',
      accent: '#0f766e',
      bg: '#f7f9f4',
      surface: '#eef3e8',
      text: '#14261c',
      border: '#264533',
    },
  },
  {
    id: 'obsidiana-arcade',
    name: 'Obsidiana Arcade',
    category: 'Dark · Gaming / Dev',
    description: 'Oscuro profundo con violeta eléctrico y cian nítido sin saturar la vista en sesiones largas.',
    mode: 'dark',
    colors: {
      primary: '#a855f7',
      secondary: '#06b6d4',
      accent: '#f59e0b',
      bg: '#0f1018',
      surface: '#191b28',
      text: '#f1f5f9',
      border: '#475569',
    },
  },
  {
    id: 'ambar-terminal',
    name: 'Ámbar Terminal',
    category: 'Dark · Retro CRT',
    description: 'Inspirado en monitores fósforo ámbar clásicos, perfecto para paneles de monitoreo y DevTools.',
    mode: 'dark',
    colors: {
      primary: '#f59e0b',
      secondary: '#fb923c',
      accent: '#22c55e',
      bg: '#14110c',
      surface: '#211c14',
      text: '#fef3c7',
      border: '#785a28',
    },
  },
];

interface IconLibraryRecommendation {
  name: string;
  pkg: string;
  license: string;
  style: string;
  count: string;
  bestFor: string;
  url: string;
  snippet: string;
}

const ICON_LIBRARIES: IconLibraryRecommendation[] = [
  {
    name: 'Pixelarticons',
    pkg: 'pixelarticons',
    license: 'MIT',
    style: 'Pixel Art 24×24',
    count: '+480 íconos',
    bestFor: 'El complemento más fiel cuando necesitás más íconos 100% pixel art además de <PixelIcon />.',
    url: 'https://pixelarticons.com/',
    snippet: 'npm install pixelarticons',
  },
  {
    name: 'Lucide React',
    pkg: 'lucide-react',
    license: 'ISC',
    style: 'Stroke geométrico',
    count: '+1.500 íconos',
    bestFor: 'Dashboards SaaS formales y E-Commerce donde querés trazos limpios con contenedores pixel art.',
    url: 'https://lucide.dev/',
    snippet: 'npm install lucide-react',
  },
  {
    name: 'Tabler Icons',
    pkg: '@tabler/icons-react',
    license: 'MIT',
    style: 'Stroke 2px nítido',
    count: '+5.000 íconos',
    bestFor: 'Cobertura masiva de finanzas, comercio, analítica y paneles administrativos.',
    url: 'https://tabler.io/icons',
    snippet: 'npm install @tabler/icons-react',
  },
  {
    name: 'Phosphor Icons',
    pkg: '@phosphor-icons/react',
    license: 'MIT',
    style: '6 pesos (bold/duotone)',
    count: '+1.200 íconos',
    bestFor: 'Usar con weight="bold" o weight="duotone" para igualar el grosor de --ms-border-width.',
    url: 'https://phosphoricons.com/',
    snippet: 'npm install @phosphor-icons/react',
  },
  {
    name: 'HackerNoon Pixel Icons',
    pkg: '@hackernoon/pixel-icon-library',
    license: 'CC-BY 4.0',
    style: 'Pixel Art retro 24px',
    count: '+250 íconos',
    bestFor: 'Comunidades tech, blogs retro, perfiles gamificados y badges temáticos.',
    url: 'https://pixeliconlibrary.com/',
    snippet: 'npm install @hackernoon/pixel-icon-library',
  },
];

const ALL_NATIVE_ICONS = Object.keys(PIXEL_ICONS) as PixelIconName[];

function buildPaletteCss(p: RecommendedPalette): string {
  return `:root {
  --ms-color-primary: ${p.colors.primary};
  --ms-color-secondary: ${p.colors.secondary};
  --ms-color-accent: ${p.colors.accent};
  --ms-color-bg: ${p.colors.bg};
  --ms-color-surface: ${p.colors.surface};
  --ms-color-text: ${p.colors.text};
  --ms-color-border: ${p.colors.border};
}`;
}

function buildFontCss(f: FontPairing): string {
  return `:root {
  --ms-font-display: ${f.displayStack};
  --ms-font-sans: ${f.bodyStack};
}`;
}

export function ResourcesPage() {
  const { toast } = useToast();
  const [iconQuery, setIconQuery] = useState('');
  const [iconSize, setIconSize] = useState('20');

  const filteredIcons = useMemo(() => {
    const q = iconQuery.trim().toLowerCase();
    if (!q) return ALL_NATIVE_ICONS;
    return ALL_NATIVE_ICONS.filter((name) => name.toLowerCase().includes(q));
  }, [iconQuery]);

  const copyText = async (text: string, title: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title, tone: 'success' });
    } catch {
      toast({ title: 'No se pudo copiar al portapapeles', tone: 'warning' });
    }
  };

  return (
    <Stack gap={6}>
      <Stack gap={3}>
        <Flex gap={2} wrap="wrap" align="center">
          <Badge tone="primary" variant="solid">
            RECURSOS
          </Badge>
          <Badge tone="secondary">FUENTES</Badge>
          <Badge tone="accent">PALETAS</Badge>
          <Badge tone="neutral">ÍCONOS</Badge>
        </Flex>
        <h1 className="docs-h1">Fuentes, Paletas e Íconos recomendados</h1>
        <p className="docs-lead">
          Selección curada de tipografías, paletas listas para <code>--ms-color-*</code>, galería
          interactiva de todos los <code>&lt;PixelIcon /&gt;</code> integrados y librerías de íconos
          compatibles con la estética SaaS + Pixel Art de MasitasUI.
        </p>
      </Stack>

      <Tabs defaultValue="fonts">
        <TabList aria-label="Categorías de recursos recomendados">
          <Tab value="fonts">Fuentes ({FONT_PAIRINGS.length})</Tab>
          <Tab value="palettes">Paletas ({RECOMMENDED_PALETTES.length})</Tab>
          <Tab value="icons">Íconos ({ALL_NATIVE_ICONS.length} nativos + {ICON_LIBRARIES.length} packs)</Tab>
        </TabList>

        <TabPanel value="fonts">
          <Stack gap={5}>
            <Alert tone="info" title="Tipografías incluidas por defecto">
              MasitasUI ya empaqueta <strong>Silkscreen</strong> (display) y{' '}
              <strong>Quicksand</strong> (cuerpo) en <code>tokens.css</code> sin depender de
              servidores externos. Si buscás otra personalidad, combiná cualquiera de estos pairings
              gratuitos redefiniendo <code>--ms-font-display</code> y <code>--ms-font-sans</code>.
            </Alert>

            <Grid columns={2} gap={4}>
              {FONT_PAIRINGS.map((pairing) => {
                const cssSnippet = buildFontCss(pairing);
                return (
                  <Card key={pairing.id}>
                    <CardHeader
                      title={pairing.name}
                      subtitle={pairing.license}
                      action={<Badge tone={pairing.id === 'masitas-oficial' ? 'primary' : 'neutral'}>{pairing.badge}</Badge>}
                    />
                    <CardBody>
                      <Stack gap={3}>
                        <div
                          style={{
                            padding: 16,
                            background: 'var(--ms-color-surface-2)',
                            border: 'var(--ms-border-width) solid var(--ms-color-border)',
                          }}
                        >
                          <div
                            style={{
                              fontFamily: pairing.displayStack,
                              fontSize: 18,
                              lineHeight: 1.3,
                              marginBottom: 6,
                              color: 'var(--ms-color-text)',
                            }}
                          >
                            {pairing.displayFont} — MasitasUI
                          </div>
                          <p
                            style={{
                              fontFamily: pairing.bodyStack,
                              fontSize: 14,
                              margin: 0,
                              color: 'var(--ms-color-text-muted)',
                            }}
                          >
                            {pairing.bodyFont}: {pairing.bestFor}
                          </p>
                        </div>

                        <Flex gap={2} wrap="wrap">
                          <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<PixelIcon name="copy" size={13} />}
                            onClick={() => copyText(cssSnippet, `CSS de ${pairing.name} copiado`)}
                          >
                            Copiar CSS
                          </Button>
                          {pairing.googleFontsLink && (
                            <Button
                              size="sm"
                              variant="ghost"
                              leftIcon={<PixelIcon name="code" size={13} />}
                              onClick={() =>
                                copyText(
                                  pairing.googleFontsLink!,
                                  `Link Google Fonts de ${pairing.name} copiado`,
                                )
                              }
                            >
                              Copiar &lt;link&gt; Google Fonts
                            </Button>
                          )}
                        </Flex>
                      </Stack>
                    </CardBody>
                  </Card>
                );
              })}
            </Grid>
          </Stack>
        </TabPanel>

        <TabPanel value="palettes">
          <Stack gap={5}>
            <Flex justify="between" align="center" wrap="wrap" gap={3}>
              <p className="docs-muted" style={{ margin: 0 }}>
                Hacé clic en cualquier muestra para copiar su código HEX, o copiá el bloque CSS listo
                para pegar en tu proyecto.
              </p>
              <Link to="/temas">
                <Button size="sm" variant="secondary" leftIcon={<PixelIcon name="settings" size={13} />}>
                  Abrir Personalizador Visual
                </Button>
              </Link>
            </Flex>

            <Grid columns={2} gap={4}>
              {RECOMMENDED_PALETTES.map((pal) => {
                const swatches = [
                  { label: 'Primary', hex: pal.colors.primary },
                  { label: 'Secondary', hex: pal.colors.secondary },
                  { label: 'Accent', hex: pal.colors.accent },
                  { label: 'Bg', hex: pal.colors.bg },
                  { label: 'Surface', hex: pal.colors.surface },
                  { label: 'Text', hex: pal.colors.text },
                ];
                return (
                  <Card key={pal.id}>
                    <CardHeader
                      title={pal.name}
                      subtitle={pal.category}
                      action={<Badge tone={pal.mode === 'dark' ? 'secondary' : 'neutral'}>{pal.mode === 'dark' ? 'DARK' : 'LIGHT'}</Badge>}
                    />
                    <CardBody>
                      <Stack gap={3}>
                        <p className="docs-muted" style={{ margin: 0, fontSize: 14 }}>
                          {pal.description}
                        </p>

                        {/* Mini vista previa en vivo con los colores reales de la paleta */}
                        <div
                          style={{
                            padding: 14,
                            background: pal.colors.bg,
                            color: pal.colors.text,
                            border: `2px solid ${pal.colors.border}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 10,
                            flexWrap: 'wrap',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '3px 8px',
                                fontFamily: 'var(--ms-font-display)',
                                fontSize: 11,
                                background: pal.colors.accent,
                                color: '#ffffff',
                              }}
                            >
                              NUEVO
                            </span>
                            <span style={{ fontWeight: 700, fontSize: 14 }}>Vista previa</span>
                          </div>
                          <span
                            style={{
                              padding: '5px 12px',
                              fontFamily: 'var(--ms-font-display)',
                              fontSize: 11,
                              background: pal.colors.primary,
                              color: '#ffffff',
                              border: `2px solid ${pal.colors.border}`,
                            }}
                          >
                            Acción
                          </span>
                        </div>

                        {/* Swatches interactivos */}
                        <Flex gap={2} wrap="wrap">
                          {swatches.map((s) => (
                            <button
                              key={s.label}
                              type="button"
                              onClick={() => copyText(s.hex, `${s.label}: ${s.hex} copiado`)}
                              title={`Copiar ${s.label} (${s.hex})`}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                padding: '4px 8px',
                                fontSize: 12,
                                cursor: 'pointer',
                                background: 'var(--ms-color-surface-2)',
                                color: 'var(--ms-color-text)',
                                border: '1px solid var(--ms-color-border)',
                              }}
                            >
                              <span
                                aria-hidden="true"
                                style={{
                                  width: 12,
                                  height: 12,
                                  display: 'inline-block',
                                  background: s.hex,
                                  border: '1px solid var(--ms-color-border)',
                                }}
                              />
                              <span>{s.hex}</span>
                            </button>
                          ))}
                        </Flex>

                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={<PixelIcon name="copy" size={13} />}
                          onClick={() =>
                            copyText(buildPaletteCss(pal), `Tokens CSS de ${pal.name} copiados`)
                          }
                        >
                          Copiar CSS --ms-color-*
                        </Button>
                      </Stack>
                    </CardBody>
                  </Card>
                );
              })}
            </Grid>
          </Stack>
        </TabPanel>

        <TabPanel value="icons">
          <Stack gap={6}>
            <Stack gap={3}>
              <Flex justify="between" align="center" wrap="wrap" gap={3}>
                <div>
                  <h2 className="docs-h2" style={{ margin: 0 }}>
                    Íconos nativos incluidos (<code>&lt;PixelIcon /&gt;</code>)
                  </h2>
                  <p className="docs-muted" style={{ margin: '4px 0 0' }}>
                    {ALL_NATIVE_ICONS.length} íconos SVG pixel art integrados con cero dependencias.
                    Hacé clic en cualquiera para copiar el JSX.
                  </p>
                </div>
                <Flex gap={2} align="center" wrap="wrap">
                  <Input
                    size="sm"
                    value={iconQuery}
                    onChange={(e) => setIconQuery(e.target.value)}
                    aria-label="Filtrar íconos nativos"
                    placeholder="Filtrar íconos…"
                    leftAddon={<PixelIcon name="search" size={14} />}
                    style={{ maxWidth: 200 }}
                  />
                  <Select
                    size="sm"
                    aria-label="Tamaño de vista previa de íconos"
                    value={iconSize}
                    onChange={(e) => setIconSize(e.target.value)}
                    options={[
                      { value: '14', label: '14px' },
                      { value: '20', label: '20px' },
                      { value: '28', label: '28px' },
                    ]}
                    style={{ maxWidth: 110 }}
                  />
                </Flex>
              </Flex>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(118px, 1fr))',
                  gap: 10,
                }}
              >
                {filteredIcons.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() =>
                      copyText(
                        `<PixelIcon name="${name}" size={${iconSize}} />`,
                        `<PixelIcon name="${name}" /> copiado`,
                      )
                    }
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      padding: '14px 8px',
                      cursor: 'pointer',
                      background: 'var(--ms-color-surface)',
                      color: 'var(--ms-color-text)',
                      border: 'var(--ms-border-width) solid var(--ms-color-border)',
                    }}
                  >
                    <PixelIcon name={name} size={Number(iconSize)} />
                    <span style={{ fontSize: 11, fontFamily: 'var(--ms-font-mono)' }}>{name}</span>
                  </button>
                ))}
              </div>
            </Stack>

            <Divider />

            <Stack gap={3}>
              <h2 className="docs-h2">Librerías de íconos externas recomendadas</h2>
              <p className="docs-muted">
                MasitasUI mantiene cero dependencias externas, pero todos sus botones, inputs, menús
                y tarjetas aceptan cualquier <code>ReactNode</code> como ícono. Estas son las
                librerías que mejor conviven con la estética del sistema:
              </p>

              <Grid columns={2} gap={4}>
                {ICON_LIBRARIES.map((lib) => (
                  <Card key={lib.pkg}>
                    <CardHeader
                      title={lib.name}
                      subtitle={`${lib.style} · ${lib.count}`}
                      action={<Badge tone="neutral">{lib.license}</Badge>}
                    />
                    <CardBody>
                      <Stack gap={3}>
                        <p className="docs-muted" style={{ margin: 0, fontSize: 14 }}>
                          {lib.bestFor}
                        </p>
                        <CodeBlock label="Instalación npm" code={lib.snippet} />
                        <a href={lib.url} target="_blank" rel="noreferrer">
                          Visitar documentación oficial →
                        </a>
                      </Stack>
                    </CardBody>
                  </Card>
                ))}
              </Grid>
            </Stack>
          </Stack>
        </TabPanel>
      </Tabs>
    </Stack>
  );
}
