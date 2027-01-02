/**
 * Tipos de metadatos de los items del registry.
 * Los archivos `*.meta.ts` describen cada componente: el registry, el paquete npm
 * y la documentación se generan a partir de ellos. No se publican.
 */

export const CATEGORIES = [
  'core',
  'layouts',
  'pixel-art',
  'backgrounds',
  'animations',
  'transitions',
  'effects',
  'cursor-effects',
  'media',
  'ecommerce',
  'data-viz',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  core: 'Core UI',
  layouts: 'Layouts',
  'pixel-art': 'Pixel Art',
  backgrounds: 'Backgrounds',
  animations: 'Animations',
  transitions: 'Transitions',
  effects: 'Effects',
  'cursor-effects': 'Cursor Effects',
  media: 'Media & Content',
  ecommerce: 'E-Commerce',
  'data-viz': 'Data Visualization',
};

export interface PropDoc {
  name: string;
  type: string;
  default?: string;
  required?: boolean;
  description: string;
}

export interface ComponentApi {
  /** Nombre del componente exportado (p. ej. `TabList`). */
  name: string;
  description?: string;
  props: PropDoc[];
  /** Elemento HTML que recibe el resto de props (`...rest`). */
  extends?: string;
}

export interface CssVarDoc {
  name: string;
  description: string;
  default?: string;
}

export type Control =
  | { type: 'select'; options: readonly string[] }
  | { type: 'boolean' }
  | { type: 'text' }
  | { type: 'number'; min?: number; max?: number; step?: number }
  | { type: 'color' };

export interface Playground {
  /** Nombre del componente exportado a renderizar. */
  component: string;
  controls: Record<string, Control>;
  defaults: Record<string, string | number | boolean>;
  /** Prop que se usa como `children` de texto, si corresponde. */
  childrenProp?: string;
}

export interface ExampleDoc {
  /** Archivo `examples/<name>.tsx`. */
  name: string;
  title: string;
  description?: string;
}

export interface ItemMeta {
  /** Nombre único en kebab-case: lo que se escribe en `npx masitasui add <name>`. */
  name: string;
  title: string;
  category: Category;
  description: string;
  /** Archivos del item relativos a su carpeta (tsx/ts/css). */
  files: string[];
  api: ComponentApi[];
  cssVars?: CssVarDoc[];
  playground?: Playground;
  examples?: ExampleDoc[];
  /** Notas de accesibilidad visibles en la documentación. */
  a11y?: string[];
  keywords?: string[];
  status?: 'stable' | 'beta';
}

export function defineItem(meta: ItemMeta): ItemMeta {
  return meta;
}
