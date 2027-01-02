import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  createTheme,
  Divider,
  Flex,
  FormField,
  Grid,
  Input,
  MasitasProvider,
  PixelIcon,
  Progress,
  Select,
  Slider,
  Stack,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  themeToCss,
  useTheme,
  useToast,
  type CornerStyle,
} from 'masitasui';
import masitasConfig from '@masitasui/config';
import { CodeBlock } from '../components/CodeBlock';
import {
  buildThemeOptionsFromState,
  useDocsSettings,
  type DocsCustomThemeState,
} from '../lib/docs-settings';

const PRESETS = masitasConfig.themePresets;
const { palette } = masitasConfig.tokens;

const CORNERS_OPTIONS: Array<{ value: CornerStyle; label: string }> = [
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

const SPACING_OPTIONS = [
  { value: '0.85', label: 'Compacto (0.85×)' },
  { value: '1', label: 'Normal (1×)' },
  { value: '1.15', label: 'Amplio (1.15×)' },
];

const BODY_FONT_OPTIONS = [
  {
    value: masitasConfig.tokens.scales.font.body,
    label: 'Quicksand (predeterminada)',
  },
  {
    value: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    label: 'System UI sans-serif',
  },
  {
    value: masitasConfig.tokens.scales.font.mono,
    label: 'Monospace técnica',
  },
];

const DISPLAY_FONT_OPTIONS = [
  {
    value: masitasConfig.tokens.scales.font.display,
    label: 'Masitas Pixel (Silkscreen)',
  },
  {
    value: masitasConfig.tokens.scales.font.body,
    label: 'Quicksand (suave)',
  },
  {
    value: masitasConfig.tokens.scales.font.mono,
    label: 'Monospace',
  },
];

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((ch) => {
    const s = ch / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA: string, hexB: string): number | null {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  if (!a || !b) return null;
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

function ColorPairField({
  label,
  lightVal,
  darkVal,
  onLightChange,
  onDarkChange,
}: {
  label: string;
  lightVal: string;
  darkVal: string;
  onLightChange: (val: string) => void;
  onDarkChange: (val: string) => void;
}) {
  return (
    <div className="docs-color-pair">
      <span className="docs-color-pair__label">{label}</span>
      <Flex gap={2} align="center">
        <label className="docs-color-chip" title={`${label} (Modo claro)`}>
          <input
            type="color"
            value={lightVal}
            aria-label={`${label} modo claro`}
            onChange={(e) => onLightChange(e.target.value)}
          />
          <span>Claro</span>
        </label>
        <label className="docs-color-chip" title={`${label} (Modo oscuro)`}>
          <input
            type="color"
            value={darkVal}
            aria-label={`${label} modo oscuro`}
            onChange={(e) => onDarkChange(e.target.value)}
          />
          <span>Oscuro</span>
        </label>
      </Flex>
    </div>
  );
}

export function ThemesPage() {
  const { toast } = useToast();
  const { corners, setCorners } = useTheme();
  const { customThemeState: state, setCustomThemeState, resetCustomTheme } = useDocsSettings();

  const update = (patch: Partial<DocsCustomThemeState>) => {
    setCustomThemeState((prev) => ({ ...prev, ...patch }));
  };

  const handlePresetChange = (nextId: string) => {
    const found = PRESETS.find((p) => p.id === nextId);
    if (!found) return;
    update({
      presetId: found.id,
      primaryLight: found.primary[0],
      primaryDark: found.primary[1],
      secondaryLight: found.secondary[0],
      secondaryDark: found.secondary[1],
      accentLight: found.accent[0],
      accentDark: found.accent[1],
      px: found.px,
      borderWidth: found.px,
    });
  };

  const themeOptions = useMemo(() => buildThemeOptionsFromState(state), [state]);
  const customVars = useMemo(() => createTheme(themeOptions), [themeOptions]);

  const lightTextContrast = contrastRatio(state.textLight, state.bgLight);
  const darkTextContrast = contrastRatio(state.textDark, state.bgDark);
  const lightPrimaryContrast = contrastRatio(state.primaryLight, state.bgLight);
  const darkPrimaryContrast = contrastRatio(state.primaryDark, state.bgDark);

  const overrideCss = `/* tokens.override.css — Generado desde MasitasUI /temas (preset: ${state.presetId}) */
/* Importalo inmediatamente después de tokens.css */

@layer masitas {
${themeToCss('  :root', customVars)}
}

/* Aplicá defaultCorners="${corners}" en <MasitasProvider> o data-corners="${corners}" en <html>. */
`;

  const generatedTs = `import { createTheme, MasitasProvider } from '${masitasConfig.packageName}';

export const myTheme = createTheme({
  colors: {
    primary: ['${state.primaryLight}', '${state.primaryDark}'],
    secondary: ['${state.secondaryLight}', '${state.secondaryDark}'],
    accent: ['${state.accentLight}', '${state.accentDark}'],
    bg: ['${state.bgLight}', '${state.bgDark}'],
    surface: ['${state.surfaceLight}', '${state.surfaceDark}'],
    text: ['${state.textLight}', '${state.textDark}'],
    border: ['${state.borderLight}', '${state.borderDark}'],
  },
  px: ${state.px},
  borderWidth: ${state.borderWidth},${state.spacingScale !== 1 ? `\n  spacing: ${state.spacingScale},` : ''}
  fonts: {
    display: "${state.displayFont}",
    body: "${state.bodyFont}",
  },
});

// Uso en tu app:
// <MasitasProvider customTheme={myTheme} defaultCorners="${corners}">...</MasitasProvider>`;

  const cliCommand = `${masitasConfig.cliCommand} theme --preset ${state.presetId} --px ${state.px} --corners ${corners}`;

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

  const renderContrastBadge = (label: string, ratio: number | null) => {
    if (ratio === null) return null;
    const tone = ratio >= 7 ? 'success' : ratio >= 4.5 ? 'accent' : ratio >= 3 ? 'warning' : 'danger';
    const level = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA grande' : 'Bajo';
    return (
      <Badge tone={tone}>
        {label}: {ratio.toFixed(1)}:1 ({level})
      </Badge>
    );
  };

  const renderPreviewBox = (mode: 'light' | 'dark', heading: string) => (
    <MasitasProvider scope="local" theme={mode} defaultCorners={corners} customTheme={customVars}>
      <div
        style={{
          padding: 'var(--ms-space-5)',
          background: 'var(--ms-color-bg)',
          color: 'var(--ms-color-text)',
          border: 'var(--ms-border-width) solid var(--ms-color-border)',
          boxShadow: 'var(--ms-shadow-md)',
          fontFamily: 'var(--ms-font-body)',
        }}
      >
        <Stack gap={3}>
          <Flex justify="between" align="center" wrap="wrap" gap={2}>
            <strong style={{ fontFamily: 'var(--ms-font-display)', fontSize: 12 }}>
              {heading}
            </strong>
            <Badge tone="primary" variant="solid">
              px: {state.px}px · {corners}
            </Badge>
          </Flex>
          <p style={{ margin: 0, fontSize: 13 }}>
            Texto secundario con Quicksand y contraste verificado sobre la superficie activa.
          </p>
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
          <Input size="sm" aria-label={`Campo de prueba ${heading}`} placeholder="Input temático…" />
          <Progress label="Contraste y escala" value={72} showValue tone="primary" />
        </Stack>
      </div>
    </MasitasProvider>
  );

  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Flex gap={2} wrap="wrap" align="center">
          <Badge tone="accent">PERSONALIZADOR VISUAL</Badge>
          <Badge tone="primary">TOKENS &amp; TEMAS v1.1</Badge>
        </Flex>
        <h1 className="docs-h1">Personalizador Visual y Exportador de Temas</h1>
        <p className="docs-lead">
          Ajustá colores semánticos, tipografías (Silkscreen + Quicksand), escala{' '}
          <code>--ms-px</code>, bordes, espaciados y sombras en tiempo real. Podés aplicar el tema a
          toda la documentación o exportar <code>tokens.override.css</code> y{' '}
          <code>createTheme()</code>.
        </p>
      </Stack>

      <Card>
        <CardHeader
          title="Personalizador Centralizado (Claro + Oscuro)"
          subtitle="Cambios aislados en la vista previa o aplicados globalmente a toda la web"
          action={
            <Flex gap={2} wrap="wrap" align="center">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  resetCustomTheme();
                  toast({
                    tone: 'info',
                    title: 'Tema restaurado',
                    description: 'Se restablecieron los tokens por defecto de MasitasUI.',
                  });
                }}
              >
                Restaurar
              </Button>
              <Button
                size="sm"
                leftIcon={<PixelIcon name="arrow-down" size={14} />}
                onClick={handleDownloadCss}
              >
                Descargar tokens.override.css
              </Button>
            </Flex>
          }
        />
        <CardBody>
          <Stack gap={5}>
            <Flex justify="between" align="center" wrap="wrap" gap={3}>
              <Switch
                label="Aplicar este tema a toda la documentación (persiste en localStorage)"
                checked={state.enabled}
                onChange={(e) => update({ enabled: e.target.checked })}
              />
              <Link to="/bordes" style={{ fontSize: 13 }}>
                Abrir laboratorio avanzado de bordes Pixel Art →
              </Link>
            </Flex>

            <Grid columns={3} gap={3}>
              <FormField label="Preset base">
                <Select
                  size="sm"
                  aria-label="Seleccionar preset de tema"
                  value={state.presetId}
                  onChange={(e) => handlePresetChange(e.target.value)}
                  options={PRESETS.map((p) => ({ value: p.id, label: p.label }))}
                />
              </FormField>
              <FormField label="Escala --ms-px">
                <Select
                  size="sm"
                  aria-label="Seleccionar escala --ms-px"
                  value={String(state.px)}
                  onChange={(e) => update({ px: Number(e.target.value) })}
                  options={PX_OPTIONS}
                />
              </FormField>
              <FormField label="Esquinas (corners)">
                <Select
                  size="sm"
                  aria-label="Seleccionar estilo de esquinas"
                  value={corners}
                  onChange={(e) => setCorners(e.target.value as CornerStyle)}
                  options={CORNERS_OPTIONS}
                />
              </FormField>
            </Grid>

            <Grid columns={3} gap={3}>
              <FormField label="Tipografía display">
                <Select
                  size="sm"
                  aria-label="Tipografía display"
                  value={state.displayFont}
                  onChange={(e) => update({ displayFont: e.target.value })}
                  options={DISPLAY_FONT_OPTIONS}
                />
              </FormField>
              <FormField label="Tipografía de texto (body)">
                <Select
                  size="sm"
                  aria-label="Tipografía de texto"
                  value={state.bodyFont}
                  onChange={(e) => update({ bodyFont: e.target.value })}
                  options={BODY_FONT_OPTIONS}
                />
              </FormField>
              <FormField label="Densidad de espaciado">
                <Select
                  size="sm"
                  aria-label="Densidad de espaciado"
                  value={String(state.spacingScale)}
                  onChange={(e) => update({ spacingScale: Number(e.target.value) })}
                  options={SPACING_OPTIONS}
                />
              </FormField>
            </Grid>

            <Grid columns={2} gap={4}>
              <Slider
                label={`Grosor de borde (--ms-border-width: ${state.borderWidth}px)`}
                min={1}
                max={4}
                step={1}
                value={state.borderWidth}
                onValueChange={(v) => update({ borderWidth: v })}
              />
              <Slider
                label={`Desplazamiento de sombra (${state.shadowOffset}px)`}
                min={0}
                max={6}
                step={1}
                value={state.shadowOffset}
                onValueChange={(v) => update({ shadowOffset: v })}
              />
            </Grid>

            <Divider variant="solid" />

            <Stack gap={2}>
              <strong style={{ fontFamily: 'var(--ms-font-display)', fontSize: 12 }}>
                COLORES SEMÁNTICOS (CLARO / OSCURO)
              </strong>
              <div className="docs-color-grid">
                <ColorPairField
                  label="Primary"
                  lightVal={state.primaryLight}
                  darkVal={state.primaryDark}
                  onLightChange={(v) => update({ primaryLight: v })}
                  onDarkChange={(v) => update({ primaryDark: v })}
                />
                <ColorPairField
                  label="Secondary"
                  lightVal={state.secondaryLight}
                  darkVal={state.secondaryDark}
                  onLightChange={(v) => update({ secondaryLight: v })}
                  onDarkChange={(v) => update({ secondaryDark: v })}
                />
                <ColorPairField
                  label="Accent"
                  lightVal={state.accentLight}
                  darkVal={state.accentDark}
                  onLightChange={(v) => update({ accentLight: v })}
                  onDarkChange={(v) => update({ accentDark: v })}
                />
                <ColorPairField
                  label="Fondo (bg)"
                  lightVal={state.bgLight}
                  darkVal={state.bgDark}
                  onLightChange={(v) => update({ bgLight: v })}
                  onDarkChange={(v) => update({ bgDark: v })}
                />
                <ColorPairField
                  label="Superficie"
                  lightVal={state.surfaceLight}
                  darkVal={state.surfaceDark}
                  onLightChange={(v) => update({ surfaceLight: v })}
                  onDarkChange={(v) => update({ surfaceDark: v })}
                />
                <ColorPairField
                  label="Texto"
                  lightVal={state.textLight}
                  darkVal={state.textDark}
                  onLightChange={(v) => update({ textLight: v })}
                  onDarkChange={(v) => update({ textDark: v })}
                />
                <ColorPairField
                  label="Borde"
                  lightVal={state.borderLight}
                  darkVal={state.borderDark}
                  onLightChange={(v) => update({ borderLight: v })}
                  onDarkChange={(v) => update({ borderDark: v })}
                />
              </div>
            </Stack>

            {/* Verificador de contraste WCAG */}
            <Alert tone="info" title="Verificador de contraste WCAG 2.2">
              <Flex gap={2} wrap="wrap" style={{ marginTop: 6 }}>
                {renderContrastBadge('Texto/Fondo Claro', lightTextContrast)}
                {renderContrastBadge('Texto/Fondo Oscuro', darkTextContrast)}
                {renderContrastBadge('Primary Claro', lightPrimaryContrast)}
                {renderContrastBadge('Primary Oscuro', darkPrimaryContrast)}
              </Flex>
            </Alert>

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
