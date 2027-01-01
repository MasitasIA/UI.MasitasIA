import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-window',
  title: 'PixelWindow',
  category: 'layouts',
  description: 'Ventana estilo sistema operativo retro construida sobre PixelPanel, con barra de título, LEDs y plegado funcional.',
  files: ['pixel-window.tsx', 'pixel-window.css'],
  api: [
    {
      name: 'PixelWindow',
      extends: 'div',
      props: [
        { name: 'title', type: 'ReactNode', required: true, description: 'Título en la barra superior.' },
        { name: 'icon', type: 'ReactNode', description: 'Icono junto al título.' },
        { name: 'collapsible', type: 'boolean', default: 'false', description: 'Habilita el botón minimizar/expandir funcional.' },
        { name: 'onClose', type: '() => void', description: 'Muestra botón cerrar y ejecuta este callback.' },
      ],
    },
  ],
  playground: {
    component: 'PixelWindow',
    childrenProp: 'children',
    controls: {
      title: { type: 'text' },
      collapsible: { type: 'boolean' },
      padding: { type: 'select', options: ['none', 'sm', 'md', 'lg'] },
      shadow: { type: 'select', options: ['none', 'sm', 'md', 'lg'] },
      children: { type: 'text' },
    },
    defaults: {
      title: 'terminal.exe — masitasui',
      collapsible: true,
      padding: 'md',
      shadow: 'md',
      children: '$ npx masitasui add pixel-window',
    },
  },
  examples: [{ name: 'basic', title: 'Ventana interactiva minimizable' }],
  a11y: [
    "Renderiza barra de título semántica; si los botones de ventana son interactivos, exponen etiquetas accesibles claras.",
    "Preserva desplazamiento y lectura completa del contenido al hacer zoom del 200%.",
  ],
  keywords: ['window', 'os', 'terminal', 'frame'],
});
