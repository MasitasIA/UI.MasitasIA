import { defineItem } from '../../../meta';

export default defineItem({
  name: 'accordion',
  title: 'Accordion',
  category: 'core',
  description: ' Secciones desplegables construidas sobre elementos <details>/<summary> nativos con búsqueda en página y modo exclusivo opcional.',
  files: ['accordion.tsx', 'accordion.css'],
  api: [
    {
      name: 'Accordion',
      extends: 'div',
      props: [
        { name: 'exclusive', type: 'boolean', default: 'false', description: 'Permite un único ítem desplegado a la vez.' },
      ],
    },
    {
      name: 'AccordionItem',
      extends: 'details',
      props: [
        { name: 'title', type: 'ReactNode', required: true, description: 'Etiqueta clicable del encabezado.' },
        { name: 'open', type: 'boolean', description: 'Estado desplegado inicial o controlado.' },
      ],
    },
  ],
  playground: {
    component: 'Accordion',
    controls: {
      exclusive: { type: 'boolean' },
    },
    defaults: {
      exclusive: false,
    },
  },
  examples: [{ name: 'basic', title: 'Preguntas frecuentes desplegables' }],
  a11y: [
    'Usa <details>/<summary> nativos sin encabezados dentro de <summary> para preservar navegación en lectores de pantalla.',
    'Coloca el indicador visual inmediatamente antes del texto para facilitar el escaneo vertical.',
  ],
  keywords: ['disclosure', 'collapse', 'faq', 'details'],
});
