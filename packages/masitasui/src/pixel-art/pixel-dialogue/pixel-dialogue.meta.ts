import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-dialogue',
  title: 'PixelDialogue',
  category: 'pixel-art',
  description:
    'Caja de diálogo RPG con retrato pixel art, efecto de escritura progresiva (respetando prefers-reduced-motion) y opciones interactivas.',
  files: ['pixel-dialogue.tsx', 'pixel-dialogue.css'],
  api: [
    {
      name: 'PixelDialogue',
      extends: 'div',
      props: [
        { name: 'speaker', type: 'string', required: true, description: 'Nombre del hablante.' },
        { name: 'text', type: 'string', required: true, description: 'Texto del mensaje actual.' },
        { name: 'avatar', type: 'ReactNode', description: 'Retrato personalizado (por defecto PixelAvatar).' },
        { name: 'speed', type: 'number', default: '24', description: 'Milisegundos por carácter (0 = instantáneo).' },
        { name: 'choices', type: 'readonly PixelDialogueChoice[]', description: 'Opciones de respuesta.' },
        { name: 'onNext', type: '() => void', description: 'Callback al pulsar Continuar.' },
      ],
    },
  ],
  playground: {
    component: 'PixelDialogue',
    controls: {
      speaker: { type: 'text' },
      text: { type: 'text' },
      speed: { type: 'number', min: 0, max: 60, step: 4 },
    },
    defaults: {
      speaker: 'MAESTRO PIXEL',
      text: '¡Bienvenido a MasitasUI 0.3.0! Elegí tu siguiente componente para tu proyecto.',
      speed: 20,
    },
  },
  examples: [{ name: 'basic', title: 'Diálogo RPG con ramificación' }],
  a11y: [
    'Respeta prefers-reduced-motion mostrando el texto completo sin parpadeos.',
    'Expone el texto íntegro a lectores de pantalla desde el primer instante.',
  ],
  keywords: ['rpg', 'dialogue', 'npc', 'story', 'typewriter'],
});
