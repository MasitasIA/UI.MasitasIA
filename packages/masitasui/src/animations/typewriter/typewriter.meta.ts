import { defineItem } from '../../../meta';

export default defineItem({
  name: 'typewriter',
  title: 'Typewriter',
  category: 'animations',
  description: 'Escritura progresiva estilo diálogo RPG con cursor de bloque parpadeante, clic para completar e instantáneo en reduced-motion.',
  files: ['typewriter.tsx', 'typewriter.css'],
  api: [
    {
      name: 'Typewriter',
      extends: 'span',
      props: [
        { name: 'text', type: 'string', required: true, description: 'Texto completo a revelar.' },
        { name: 'speed', type: 'number', default: '38', description: 'Milisegundos por carácter.' },
        { name: 'cursor', type: 'boolean', default: 'true', description: 'Muestra cursor de bloque.' },
      ],
    },
  ],
  playground: {
    component: 'Typewriter',
    controls: {
      text: { type: 'text' },
      speed: { type: 'number', min: 15, max: 120, step: 5 },
      cursor: { type: 'boolean' },
    },
    defaults: {
      text: '¡Bienvenido a MasitasUI! Elegí tus componentes y empezá a crear.',
      speed: 35,
      cursor: true,
    },
  },
  examples: [{ name: 'basic', title: 'Caja de diálogo estilo consola' }],
  a11y: ['Expone el texto completo en aria-label desde el primer render para que lectores de pantalla no lean sílabas sueltas.'],
  keywords: ['dialog', 'typing', 'rpg', 'text'],
});
