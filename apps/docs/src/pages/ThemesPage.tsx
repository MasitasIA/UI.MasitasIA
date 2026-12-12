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
  MasitasProvider,
  Progress,
  Select,
  Stack,
  Switch,
  themeToCss,
} from 'masitasui';
import masitasConfig from '@masitasui/config';
import { CodeBlock } from '../components/CodeBlock';

const PRESETS = masitasConfig.themePresets;
const { palette } = masitasConfig.tokens;

export function ThemesPage() {
  const [presetId, setPresetId] = useState('masitas');
  const [previewMode, setPreviewMode] = useState<'light' | 'dark'>('light');
  const active = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0]!;

  const customVars = createTheme({
    colors: {
      primary: active.primary,
      secondary: active.secondary,
      accent: active.accent,
    },
    px: active.px,
  });

  const generatedTs = `import { createTheme } from '${masitasConfig.packageName}';

export const myTheme = createTheme({
  colors: {
    primary: ['${active.primary[0]}', '${active.primary[1]}'],
    secondary: ['${active.secondary[0]}', '${active.secondary[1]}'],
    accent: ['${active.accent[0]}', '${active.accent[1]}'],
  },
  px: ${active.px},
});`;

  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Badge tone="accent">TOKENS &amp; TEMAS</Badge>
        <h1 className="docs-h1">Sistema de Diseño y Personalización</h1>
        <p className="docs-lead">
          Probá temas en tiempo real, inspeccioná la paleta centralizada y copiá la configuración
          generada con <code>createTheme()</code>.
        </p>
      </Stack>

      <Card>
        <CardHeader
          title="Laboratorio de Tema en Vivo"
          subtitle="Aislado en un subárbol con <MasitasProvider scope='local'>"
          action={
            <Flex gap={2} align="center" wrap="wrap">
              <div style={{ width: 'min(250px, 100%)' }}>
                <Select
                  size="sm"
                  aria-label="Seleccionar preset de tema"
                  value={presetId}
                  onChange={(e) => setPresetId(e.target.value)}
                  options={PRESETS.map((p) => ({ value: p.id, label: p.label }))}
                />
              </div>
              <Switch
                size="sm"
                label="Modo oscuro"
                checked={previewMode === 'dark'}
                onChange={(e) => setPreviewMode(e.target.checked ? 'dark' : 'light')}
              />
            </Flex>
          }
        />
        <CardBody>
          <MasitasProvider scope="local" theme={previewMode} customTheme={customVars}>
            <div
              style={{
                padding: 24,
                background: 'var(--ms-color-bg)',
                color: 'var(--ms-color-text)',
                border: 'var(--ms-border-width) solid var(--ms-color-border)',
              }}
            >
              <Stack gap={4}>
                <Flex gap={2} wrap="wrap" align="center">
                  <Button variant="primary">Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="accent">Accent</Button>
                  <Button variant="outline">Outline</Button>
                  <Badge tone="primary" variant="solid">
                    px: {active.px}px
                  </Badge>
                </Flex>
                <Progress label="Capacidad del horno" value={68} showValue tone="primary" />
              </Stack>
            </div>
          </MasitasProvider>
        </CardBody>
      </Card>

      <CodeBlock label="TEMA TYPESCRIPT" code={generatedTs} />
      <CodeBlock label="CSS EQUIVALENTE" code={themeToCss(':root', customVars)} />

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
