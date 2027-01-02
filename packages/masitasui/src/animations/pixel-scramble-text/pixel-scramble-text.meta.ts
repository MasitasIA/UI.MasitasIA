import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-scramble-text',
  title: 'PixelScrambleText',
  category: 'animations',
  description:
    'Animación de decodificación de caracteres paso a paso estilo terminal retro, activable al montar, al entrar en viewport o en hover.',
  files: ['pixel-scramble-text.tsx', 'pixel-scramble-text.css'],
  api: [
    {
      name: 'PixelScrambleText',
      extends: 'span',
      props: [
        { name: 'text', type: 'string', required: true, description: 'Texto final a revelar.' },
        { name: 'charset', type: 'string', default: "'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@%*+'", description: 'Caracteres aleatorios durante la decodificación.' },
        { name: 'speed', type: 'number', default: '36', description: 'Intervalo entre pasos en ms.' },
        { name: 'trigger', type: "'mount' | 'inView' | 'hover'", default: "'inView'", description: 'Momento en el que se ejecuta la animación.' },
        { name: 'onComplete', type: '() => void', description: 'Callback al finalizar el revelado.' },
      ],
    },
  ],
  playground: {
    component: 'PixelScrambleText',
    controls: {
      text: { type: 'text' },
      trigger: { type: 'select', options: ['mount', 'inView', 'hover'] },
      speed: { type: 'number', min: 16, max: 120, step: 4 },
    },
    defaults: {
      text: 'MASITAS UI READY',
      trigger: 'mount',
      speed: 36,
    },
  },
  examples: [{ name: 'basic', title: 'Decodificación al montar y en hover' }],
  a11y: [
    'Expone aria-label con el texto completo estable mientras el texto animado usa aria-hidden="true" para evitar anuncios ruidosos en lectores de pantalla.',
    'Muestra el texto final de inmediato cuando prefers-reduced-motion: reduce está activo.',
  ],
  keywords: ['scramble', 'decode', 'text', 'retro', 'animation', 'matrix'],
});
