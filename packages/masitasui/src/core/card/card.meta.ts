import { defineItem } from '../../../meta';

export default defineItem({
  name: 'card',
  title: 'Card',
  category: 'core',
  description: 'Tarjeta de contenido compuesta sobre PixelPanel con cabecera, cuerpo y pie estructurados.',
  files: ['card.tsx', 'card.css'],
  api: [
    {
      name: 'Card',
      extends: 'div',
      props: [
        { name: 'interactive', type: 'boolean', default: 'false', description: 'Eleva la tarjeta con sombra dura al pasar el cursor.' },
        { name: 'notched', type: 'boolean', default: 'false', description: 'Esquinas escalonadas heredadas de PixelPanel.' },
      ],
    },
    {
      name: 'CardHeader',
      extends: 'div',
      props: [
        { name: 'title', type: 'ReactNode', description: 'Título de la tarjeta.' },
        { name: 'subtitle', type: 'ReactNode', description: 'Subtítulo descriptivo.' },
        { name: 'action', type: 'ReactNode', description: 'Acción o insignia a la derecha.' },
      ],
    },
  ],
  playground: {
    component: 'Card',
    childrenProp: 'children',
    controls: {
      tone: { type: 'select', options: ['surface', 'raised', 'sunken', 'primary', 'secondary', 'accent'] },
      padding: { type: 'select', options: ['sm', 'md', 'lg'] },
      shadow: { type: 'select', options: ['none', 'sm', 'md', 'lg'] },
      interactive: { type: 'boolean' },
      notched: { type: 'boolean' },
      rivets: { type: 'boolean' },
      children: { type: 'text' },
    },
    defaults: {
      tone: 'surface',
      padding: 'md',
      shadow: 'md',
      interactive: true,
      notched: false,
      rivets: true,
      children: 'Tarjeta interactiva construida sobre PixelPanel.',
    },
  },
  examples: [{ name: 'basic', title: 'Tarjeta completa con acciones' }],
  a11y: [
    "Usa estructura semántica clara y preserva el orden lógico de encabezados dentro de CardHeader.",
    "Si la tarjeta completa contiene acciones, preferí botones o enlaces explícitos en CardFooter.",
  ],
  keywords: ['panel', 'box', 'container'],
});
