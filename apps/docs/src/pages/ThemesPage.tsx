import { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  createTheme,
  Divider,
  Flex,
  Grid,
  MasitasProvider,
  PixelIcon,
  Progress,
  Select,
  Stack,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  themeToCss,
  useToast,
  type ButtonCorners,
} from 'masitasui';
import masitasConfig from '@masitasui/config';
import { CodeBlock } from '../components/CodeBlock';

const PRESETS = masitasConfig.themePresets;
const { palette } = masitasConfig.tokens;

const CORNERS_OPTIONS: Array<{ value: ButtonCorners; label: string }> = [
  { value: 'sharp', label: 'Recto (sharp)' },
  { value: 'pixel', label: 'Pixel (1 escalón)' },
  { value: 'pixel-lg', label: 'Pixel+ (2 escalones)' },
  { value: 'pixel-xl', label: 'Pixel XL (curva 3 pasos)' },
  { value: 'pill', label: 'Cápsula (pill)' },
  { value: 'circle', label: 'Círculo (circle)' },
];

const PX_OPTIONS = [
  { value: '2', label: '2px (SaaS sutil)' },
  { value: '3', label: '3px (Arcade equilibrado)' },
  { value: '4', label: '4px (Retro marcado)' },
];

export function ThemesPage() {
  const { toast } = useToast();
  const [presetId, setPresetId] = useState('masitas');
  const [pxSize, setPxSize] = useState<number>(2);
  const [corners, setCorners] = useState<ButtonCorners>('pixel');

  const active = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0]!;

  const handlePresetChange = (nextId: string) => {
    setPresetId(nextId);
    const found = PRESETS.find((p) => p.id === nextId);
    if (found) setPxSize(found.px);
  };

  const customVars = createTheme({
    colors: {
      primary: active.primary,
      secondary: active.secondary,
      accent: active.accent,
    },
    px: pxSize,
  });

  const overrideCss = `/* tokens.override.css — Generado desde MasitasUI /temas (preset: ${active.id}) */
/* Importalo inmediatamente después de tokens.css */

@layer masitas {
${themeToCss('  :root', customVars)}
}

/* Aplicá defaultCorners="${corners}" en <MasitasProvider> o data-corners="${corners}" en <html>. */
`;

  const generatedTs = `import { createTheme, MasitasProvider } from '${masitasConfig.packageName}';

export const myTheme = createTheme({
  colors: {
    primary: ['${active.primary[0]}', '${active.primary[1]}'],
    secondary: ['${active.secondary[0]}', '${active.secondary[1]}'],
    accent: ['${active.accent[0]}', '${active.accent[1]}'],
  },
  px: ${pxSize},
});

// Uso en tu app:
// <MasitasProvider customTheme={myTheme} defaultCorners="${corners}">...</MasitasProvider>`;

  const cliCommand = `${masitasConfig.cliCommand} theme --preset ${active.id} --px ${pxSize} --corners ${corners}`;

  const handleDownloadCss = () => {
    try {
      const blob = new Blob([overrideCss], { type: 'text/css;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'tokens.override.css';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast({
        tone: 'success',
        title: 'Archivo descargado',
        description: 'tokens.override.css listo para importar tras tokens.css.',
      });
    } catch {
      toast({
        tone: 'danger',
        title: 'Error al descargar',
        description: 'Podés copiar el código CSS manualmente desde la pestaña inferior.',
      });
    }
  };

  const renderPreviewBox = (mode: 'light' | 'dark', heading: string) => (
    <MasitasProvider scope="local" theme={mode} defaultCorners={corners} customTheme={customVars}>
      <div
        style={{
          padding: 20,
          background: 'var(--ms-color-bg)',
          color: 'var(--ms-color-text)',
          border: 'var(--ms-border-width) solid var(--ms-color-border)',
          boxShadow: 'var(--ms-shadow-sm)',
        }}
      >
        <Stack gap={3}>
          <Flex justify="between" align="center" wrap="wrap" gap={2}>
            <strong style={{ fontFamily: 'var(--ms-font-display)', fontSize: 12 }}>
              {heading}
            </strong>
            <Badge tone="primary" variant="solid">
              px: {pxSize}px · {corners}
            </Badge>
          </Flex>
          <Flex gap={2} wrap="wrap" align="center">
            <Button size="sm" corners={corners} variant="primary">
              Primary
            </Button>
            <Button size="sm" corners={corners} variant="secondary">
              Secondary
            </Button>
            <Button size="sm" corners={corners} variant="accent">
              Accent
            </Button>
            <Button size="sm" corners={corners} variant="outline">
              Outline
            </Button>
          </Flex>
          <Progress label="Contraste y escala" value={72} showValue tone="primary" />
        </Stack>
      </div>
    </MasitasProvider>
  );

  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Flex gap={2} wrap="wrap" align="center">
          <Badge tone="accent">TOKENS &amp; TEMAS</Badge>
          <Badge tone="primary">EXPORTADOR v0.6.0</Badge>
        </Flex>
        <h1 className="docs-h1">Sistema de Diseño y Exportador de Temas</h1>
        <p className="docs-lead">
          Personalizá el preset, la escala <code>--ms-px</code> y el estilo de esquinas, compará el
          contraste simultáneamente en modo claro y oscuro, y descargá{' '}
          <code>tokens.override.css</code> o ejecutá el comando del CLI.
        </p>
      </Stack>

      <Card>
        <CardHeader
          title="Laboratorio de Tema en Vivo (Claro + Oscuro)"
          subtitle="Aislado mediante <MasitasProvider scope='local'>"
          action={
            <Button
              size="sm"
              leftIcon={<PixelIcon name="arrow-down" size={14} />}
              onClick={handleDownloadCss}
            >
              Descargar tokens.override.css
            </Button>
          }
        />
        <CardBody>
          <Stack gap={4}>
            <Grid columns={3} gap={3}>
              <Select
                size="sm"
                aria-label="Seleccionar preset de tema"
                value={presetId}
                onChange={(e) => handlePresetChange(e.target.value)}
                options={PRESETS.map((p) => ({ value: p.id, label: p.label }))}
              />
              <Select
                size="sm"
                aria-label="Seleccionar escala --ms-px"
                value={String(pxSize)}
                onChange={(e) => setPxSize(Number(e.target.value))}
                options={PX_OPTIONS}
              />
              <Select
                size="sm"
                aria-label="Seleccionar estilo de esquinas"
                value={corners}
                onChange={(e) => setCorners(e.target.value as ButtonCorners)}
                options={CORNERS_OPTIONS}
              />
            </Grid>

            <Grid columns={2} gap={4}>
              {renderPreviewBox('light', 'MODO CLARO')}
              {renderPreviewBox('dark', 'MODO OSCURO')}
            </Grid>
          </Stack>
        </CardBody>
      </Card>

      <Tabs defaultValue="css">
        <TabList aria-label="Formato de exportación del tema">
          <Tab value="css">tokens.override.css</Tab>
          <Tab value="ts">createTheme (TypeScript)</Tab>
          <Tab value="cli">Comando CLI</Tab>
        </TabList>
        <TabPanel value="css">
          <CodeBlock label="TOKENS.OVERRIDE.CSS" code={overrideCss} />
        </TabPanel>
        <TabPanel value="ts">
          <CodeBlock label="THEME.TS" code={generatedTs} />
        </TabPanel>
        <TabPanel value="cli">
          <CodeBlock label="TERMINAL" code={cliCommand} />
        </TabPanel>
      </Tabs>

      <Divider variant="pixel" label="PALETA BASE" />

      <Stack gap={4}>
        {(Object.keys(palette) as Array<keyof typeof palette>).map((rampName) => {
          const ramp = palette[rampName];
          return (
            <Stack key={rampName} gap={2}>
              <strong style={{ fontFamily: 'var(--ms-font-display)', fontSize: 13 }}>
                {rampName.toUpperCase()}
              </strong>
              <div className="docs-swatch-grid">
                {Object.entries(ramp).map(([step, hex]) => (
                  <div key={step} className="docs-swatch">
                    <div className="docs-swatch__color" style={{ backgroundColor: hex }} />
                    <div className="docs-swatch__meta">
                      <div>{step}</div>
                      <div style={{ color: 'var(--ms-color-text-muted)' }}>{hex}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Stack>
          );
        })}
      </Stack>
    </Stack>
  );
}
