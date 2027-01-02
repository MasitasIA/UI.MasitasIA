/**
 * Genera packages/masitasui/src/styles/tokens.css a partir de src/lib/design-tokens.ts.
 * Incluye custom properties (--ms-*), fuentes autoalojadas Silkscreen y el motor CSS puro
 * de esquinas pixel art (sharp, pixel, pixel-lg, pixel-xl, pill, circle) y estilos de borde
 * (solid, bevel, double, dashed, none).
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

const composite = [
  '--ms-border-width: var(--ms-px);',
  '--ms-corner-border: var(--ms-color-border);',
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

const quicksandFaces = `@font-face {
  font-family: 'Quicksand';
  src: url('./fonts/quicksand-latin-ext.woff2') format('woff2');
  font-weight: 400 700;
  font-style: normal;
  font-display: swap;
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
}

@font-face {
  font-family: 'Quicksand';
  src: url('./fonts/quicksand-latin.woff2') format('woff2');
  font-weight: 400 700;
  font-style: normal;
  font-display: swap;
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}`;

/**
 * Generador matemático de polígonos escalonados pixel art.
 * `profile` indica el desplazamiento X (en unidades de paso) por cada fila Y desde 0 hasta `profile.length - 1`,
 * terminando en el valor del borde lateral (0 para exterior, `thickness` para interior).
 */
type UnitMode = 'px' | 'pct';

function fmtCoord(val: number, fromEnd: boolean, unit: UnitMode, clampHalf: boolean): string {
  if (val === 0) return fromEnd ? '100%' : '0';
  if (unit === 'pct') {
    const pct = fromEnd ? 100 - val : val;
    return `${Number(pct.toFixed(3))}%`;
  }
  const len = val === 1 ? 'var(--ms-px)' : `calc(var(--ms-px) * ${val})`;
  const safeLen = clampHalf ? `min(${len}, 50%)` : len;
  return fromEnd ? `calc(100% - ${safeLen})` : safeLen;
}

/** Genera la lista de puntos (sentido horario) del polígono completo a partir de un perfil de esquina TL. */
function buildSteppedLoop(
  profile: readonly number[],
  startY: number,
  unit: UnitMode,
  stepSize: number,
  clampHalf: boolean,
): string[] {
  // Cada fila i ocupa verticalmente [startY + i*stepSize, startY + (i+1)*stepSize] con X = profile[i].
  // Construimos los puntos del cuadrante TL yendo de izquierda-abajo hacia arriba-derecha:
  const tl: Array<{ x: number; y: number }> = [];
  const rows = profile.length - 1;
  // Empezamos en el punto superior-izquierdo del tramo plano superior (profile[0], startY)
  // y recorremos horario: TR -> BR -> BL -> TL
  // Primero construimos TL desde arriba-derecha hacia abajo-izquierda para espejar limpiamente:
  const tlDown: Array<{ x: number; y: number }> = [];
  let curX = profile[0]!;
  let curY = startY;
  tlDown.push({ x: curX, y: curY });
  for (let i = 0; i < rows; i++) {
    const nextX = profile[i + 1]!;
    const nextY = startY + (i + 1) * stepSize;
    if (nextX !== curX) {
      tlDown.push({ x: curX, y: nextY });
      tlDown.push({ x: nextX, y: nextY });
      curX = nextX;
    }
    curY = nextY;
  }
  if (tlDown[tlDown.length - 1]!.y !== curY) {
    tlDown.push({ x: curX, y: curY });
  }

  // Cuadrante TR (espejo horizontal de tlDown, de arriba hacia abajo)
  const tr = tlDown.map((p) => ({ x: p.x, y: p.y, fx: true, fy: false }));
  // Cuadrante BR (espejo vertical de TR, de derecha-abajo hacia abajo-izquierda)
  const br = [...tlDown].reverse().map((p) => ({ x: p.x, y: p.y, fx: true, fy: true }));
  // Cuadrante BL (espejo horizontal de BR, de abajo hacia izquierda-arriba)
  const bl = tlDown.map((p) => ({ x: p.x, y: p.y, fx: false, fy: true }));
  // Cuadrante TL (tlDown invertido, de izquierda hacia arriba-derecha)
  for (let i = tlDown.length - 1; i >= 0; i--) {
    tl.push(tlDown[i]!);
  }
  const tlPts = tl.map((p) => ({ x: p.x, y: p.y, fx: false, fy: false }));

  const all = [...tr, ...br, ...bl, ...tlPts];
  const dedup: string[] = [];
  for (const pt of all) {
    const s = `${fmtCoord(pt.x, pt.fx, unit, clampHalf)} ${fmtCoord(pt.y, pt.fy, unit, clampHalf)}`;
    if (dedup[dedup.length - 1] !== s) {
      dedup.push(s);
    }
  }
  if (dedup.length > 1 && dedup[0] === dedup[dedup.length - 1]) {
    dedup.pop();
  }
  return dedup;
}

/**
 * Calcula el perfil interior de 1 paso de grosor (fórmula exacta: x_in(r) = max(x_out(r-1), x_out(r) + step)).
 * Si el perfil ya colapsó a un rectángulo simple (length <= 1), retrocede 1 paso hacia adentro.
 */
function buildInnerProfile(outer: readonly number[], step: number): number[] {
  if (outer.length <= 1) {
    return [(outer[0] ?? 0) + step];
  }
  const inner: number[] = [];
  for (let r = 1; r < outer.length; r++) {
    inner.push(Math.max(outer[r - 1]!, outer[r]! + step));
  }
  return inner;
}

/**
 * Construye un `polygon(evenodd, ...)` continuo que cubre 100% del bounding box
 * y recorta el hueco interior `innerLoop`. El borde exterior lo recorta una sola vez
 * el `clip-path` del elemento padre, eliminando cualquier franja subpixel del fondo interno
 * (especialmente visible en círculos porcentuales o con zoom).
 */
function buildRingPolygon(innerLoop: readonly string[]): string {
  const rev = [...innerLoop].reverse();
  const seamInner = rev[0]!;
  const combined = [
    '0 0',
    '100% 0',
    '100% 100%',
    '0 100%',
    '0 0',
    ...rev,
    seamInner,
  ];
  return `polygon(evenodd, ${combined.join(', ')})`;
}

/**
 * Construye un doble anillo RPG concéntrico en un único `polygon(evenodd, ...)`:
 * rectángulo exterior -> resta inner1 -> suma inner2 -> resta inner3.
 * Sigue la curva escalonada exacta de las 5 formas (incluyendo pill y circle).
 */
function buildDoubleRingPolygon(
  inner1: readonly string[],
  inner2: readonly string[],
  inner3: readonly string[],
): string {
  const rev1 = [...inner1].reverse();
  const rev3 = [...inner3].reverse();
  const combined = [
    '0 0',
    '100% 0',
    '100% 100%',
    '0 100%',
    '0 0',
    ...rev1,
    rev1[0]!,
    '0 0',
    ...inner2,
    inner2[0]!,
    '0 0',
    ...rev3,
    rev3[0]!,
  ];
  return `polygon(evenodd, ${combined.join(', ')})`;
}

interface CornerShapeSpec {
  name: 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle';
  outerProfile: readonly number[];
  unit: UnitMode;
  stepSize: number;
  clampHalf: boolean;
  aspectSquare?: boolean;
  padX: string;
  padY: string;
  minH: string;
}

const CORNER_SHAPES: readonly CornerShapeSpec[] = [
  {
    name: 'pixel',
    outerProfile: [2, 1, 0],
    unit: 'px',
    stepSize: 1,
    clampHalf: false,
    padX: 'calc(var(--ms-px) * 2 + 4px)',
    padY: 'calc(var(--ms-px) * 2)',
    minH: 'calc(var(--ms-px) * 6 + 16px)',
  },
  {
    name: 'pixel-lg',
    outerProfile: [3, 2, 1, 0],
    unit: 'px',
    stepSize: 1,
    clampHalf: false,
    padX: 'calc(var(--ms-px) * 3 + 4px)',
    padY: 'calc(var(--ms-px) * 2)',
    minH: 'calc(var(--ms-px) * 7 + 16px)',
  },
  {
    name: 'pixel-xl',
    outerProfile: [5, 3, 2, 1, 1, 0],
    unit: 'px',
    stepSize: 1,
    clampHalf: true,
    padX: 'calc(var(--ms-px) * 5 + 4px)',
    padY: 'calc(var(--ms-px) * 2 + 2px)',
    minH: 'calc(var(--ms-px) * 10 + 12px)',
  },
  {
    name: 'pill',
    outerProfile: [7, 5, 3, 2, 1, 1, 1, 0],
    unit: 'px',
    stepSize: 1,
    clampHalf: true,
    padX: 'calc(var(--ms-px) * 6 + 6px)',
    padY: 'calc(var(--ms-px) * 2 + 2px)',
    minH: 'calc(var(--ms-px) * 10 + 12px)',
  },
  {
    name: 'circle',
    // Círculo pixel art simétrico de Bresenham sobre grilla 16×16 (1 celda = 6.25%)
    outerProfile: [31.25, 18.75, 12.5, 6.25, 6.25, 0],
    unit: 'pct',
    stepSize: 6.25,
    clampHalf: false,
    aspectSquare: true,
    padX: 'calc(var(--ms-px) * 3 + 4px)',
    padY: 'calc(var(--ms-px) * 2 + 2px)',
    minH: 'calc(var(--ms-px) * 8 + 16px)',
  },
];

const ALL_CORNER_NAMES = ['sharp', 'pixel', 'pixel-lg', 'pixel-xl', 'pill', 'circle'] as const;

const SCOPE_ALL_TARGETS = [
  '.ms-card',
  '.ms-panel',
  '.ms-pcard',
  '.ms-alert',
  '.ms-badge',
  '.ms-input-wrap',
  '.ms-select-wrap',
  '.ms-textarea-wrap',
  '.ms-empty',
  '.ms-stat',
  '.ms-chart-box',
  '.ms-dialogue',
  '.ms-inv',
  '.ms-quest',
  '.ms-craft',
  '.ms-bento__item',
  '.ms-avatar',
  '.ms-modal',
  '.ms-drawer',
  '.ms-upload__zone',
  '.ms-tree',
  '.ms-stepper__trigger',
] as const;

function notOtherCorners(current: string): string {
  const exclusions = ALL_CORNER_NAMES.filter((n) => n !== current)
    .map((n) => `:not(.ms-corners-${n})`)
    .join('');
  return `:where(${exclusions})`;
}

function buildCornerCss(): string {
  const sections: string[] = [];

  sections.push(`  /* =========================================================================
     Motor de esquinas redondeadas Pixel Art y estilos de borde (v0.7.0, CSS puro)
     - Formas: sharp | pixel | pixel-lg | pixel-xl | pill | circle (Bresenham 16×16)
     - Estilos de borde: solid | bevel | double | dashed | none
     - Alcance global: data-corners="..." afecta botones por defecto;
       con data-corners-scope="all" (<MasitasProvider cornersScope="all">) se aplica
       automáticamente a contenedores, formularios, overlays y Pixel Art compatibles.
     ========================================================================= */`);

  for (const shape of CORNER_SHAPES) {
    const outerLoop = buildSteppedLoop(
      shape.outerProfile,
      0,
      shape.unit,
      shape.stepSize,
      shape.clampHalf,
    );
    const innerProfile = buildInnerProfile(shape.outerProfile, shape.stepSize);
    const innerLoop = buildSteppedLoop(
      innerProfile,
      shape.stepSize,
      shape.unit,
      shape.stepSize,
      shape.clampHalf,
    );
    const inner2Profile = buildInnerProfile(innerProfile, shape.stepSize);
    const inner2Loop = buildSteppedLoop(
      inner2Profile,
      shape.stepSize * 2,
      shape.unit,
      shape.stepSize,
      shape.clampHalf,
    );
    const inner3Profile = buildInnerProfile(inner2Profile, shape.stepSize);
    const inner3Loop = buildSteppedLoop(
      inner3Profile,
      shape.stepSize * 3,
      shape.unit,
      shape.stepSize,
      shape.clampHalf,
    );

    const outerPoly = `polygon(${outerLoop.join(', ')})`;
    const ringPoly = buildRingPolygon(innerLoop);
    const doubleRingPoly = buildDoubleRingPolygon(innerLoop, inner2Loop, inner3Loop);
    const notOthers = notOtherCorners(shape.name);

    const scopeAllSelectors = SCOPE_ALL_TARGETS.map(
      (sel) => `[data-corners-scope='all'][data-corners='${shape.name}'] ${sel}${notOthers}`,
    );
    const scopeAllAfterSelectors = SCOPE_ALL_TARGETS.map(
      (sel) => `[data-corners-scope='all'][data-corners='${shape.name}'] ${sel}${notOthers}::after`,
    );

    const mainSelectors = [
      `.ms-corners-${shape.name}.ms-corners-${shape.name}:not(.ms-combobox):not(.ms-datepicker):not(.ms-upload)`,
      `.ms-combobox.ms-corners-${shape.name} > .ms-combobox__control`,
      `.ms-datepicker.ms-corners-${shape.name} > .ms-datepicker__trigger`,
      `.ms-upload.ms-corners-${shape.name} > .ms-upload__zone`,
      `[data-corners='${shape.name}'] .ms-icon-btn${notOthers}`,
      `[data-corners='${shape.name}'] .ms-btn:not(.ms-btn--ghost)${notOthers}`,
      `[data-corners-scope='all'][data-corners='${shape.name}'] .ms-combobox${notOthers} > .ms-combobox__control`,
      `[data-corners-scope='all'][data-corners='${shape.name}'] .ms-datepicker${notOthers} > .ms-datepicker__trigger`,
      ...scopeAllSelectors,
    ];

    const afterSelectors = [
      `.ms-corners-${shape.name}.ms-corners-${shape.name}:not(.ms-combobox):not(.ms-datepicker):not(.ms-upload)::after`,
      `.ms-combobox.ms-corners-${shape.name} > .ms-combobox__control::after`,
      `.ms-datepicker.ms-corners-${shape.name} > .ms-datepicker__trigger::after`,
      `.ms-upload.ms-corners-${shape.name} > .ms-upload__zone::after`,
      `[data-corners='${shape.name}'] .ms-icon-btn${notOthers}::after`,
      `[data-corners='${shape.name}'] .ms-btn:not(.ms-btn--ghost)${notOthers}::after`,
      `[data-corners-scope='all'][data-corners='${shape.name}'] .ms-combobox${notOthers} > .ms-combobox__control::after`,
      `[data-corners-scope='all'][data-corners='${shape.name}'] .ms-datepicker${notOthers} > .ms-datepicker__trigger::after`,
      ...scopeAllAfterSelectors,
    ];

    const extraRules = shape.aspectSquare
      ? ['    aspect-ratio: 1;', '    justify-content: center;', '    align-items: center;']
      : [];

    sections.push(`  ${mainSelectors.join(',\n  ')} {
    position: relative;
    border: none;
    box-shadow: none;
    --ms-corner-clip: ${outerPoly};
    --ms-corner-ring: ${ringPoly};
    --ms-corner-double-ring: ${doubleRingPoly};
    --ms-corner-pad-x: ${shape.padX};
    --ms-corner-pad-y: ${shape.padY};
    --ms-corner-min-h: ${shape.minH};
    clip-path: var(--ms-corner-clip);${extraRules.length ? `\n${extraRules.join('\n')}` : ''}
  }

  ${afterSelectors.join(',\n  ')} {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    background-color: var(--ms-corner-border, var(--ms-color-border));
    clip-path: var(--ms-corner-ring);
  }`);
  }

  // Ajuste automático de padding y altura mínima proporcional a --ms-px para que los escalones
  // de pixel-xl / pill / circle nunca muerdan el texto incluso con --ms-px: 3px o 4px.
  const roundedClassList = ':is(.ms-corners-pixel, .ms-corners-pixel-lg, .ms-corners-pixel-xl, .ms-corners-pill, .ms-corners-circle)';
  const inheritedScope = "[data-corners-scope='all'][data-corners]:not([data-corners='sharp'])";
  const inheritedBtns = "[data-corners]:not([data-corners='sharp'])";

  sections.push(`  /* Padding y altura mínima reactivos a --ms-px para formas redondeadas */
  .ms-btn:not(.ms-icon-btn)${roundedClassList},
  ${inheritedBtns} .ms-btn:not(.ms-icon-btn):not(.ms-btn--ghost):not(.ms-corners-sharp) {
    min-height: max(38px, var(--ms-corner-min-h, 38px));
    padding-inline: max(var(--ms-space-4), var(--ms-corner-pad-x, var(--ms-space-4)));
    padding-block: max(var(--ms-space-2), var(--ms-corner-pad-y, var(--ms-space-2)));
  }

  .ms-btn--sm:not(.ms-icon-btn)${roundedClassList},
  ${inheritedBtns} .ms-btn--sm:not(.ms-icon-btn):not(.ms-btn--ghost):not(.ms-corners-sharp) {
    min-height: max(30px, var(--ms-corner-min-h, 30px));
    padding-inline: max(var(--ms-space-3), var(--ms-corner-pad-x, var(--ms-space-3)));
  }

  .ms-btn--lg:not(.ms-icon-btn)${roundedClassList},
  ${inheritedBtns} .ms-btn--lg:not(.ms-icon-btn):not(.ms-btn--ghost):not(.ms-corners-sharp) {
    min-height: max(46px, var(--ms-corner-min-h, 46px));
    padding-inline: max(var(--ms-space-6), var(--ms-corner-pad-x, var(--ms-space-6)));
  }

  .ms-badge${roundedClassList},
  ${inheritedScope} .ms-badge:not(.ms-corners-sharp) {
    padding-inline: max(var(--ms-space-2), var(--ms-corner-pad-x, var(--ms-space-2)));
    padding-block: max(calc(var(--ms-px) * 1.5), var(--ms-corner-pad-y, calc(var(--ms-px) * 1.5)));
  }

  :is(.ms-input-wrap, .ms-select-wrap)${roundedClassList},
  :is(.ms-combobox, .ms-datepicker)${roundedClassList} > :is(.ms-combobox__control, .ms-datepicker__trigger),
  ${inheritedScope} :is(.ms-input-wrap, .ms-select-wrap):not(.ms-corners-sharp),
  ${inheritedScope} :is(.ms-combobox, .ms-datepicker):not(.ms-corners-sharp) > :is(.ms-combobox__control, .ms-datepicker__trigger) {
    min-height: max(38px, var(--ms-corner-min-h, 38px));
    padding-inline: max(var(--ms-space-3), var(--ms-corner-pad-x, var(--ms-space-3)));
  }

  .ms-textarea-wrap${roundedClassList},
  ${inheritedScope} .ms-textarea-wrap:not(.ms-corners-sharp) {
    padding: max(var(--ms-space-2), var(--ms-corner-pad-y, var(--ms-space-2))) max(var(--ms-space-3), var(--ms-corner-pad-x, var(--ms-space-3)));
  }

  :is(.ms-alert, .ms-stat, .ms-panel--pad-sm, .ms-frame--pad-sm)${roundedClassList},
  ${inheritedScope} :is(.ms-alert, .ms-stat, .ms-panel--pad-sm, .ms-frame--pad-sm):not(.ms-corners-sharp) {
    padding-inline: max(var(--ms-space-3), var(--ms-corner-pad-x, var(--ms-space-3)));
    padding-block: max(var(--ms-space-2), var(--ms-corner-pad-y, var(--ms-space-2)));
  }

  /* Foco accesible interno sobre elementos recortados con clip-path (evita recorte de outline exterior) */
  ${roundedClassList}:focus-visible,
  ${inheritedBtns} :is(.ms-btn, .ms-icon-btn):not(.ms-corners-sharp):focus-visible {
    outline: var(--ms-focus-width) solid var(--ms-color-focus);
    outline-offset: calc(var(--ms-px) * -2);
  }

  /* =========================================================================
     Estilos de borde adicionales (solid | bevel | double | dashed | none)
     Compatibles tanto con esquinas rectas (sharp) como con las 5 formas pixel.
     ========================================================================= */

  /* 1. Bevel 3D retro (luz arriba/izquierda + sombra abajo/derecha estilo 16-bit) */
  .ms-border-bevel.ms-border-bevel.ms-border-bevel {
    border-top-color: color-mix(in oklab, var(--ms-corner-border, var(--ms-color-border)) 55%, white);
    border-left-color: color-mix(in oklab, var(--ms-corner-border, var(--ms-color-border)) 55%, white);
    box-shadow:
      inset calc(var(--ms-px) * 2) calc(var(--ms-px) * 2) 0 0 rgb(255 255 255 / 0.55),
      inset calc(var(--ms-px) * -2) calc(var(--ms-px) * -2) 0 0 rgb(0 0 0 / 0.34),
      var(--ms-shadow-sm);
  }

  :is(.ms-corners-pixel, .ms-corners-pixel-lg, .ms-corners-pixel-xl, .ms-corners-pill, .ms-corners-circle).ms-border-bevel.ms-border-bevel,
  [data-corners]:not([data-corners='sharp']) .ms-border-bevel.ms-border-bevel:not(.ms-corners-sharp) {
    box-shadow:
      inset calc(var(--ms-px) * 3) calc(var(--ms-px) * 3) 0 0 rgb(255 255 255 / 0.58),
      inset calc(var(--ms-px) * -3) calc(var(--ms-px) * -3) 0 0 rgb(0 0 0 / 0.34);
  }

  :is(.ms-corners-pixel, .ms-corners-pixel-lg, .ms-corners-pixel-xl, .ms-corners-pill, .ms-corners-circle).ms-border-bevel.ms-border-bevel::after,
  .ms-combobox.ms-border-bevel > .ms-combobox__control::after,
  .ms-datepicker.ms-border-bevel > .ms-datepicker__trigger::after,
  .ms-upload.ms-border-bevel > .ms-upload__zone::after,
  [data-corners]:not([data-corners='sharp']) .ms-border-bevel.ms-border-bevel:not(.ms-corners-sharp)::after {
    background-color: transparent;
    background-image: linear-gradient(
      135deg,
      color-mix(in oklab, var(--ms-corner-border, var(--ms-color-border)) 48%, white) 0% 49.5%,
      var(--ms-corner-border, var(--ms-color-border)) 50.5% 100%
    );
  }

  /* 2. Double (doble marco RPG clásico concéntrico, tanto en sharp como en formas pixel/circle) */
  .ms-border-double.ms-border-double.ms-border-double {
    box-shadow:
      inset 0 0 0 calc(var(--ms-px) * 2) var(--ms-color-surface),
      inset 0 0 0 calc(var(--ms-px) * 3) var(--ms-corner-border, var(--ms-color-border)),
      var(--ms-shadow-sm);
  }

  :is(.ms-corners-pixel, .ms-corners-pixel-lg, .ms-corners-pixel-xl, .ms-corners-pill, .ms-corners-circle).ms-border-double.ms-border-double,
  [data-corners]:not([data-corners='sharp']) .ms-border-double.ms-border-double:not(.ms-corners-sharp) {
    box-shadow: none;
  }

  :is(.ms-corners-pixel, .ms-corners-pixel-lg, .ms-corners-pixel-xl, .ms-corners-pill, .ms-corners-circle).ms-border-double.ms-border-double::after,
  .ms-combobox.ms-border-double > .ms-combobox__control::after,
  .ms-datepicker.ms-border-double > .ms-datepicker__trigger::after,
  .ms-upload.ms-border-double > .ms-upload__zone::after,
  [data-corners]:not([data-corners='sharp']) .ms-border-double.ms-border-double:not(.ms-corners-sharp)::after {
    clip-path: var(--ms-corner-double-ring, var(--ms-corner-ring));
  }

  /* 3. Dashed (punteado pixelado) */
  .ms-border-dashed.ms-border-dashed.ms-border-dashed {
    border-style: dashed;
  }

  :is(.ms-corners-pixel, .ms-corners-pixel-lg, .ms-corners-pixel-xl, .ms-corners-pill, .ms-corners-circle).ms-border-dashed.ms-border-dashed::after,
  .ms-combobox.ms-border-dashed > .ms-combobox__control::after,
  .ms-datepicker.ms-border-dashed > .ms-datepicker__trigger::after,
  .ms-upload.ms-border-dashed > .ms-upload__zone::after,
  [data-corners]:not([data-corners='sharp']) .ms-border-dashed.ms-border-dashed:not(.ms-corners-sharp)::after {
    background-color: transparent;
    background-image: repeating-linear-gradient(
      45deg,
      var(--ms-corner-border, var(--ms-color-border)) 0 calc(var(--ms-px) * 2),
      transparent calc(var(--ms-px) * 2) calc(var(--ms-px) * 4)
    );
  }

  /* 4. None (solo silueta escalonada sin contorno) */
  .ms-border-none.ms-border-none.ms-border-none {
    border-color: transparent;
    box-shadow: none;
  }

  :is(.ms-corners-pixel, .ms-corners-pixel-lg, .ms-corners-pixel-xl, .ms-corners-pill, .ms-corners-circle).ms-border-none.ms-border-none::after,
  .ms-combobox.ms-border-none > .ms-combobox__control::after,
  .ms-datepicker.ms-border-none > .ms-datepicker__trigger::after,
  .ms-upload.ms-border-none > .ms-upload__zone::after,
  [data-corners]:not([data-corners='sharp']) .ms-border-none.ms-border-none:not(.ms-corners-sharp)::after {
    display: none;
  }

  /* =========================================================================
     Modo Alto Contraste del sistema (Windows High Contrast / forced-colors)
     Mapea tokens a system colors, restaura bordes nativos sobre clip-path,
     preserva indicadores de foco Highlight y garantiza contraste en SVG.
     ========================================================================= */
  @media (forced-colors: active) {
    :root,
    [data-theme] {
      --ms-color-bg: Canvas;
      --ms-color-bg-subtle: Canvas;
      --ms-color-surface: Canvas;
      --ms-color-surface-raised: Canvas;
      --ms-color-surface-sunken: Canvas;
      --ms-color-text: CanvasText;
      --ms-color-text-muted: GrayText;
      --ms-color-text-inverse: Canvas;
      --ms-color-border: CanvasText;
      --ms-color-border-muted: GrayText;
      --ms-color-shadow: CanvasText;
      --ms-color-focus: Highlight;
      --ms-color-primary: Highlight;
      --ms-color-primary-hover: Highlight;
      --ms-color-primary-active: Highlight;
      --ms-color-primary-contrast: HighlightText;
      --ms-color-primary-subtle: Canvas;
      --ms-color-primary-text: LinkText;
      --ms-color-secondary: ButtonFace;
      --ms-color-secondary-contrast: ButtonText;
      --ms-color-accent: Highlight;
      --ms-color-accent-contrast: HighlightText;
      --ms-color-neutral: ButtonFace;
      --ms-color-neutral-contrast: ButtonText;
      --ms-color-success: Highlight;
      --ms-color-success-contrast: HighlightText;
      --ms-color-success-subtle: Canvas;
      --ms-color-success-text: CanvasText;
      --ms-color-warning: Mark;
      --ms-color-warning-contrast: MarkText;
      --ms-color-warning-subtle: Canvas;
      --ms-color-warning-text: CanvasText;
      --ms-color-danger: Mark;
      --ms-color-danger-contrast: MarkText;
      --ms-color-danger-subtle: Canvas;
      --ms-color-danger-text: CanvasText;
      --ms-color-info: Highlight;
      --ms-color-info-contrast: HighlightText;
      --ms-color-info-subtle: Canvas;
      --ms-color-info-text: LinkText;
    }

    :is(.ms-corners-pixel, .ms-corners-pixel-lg, .ms-corners-pixel-xl, .ms-corners-pill, .ms-corners-circle),
    [data-corners]:not([data-corners='sharp']) :is(.ms-btn, .ms-icon-btn):not(.ms-corners-sharp),
    [data-corners-scope='all'][data-corners]:not([data-corners='sharp']) [class*='ms-']:not(.ms-corners-sharp) {
      clip-path: none;
      border: var(--ms-border-width) solid ButtonText;
    }

    :is(.ms-corners-pixel, .ms-corners-pixel-lg, .ms-corners-pixel-xl, .ms-corners-pill, .ms-corners-circle)::after,
    [data-corners]:not([data-corners='sharp']) :is(.ms-btn, .ms-icon-btn):not(.ms-corners-sharp)::after,
    [data-corners-scope='all'][data-corners]:not([data-corners='sharp']) [class*='ms-']:not(.ms-corners-sharp)::after {
      display: none;
    }

    :is(.ms-btn, .ms-icon-btn, .ms-input-wrap, .ms-select-wrap, .ms-textarea-wrap, .ms-badge, .ms-card, .ms-panel, .ms-frame, .ms-modal, .ms-drawer) {
      border-color: ButtonText;
      box-shadow: none;
    }

    :is(button, a, input, select, textarea, [tabindex]):focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }

    :is(.ms-progress__fill, .ms-switch__thumb, .ms-checkbox__box[data-checked='true'], .ms-radio__dot) {
      background-color: Highlight;
      border: 1px solid ButtonText;
    }

    :is(.ms-chart-svg, .ms-donut__svg, .ms-pie__svg, .ms-gauge__svg, .ms-area__svg, .ms-funnel__svg, .ms-radar__svg) :is(path, rect, circle, polygon, line) {
      stroke: CanvasText;
    }
  }`);

  return sections.join('\n\n');
}

const css = `/*
 * MasitasUI — tokens de diseño.
 * ARCHIVO GENERADO por scripts/generate-tokens.ts desde src/lib/design-tokens.ts. No editar a mano.
 *
 * Solo declara custom properties (--ms-*), fuente pixel y utilidades de esquinas pixel art.
 * Modo de color: agregá data-theme="light" | "dark" | "system" en <html> o en cualquier contenedor.
 * Fuentes: Silkscreen (display) y Quicksand (texto), SIL Open Font License 1.1 (ver fonts/OFL.txt).
 */

${fontFace(400)}

${fontFace(700)}

${quicksandFaces}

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
     Contención responsive por defecto (v1.1.1)
     Todo componente .ms-* se ajusta a su contenedor para evitar desbordes.
     Para ignorar esta regla explícitamente, agregá class="ms-no-fit" o
     data-ms-fit="off" en el componente o en un contenedor ancestro.
     ========================================================================= */
  [class*='ms-']:not(.ms-no-fit):not([data-ms-fit='off']):not([data-ms-fit='off'] *) {
    box-sizing: border-box;
    min-width: 0;
  }

  :is(
      .ms-card,
      .ms-panel,
      .ms-window,
      .ms-pcard,
      .ms-dialogue,
      .ms-frame-wrap,
      .ms-frame,
      .ms-alert,
      .ms-empty,
      .ms-tabs,
      .ms-tabs__panel,
      .ms-accordion,
      .ms-accordion__content,
      .ms-sidebar,
      .ms-stepper,
      .ms-stat,
      .ms-chart-box,
      .ms-donut,
      .ms-pie,
      .ms-gauge,
      .ms-radar,
      .ms-heatmap,
      .ms-inv,
      .ms-craft,
      .ms-quest,
      .ms-hbar,
      .ms-switch,
      .ms-chk,
      .ms-radio,
      .ms-input-wrap,
      .ms-select-wrap,
      .ms-textarea-wrap,
      .ms-upload,
      .ms-field,
      .ms-table-wrap,
      .ms-bento,
      .ms-grid,
      .ms-flex,
      .ms-stack
    ):not(.ms-no-fit):not([data-ms-fit='off']):not([data-ms-fit='off'] *) {
    max-width: 100%;
    overflow-wrap: break-word;
  }

  :is(.ms-donut__svg, .ms-pie__svg, .ms-gauge__svg, .ms-radar__svg, .ms-pavatar):not(
      .ms-no-fit
    ):not([data-ms-fit='off']):not([data-ms-fit='off'] *) {
    max-width: 100%;
    height: auto;
  }

${buildCornerCss()}
}
`;

const out = join(SRC, 'styles', 'tokens.css');
writeFileSync(out, css);
console.log(`tokens.css generado (${colorNames.length} colores semánticos + 6 formas pixel + 5 estilos de borde) → ${out}`);
