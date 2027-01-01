import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-card',
  title: 'PixelCard',
  category: 'pixel-art',
  description: 'Tarjeta coleccionable con marco escalonado, franja de rareza y foco de luz interactivo que sigue el cursor.',
  files: ['pixel-card.tsx', 'pixel-card.css'],
  api: [
    {
      name: 'PixelCard',
      extends: 'article',
      props: [
        { name: 'title', type: 'ReactNode', required: true, description: 'Nombre principal.' },
        { name: 'subtitle', type: 'ReactNode', description: 'Subtítulo breve.' },
        { name: 'rarity', type: "'common' | 'rare' | 'epic' | 'legendary'", default: "'rare'", description: 'Define el color de acento superior e insignia.' },
        { name: 'spotlight', type: 'boolean', default: 'true', description: 'Activa el resplandor interactivo bajo el cursor.' },
        { name: 'artwork', type: 'ReactNode', description: 'Área central para sprite o icono.' },
      ],
    },
  ],
  playground: {
    component: 'PixelCard',
    controls: {
      title: { type: 'text' },
      subtitle: { type: 'text' },
      rarity: { type: 'select', options: ['common', 'rare', 'epic', 'legendary'] },
      spotlight: { type: 'boolean' },
    },
    defaults: {
      title: 'Alfajor Cósmico',
      subtitle: '+25 energía · Cero dependencias',
      rarity: 'legendary',
      spotlight: true,
    },
  },
  examples: [{ name: 'basic', title: 'Tarjetas coleccionables por rareza' }],
  a11y: [
    "Construida sobre <article> semántico con jerarquía clara para título, subtítulo e insignia de rareza.",
    "El efecto spotlight sigue al puntero de forma decorativa y se atenúa con prefers-reduced-motion.",
  ],
  keywords: ['collectible', 'spotlight', 'showcase', 'rpg'],
});
