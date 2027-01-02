import { defineItem } from '../../../meta';

export default defineItem({
  name: 'rating-stars',
  title: 'RatingStars',
  category: 'ecommerce',
  description:
    'Calificación con estrellas pixel art en modo lectura (con contador de reseñas) o modo interactivo navegable por teclado.',
  files: ['rating-stars.tsx', 'rating-stars.css'],
  api: [
    {
      name: 'RatingStars',
      extends: 'div',
      props: [
        { name: 'value', type: 'number', description: 'Valoración controlada (0 a max).' },
        { name: 'defaultValue', type: 'number', default: '0', description: 'Valoración inicial no controlada.' },
        { name: 'onValueChange', type: '(value: number) => void', description: 'Callback al elegir una estrella en modo interactivo.' },
        { name: 'max', type: 'number', default: '5', description: 'Cantidad máxima de estrellas.' },
        { name: 'readOnly', type: 'boolean', default: 'true', description: 'Bloquea la edición cuando solo se muestra el promedio.' },
        { name: 'count', type: 'number', description: 'Número de reseñas mostradas entre paréntesis.' },
        { name: 'showValue', type: 'boolean', default: 'false', description: 'Muestra el puntaje numérico.' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Tamaño de las estrellas.' },
      ],
    },
  ],
  playground: {
    component: 'RatingStars',
    controls: {
      defaultValue: { type: 'number', min: 1, max: 5, step: 1 },
      count: { type: 'number', min: 0, max: 500, step: 10 },
      size: { type: 'select', options: ['sm', 'md', 'lg'] },
      readOnly: { type: 'boolean' },
      showValue: { type: 'boolean' },
    },
    defaults: {
      defaultValue: 4,
      count: 128,
      size: 'md',
      readOnly: false,
      showValue: true,
    },
  },
  examples: [{ name: 'basic', title: 'Valoración en lectura e interactiva' }],
  a11y: [
    'Expone role="img" en modo lectura y role="slider" navegable con flechas/Home/End en modo interactivo.',
  ],
  keywords: ['rating', 'stars', 'reviews', 'estrellas', 'ecommerce'],
});
