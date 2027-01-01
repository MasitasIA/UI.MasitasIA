import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-frame',
  title: 'PixelFrame',
  category: 'pixel-art',
  description:
    'Contenedor utilitario Pixel Art que aplica cualquiera de las 6 geometrías escalonadas (incluyendo píldoras y círculos pixel art Bresenham), 5 estilos de borde y sombra dura exterior sin recortar el sombreado.',
  files: ['pixel-frame.tsx', 'pixel-frame.css'],
  api: [
    {
      name: 'PixelFrame',
      extends: 'div',
      props: [
        { name: 'corners', type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'", default: "'pixel'", description: 'Geometría de las esquinas pixel art.' },
        { name: 'borderStyle', type: "'solid' | 'bevel' | 'double' | 'dashed' | 'none'", default: "'solid'", description: 'Estilo del marco pixelado.' },
        { name: 'shadow', type: 'boolean', default: 'true', description: 'Sombra dura exterior mediante drop-shadow que respeta círculos y recortes.' },
        { name: 'padding', type: "'none' | 'sm' | 'md' | 'lg'", default: "'md'", description: 'Espaciado interno.' },
        { name: 'tone', type: "'surface' | 'subtle' | 'primary' | 'secondary' | 'accent'", default: "'surface'", description: 'Superficie de fondo del marco.' },
        { name: 'borderColor', type: 'string', description: 'Color CSS opcional para el contorno.' },
        { name: 'size', type: 'number | string', description: 'Dimensión cuadrada opcional (ideal para círculos pixel art).' },
      ],
    },
  ],
  playground: {
    component: 'PixelFrame',
    childrenProp: 'children',
    controls: {
      corners: { type: 'select', options: ['sharp', 'pixel', 'pixel-lg', 'pixel-xl', 'pill', 'circle'] },
      borderStyle: { type: 'select', options: ['solid', 'bevel', 'double', 'dashed', 'none'] },
      tone: { type: 'select', options: ['surface', 'subtle', 'primary', 'secondary', 'accent'] },
      shadow: { type: 'boolean' },
      children: { type: 'text' },
    },
    defaults: {
      corners: 'pixel-xl',
      borderStyle: 'bevel',
      tone: 'surface',
      shadow: true,
      children: 'Marco Pixel Art escalonado',
    },
  },
  examples: [
    { name: 'basic', title: 'Formas pixel art (de recto a círculo)' },
    { name: 'advanced', title: 'Estilos de borde: solid, bevel, double, dashed y none' },
  ],
  a11y: [
    'Mantiene el contraste WCAG 2.2 AA en todos los tonos y conserva el orden natural del DOM.',
    'La sombra exterior usa filter: drop-shadow sobre el contenedor padre para no ocultar indicadores focus-visible internos.',
  ],
  keywords: ['frame', 'border', 'corners', 'circle', 'pill', 'bevel', 'pixel-art', 'rounded'],
});
