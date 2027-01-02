import {
  palette,
  scales,
  semanticColors,
  type ColorPair,
} from './packages/masitasui/src/lib/design-tokens';

export interface ThemePresetConfig {
  id: string;
  label: string;
  primary: ColorPair;
  secondary: ColorPair;
  accent: ColorPair;
  px: number;
}

const DOMAIN = 'ui.masitasia.com.ar';
const GITHUB_OWNER = 'masitasia';
const GITHUB_REPO = 'UI.MasitasIA';
const HOMEPAGE_URL = `https://${DOMAIN}`;

/**
 * Configuración centralizada de MasitasUI.
 *
 * Editá este único archivo para cambiar nombre, paquete npm, dominio, URLs del registry,
 * rutas por defecto del CLI, escala pixel base, presets de tema o textos globales.
 * Al ejecutar `npm run generate` o `npm run build`, los cambios se sincronizan
 * automáticamente con `packages/masitasui/package.json`, el CLI y la web de docs.
 */
export const masitasConfig = {
  /** Identidad del proyecto y del paquete npm */
  name: 'MasitasUI',
  brand: 'MASITAS.UI',
  author: 'MasitasIA',
  packageName: '@masitasia/ui',
  cliCommand: 'npx @masitasia/ui',
  description:
    'Componentes React con identidad pixel art. Instalalos de a uno con el CLI o usalos como paquete npm.',
  license: 'MIT',
  fontAttribution: 'Tipografías Silkscreen y Quicksand (SIL OFL 1.1)',

  /** Dominio, repositorio y URLs públicas */
  domain: DOMAIN,
  github: {
    owner: GITHUB_OWNER,
    repo: GITHUB_REPO,
  },
  urls: {
    homepage: `${HOMEPAGE_URL}/`,
    registry: `${HOMEPAGE_URL}/r`,
    portfolio: 'https://masitasia.com.ar/',
    githubWeb: `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}`,
    repository: `git+https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}.git`,
  },

  /** Valores por defecto del CLI (`npx @masitasia/ui init` / `add`) */
  cli: {
    configFile: 'masitas.json',
    channel: 'v1',
    defaultLanguage: 'tsx' as 'tsx' | 'jsx',
    autoImportCss: true,
    defaultPaths: {
      components: 'components/masitas',
      lib: 'lib/masitas',
      styles: 'styles/masitas',
    },
  },

  /** Ajustes visuales globales y de la web de documentación */
  ui: {
    logo: 'Logo.png',
    themeStorageKey: 'masitas-theme',
    defaultTheme: 'system' as 'light' | 'dark' | 'system',
    cornersStorageKey: 'masitas-corners',
    defaultCorners: 'pixel' as 'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle',
    defaultPixelSize: scales.px,
    pixelScaleOptions: [
      { value: '2px', label: 'px: 2px' },
      { value: '3px', label: 'px: 3px' },
      { value: '4px', label: 'px: 4px' },
    ],
    docsTitle: 'MasitasUI — Componentes React con identidad Pixel Art',
    docsFooterTagline:
      'Biblioteca React open source creada por MasitasIA con estética pixel art, distribución CLI + Registry y paquete npm.',
  },

  /** Presets mostrados en el Laboratorio de Temas (`/temas`) */
  themePresets: [
    {
      id: 'masitas',
      label: 'Masitas Clásico (Frutilla + Dulce)',
      primary: ['#c92a4b', '#ff5c7a'],
      secondary: ['#e39539', '#f2b35e'],
      accent: ['#2dbe8c', '#55d6a6'],
      px: 2,
    },
    {
      id: 'arcade',
      label: 'Arcade Neón (Uva + Limón)',
      primary: ['#6f3bbf', '#b98cff'],
      secondary: ['#d4a50c', '#ffd93f'],
      accent: ['#2e4cb5', '#84a5ff'],
      px: 3,
    },
    {
      id: 'menta',
      label: 'Menta SaaS (Sobrio)',
      primary: ['#157c5b', '#55d6a6'],
      secondary: ['#2e4cb5', '#84a5ff'],
      accent: ['#c8782a', '#f2b35e'],
      px: 2,
    },
  ] satisfies ThemePresetConfig[],

  /** Referencia directa a los tokens de diseño (paleta, colores semánticos y escalas) */
  tokens: {
    palette,
    semanticColors,
    scales,
  },
} as const;

export type MasitasAppConfig = typeof masitasConfig;

export default masitasConfig;
