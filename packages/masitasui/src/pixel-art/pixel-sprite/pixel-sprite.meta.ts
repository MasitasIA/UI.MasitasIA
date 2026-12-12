import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-sprite',
  title: 'PixelSprite',
  category: 'pixel-art',
  description: 'Renderizador multicapa y multifotograma de sprites definidos como matrices de texto, con pausa automática fuera del viewport.',
  files: ['pixel-sprite.tsx'],
  api: [
    {
      name: 'PixelSprite',
      extends: 'svg',
      props: [
        { name: 'frames', type: 'readonly PixelMatrix[]', required: true, description: 'Fotogramas de animación.' },
        { name: 'colors', type: 'Readonly<Record<string, string>>', required: true, description: 'Paleta carácter → color CSS.' },
        { name: 'pixelSize', type: 'number', default: '4', description: 'Tamaño en px de cada celda.' },
        { name: 'fps', type: 'number', default: '4', description: 'Cuadros por segundo.' },
      ],
    },
  ],
  playground: {
    component: 'PixelSprite',
    controls: {
      pixelSize: { type: 'number', min: 2, max: 12, step: 1 },
      fps: { type: 'number', min: 1, max: 12, step: 1 },
      playing: { type: 'boolean' },
    },
    defaults: {
      pixelSize: 6,
      fps: 3,
      playing: true,
    },
  },
  examples: [{ name: 'basic', title: 'Masita animada de dos fotogramas' }],
  a11y: ['Pausa el intervalo cuando sale del viewport o cuando prefers-reduced-motion está activo.'],
  keywords: ['sprite', 'frames', '8bit', 'character'],
});
