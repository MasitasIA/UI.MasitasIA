/**
 * Genera packages/masitasui/src/styles/tokens.css a partir de src/lib/design-tokens.ts.
 * tokens.css solo declara custom properties y @font-face: no estiliza elementos del proyecto.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { semanticColors, scales } from '../packages/masitasui/src/lib/design-tokens';
import { SRC } from './lib/paths';

const colorNames = Object.keys(semanticColors) as (keyof typeof semanticColors)[];
const indent = (lines: string[], n = 2) => lines.map((l) => ' '.repeat(n) + l).join('\n');
const block = (selector: string, lines: string[], n = 2) =>
  `${' '.repeat(n)}${selector} {\n${indent(lines, n + 2)}\n${' '.repeat(n)}}`;

const rawVars = colorNames.flatMap((name) => {
  const [light, dark] = semanticColors[name];
  return [`--ms-${name}-light: ${light};`, `--ms-${name}-dark: ${dark};`];
});

const scaleVars = [
  `--ms-px: ${scales.px};`,
  ...Object.entries(scales.space).map(([k, v]) => `--ms-space-${k}: ${v};`),
  ...Object.entries(scales.font).map(([k, v]) => `--ms-font-${k}: ${v};`),
  ...Object.entries(scales.text).map(([k, v]) => `--ms-text-${k}: ${v};`),
  ...Object.entries(scales.leading).map(([k, v]) => `--ms-leading-${k}: ${v};`),
  ...Object.entries(scales.duration).map(([k, v]) => `--ms-duration-${k}: ${v};`),
  ...Object.entries(scales.ease).map(([k, v]) => `--ms-ease-${k}: ${v};`),
  ...Object.entries(scales.z).map(([k, v]) => `--ms-z-${k}: ${v};`),
];

const mode = (m: 'light' | 'dark') =>
  colorNames.map((name) => `--ms-color-${name}: var(--ms-${name}-${m});`);

const lightDark = colorNames.map(
  (name) => `--ms-color-${name}: light-dark(var(--ms-${name}-light), var(--ms-${name}-dark));`,
);

/** Tokens compuestos: dependen del pixel base y de colores, se recalculan por tema. */
const composite = [
  '--ms-border-width: var(--ms-px);',
  '--ms-focus-width: calc(var(--ms-px) * 2);',
  '--ms-focus-offset: calc(var(--ms-px) * 2);',
  '--ms-shadow-sm: var(--ms-px) var(--ms-px) 0 0 var(--ms-color-shadow);',
  '--ms-shadow-md: calc(var(--ms-px) * 2) calc(var(--ms-px) * 2) 0 0 var(--ms-color-shadow);',
  '--ms-shadow-lg: calc(var(--ms-px) * 4) calc(var(--ms-px) * 4) 0 0 var(--ms-color-shadow);',
  '--ms-pixel-border: 0 calc(var(--ms-px) * -1) 0 0 var(--ms-color-border), 0 var(--ms-px) 0 0 var(--ms-color-border), calc(var(--ms-px) * -1) 0 0 0 var(--ms-color-border), var(--ms-px) 0 0 0 var(--ms-color-border);',
];

const fontFace = (weight: number) => `@font-face {
  font-family: 'Masitas Pixel';
  src: url('./fonts/silkscreen-${weight}.woff2') format('woff2');
  font-weight: ${weight};
  font-style: normal;
  font-display: swap;
}`;

const css = `/*
 * MasitasUI — tokens de diseño.
 * ARCHIVO GENERADO por scripts/generate-tokens.ts desde src/lib/design-tokens.ts. No editar a mano.
 *
 * Solo declara custom properties (--ms-*) y la fuente pixel: no aplica estilos a tu proyecto.
 * Modo de color: agregá data-theme="light" | "dark" | "system" en <html> o en cualquier contenedor.
 * Sin data-theme, los componentes se ven en modo claro.
 * Fuente: Silkscreen (SIL Open Font License 1.1, ver fonts/OFL.txt).
 */

${fontFace(400)}

${fontFace(700)}

@layer masitas {
${block(':root', [...scaleVars, ...rawVars])}

${block(':root,\n  [data-theme]', [...mode('light'), ...composite])}

  /* Respaldo para navegadores sin light-dark() */
${block("[data-theme='dark']", mode('dark'))}

  @media (prefers-color-scheme: dark) {
${block("[data-theme='system']", mode('dark'), 4)}
  }

  @supports (color: light-dark(#000, #fff)) {
${block(':root,\n    [data-theme]', lightDark, 4)}
  }

  [data-theme='light'] {
    color-scheme: light;
  }

  [data-theme='dark'] {
    color-scheme: dark;
  }

  [data-theme='system'] {
    color-scheme: light dark;
  }

  /* =========================================================================
     Esquinas redondeadas pixel art (escalonadas con --ms-px, CSS puro)
     - data-corners="pixel" | "pixel-lg" en <html> / MasitasProvider aplica
       esquinas pixel redondeadas automáticamente a botones (.ms-btn y .ms-icon-btn).
     - Las clases .ms-corners-pixel / .ms-corners-pixel-lg permiten aplicar
       el mismo borde pixelado opcionalmente en cualquier otro componente.
     ========================================================================= */
  .ms-corners-pixel.ms-corners-pixel:not(.ms-combobox):not(.ms-datepicker),
  .ms-combobox.ms-corners-pixel > .ms-combobox__control,
  .ms-datepicker.ms-corners-pixel > .ms-datepicker__trigger,
  [data-corners='pixel'] .ms-icon-btn:not(.ms-corners-sharp):not(.ms-corners-pixel-lg) {
    position: relative;
    border: none;
    box-shadow: none;
    clip-path: polygon(
      0 calc(var(--ms-px) * 2),
      var(--ms-px) calc(var(--ms-px) * 2),
      var(--ms-px) var(--ms-px),
      calc(var(--ms-px) * 2) var(--ms-px),
      calc(var(--ms-px) * 2) 0,
      calc(100% - var(--ms-px) * 2) 0,
      calc(100% - var(--ms-px) * 2) var(--ms-px),
      calc(100% - var(--ms-px)) var(--ms-px),
      calc(100% - var(--ms-px)) calc(var(--ms-px) * 2),
      100% calc(var(--ms-px) * 2),
      100% calc(100% - var(--ms-px) * 2),
      calc(100% - var(--ms-px)) calc(100% - var(--ms-px) * 2),
      calc(100% - var(--ms-px)) calc(100% - var(--ms-px)),
      calc(100% - var(--ms-px) * 2) calc(100% - var(--ms-px)),
      calc(100% - var(--ms-px) * 2) 100%,
      calc(var(--ms-px) * 2) 100%,
      calc(var(--ms-px) * 2) calc(100% - var(--ms-px)),
      var(--ms-px) calc(100% - var(--ms-px)),
      var(--ms-px) calc(100% - var(--ms-px) * 2),
      0 calc(100% - var(--ms-px) * 2)
    );
  }

  .ms-corners-pixel.ms-corners-pixel:not(.ms-combobox):not(.ms-datepicker)::after,
  .ms-combobox.ms-corners-pixel > .ms-combobox__control::after,
  .ms-datepicker.ms-corners-pixel > .ms-datepicker__trigger::after,
  [data-corners='pixel'] .ms-icon-btn:not(.ms-corners-sharp):not(.ms-corners-pixel-lg)::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    box-shadow:
      inset 0 var(--ms-px) 0 0 var(--ms-color-border),
      inset 0 calc(var(--ms-px) * -1) 0 0 var(--ms-color-border),
      inset var(--ms-px) 0 0 0 var(--ms-color-border),
      inset calc(var(--ms-px) * -1) 0 0 0 var(--ms-color-border);
    background-repeat: no-repeat;
    background-size: var(--ms-px) var(--ms-px);
    background-image:
      linear-gradient(var(--ms-color-border), var(--ms-color-border)),
      linear-gradient(var(--ms-color-border), var(--ms-color-border)),
      linear-gradient(var(--ms-color-border), var(--ms-color-border)),
      linear-gradient(var(--ms-color-border), var(--ms-color-border));
    background-position:
      left var(--ms-px) top var(--ms-px),
      right var(--ms-px) top var(--ms-px),
      left var(--ms-px) bottom var(--ms-px),
      right var(--ms-px) bottom var(--ms-px);
  }

  .ms-corners-pixel-lg.ms-corners-pixel-lg:not(.ms-combobox):not(.ms-datepicker),
  .ms-combobox.ms-corners-pixel-lg > .ms-combobox__control,
  .ms-datepicker.ms-corners-pixel-lg > .ms-datepicker__trigger,
  [data-corners='pixel-lg'] .ms-icon-btn:not(.ms-corners-sharp):not(.ms-corners-pixel) {
    position: relative;
    border: none;
    box-shadow: none;
    clip-path: polygon(
      0 calc(var(--ms-px) * 3),
      var(--ms-px) calc(var(--ms-px) * 3),
      var(--ms-px) calc(var(--ms-px) * 2),
      calc(var(--ms-px) * 2) calc(var(--ms-px) * 2),
      calc(var(--ms-px) * 2) var(--ms-px),
      calc(var(--ms-px) * 3) var(--ms-px),
      calc(var(--ms-px) * 3) 0,
      calc(100% - var(--ms-px) * 3) 0,
      calc(100% - var(--ms-px) * 3) var(--ms-px),
      calc(100% - var(--ms-px) * 2) var(--ms-px),
      calc(100% - var(--ms-px) * 2) calc(var(--ms-px) * 2),
      calc(100% - var(--ms-px)) calc(var(--ms-px) * 2),
      calc(100% - var(--ms-px)) calc(var(--ms-px) * 3),
      100% calc(var(--ms-px) * 3),
      100% calc(100% - var(--ms-px) * 3),
      calc(100% - var(--ms-px)) calc(100% - var(--ms-px) * 3),
      calc(100% - var(--ms-px)) calc(100% - var(--ms-px) * 2),
      calc(100% - var(--ms-px) * 2) calc(100% - var(--ms-px) * 2),
      calc(100% - var(--ms-px) * 2) calc(100% - var(--ms-px)),
      calc(100% - var(--ms-px) * 3) calc(100% - var(--ms-px)),
      calc(100% - var(--ms-px) * 3) 100%,
      calc(var(--ms-px) * 3) 100%,
      calc(var(--ms-px) * 3) calc(100% - var(--ms-px)),
      calc(var(--ms-px) * 2) calc(100% - var(--ms-px)),
      calc(var(--ms-px) * 2) calc(100% - var(--ms-px) * 2),
      var(--ms-px) calc(100% - var(--ms-px) * 2),
      var(--ms-px) calc(100% - var(--ms-px) * 3),
      0 calc(100% - var(--ms-px) * 3)
    );
  }

  .ms-corners-pixel-lg.ms-corners-pixel-lg:not(.ms-combobox):not(.ms-datepicker)::after,
  .ms-combobox.ms-corners-pixel-lg > .ms-combobox__control::after,
  .ms-datepicker.ms-corners-pixel-lg > .ms-datepicker__trigger::after,
  [data-corners='pixel-lg'] .ms-icon-btn:not(.ms-corners-sharp):not(.ms-corners-pixel)::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    box-shadow:
      inset 0 var(--ms-px) 0 0 var(--ms-color-border),
      inset 0 calc(var(--ms-px) * -1) 0 0 var(--ms-color-border),
      inset var(--ms-px) 0 0 0 var(--ms-color-border),
      inset calc(var(--ms-px) * -1) 0 0 0 var(--ms-color-border);
    background-repeat: no-repeat;
    background-size: var(--ms-px) var(--ms-px);
    background-image:
      linear-gradient(var(--ms-color-border), var(--ms-color-border)),
      linear-gradient(var(--ms-color-border), var(--ms-color-border)),
      linear-gradient(var(--ms-color-border), var(--ms-color-border)),
      linear-gradient(var(--ms-color-border), var(--ms-color-border)),
      linear-gradient(var(--ms-color-border), var(--ms-color-border)),
      linear-gradient(var(--ms-color-border), var(--ms-color-border)),
      linear-gradient(var(--ms-color-border), var(--ms-color-border)),
      linear-gradient(var(--ms-color-border), var(--ms-color-border));
    background-position:
      left var(--ms-px) top calc(var(--ms-px) * 2),
      left calc(var(--ms-px) * 2) top var(--ms-px),
      right var(--ms-px) top calc(var(--ms-px) * 2),
      right calc(var(--ms-px) * 2) top var(--ms-px),
      left var(--ms-px) bottom calc(var(--ms-px) * 2),
      left calc(var(--ms-px) * 2) bottom var(--ms-px),
      right var(--ms-px) bottom calc(var(--ms-px) * 2),
      right calc(var(--ms-px) * 2) bottom var(--ms-px);
  }
}
`;

const out = join(SRC, 'styles', 'tokens.css');
writeFileSync(out, css);
console.log(`tokens.css generado (${colorNames.length} colores semánticos) → ${out}`);
