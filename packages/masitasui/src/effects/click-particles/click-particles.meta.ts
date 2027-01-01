import { defineItem } from '../../../meta';

export default defineItem({
  name: 'click-particles',
  title: 'ClickParticles',
  category: 'effects',
  description: 'Explosión radial de partículas cuadradas al hacer clic sobre cualquier botón o elemento interactivo.',
  files: ['click-particles.tsx', 'click-particles.css'],
  api: [
    {
      name: 'ClickParticles',
      extends: 'div',
      props: [
        { name: 'count', type: 'number', default: '8', description: 'Cantidad de partículas por clic.' },
      ],
    },
  ],
  playground: {
    component: 'ClickParticles',
    controls: {
      count: { type: 'number', min: 4, max: 20, step: 2 },
    },
    defaults: {
      count: 10,
    },
  },
  examples: [{ name: 'basic', title: 'Botón con recompensa visual al pulsar' }],
  a11y: [
    "Se desactiva automáticamente cuando el usuario prefiere movimiento reducido (prefers-reduced-motion).",
    "Las partículas son puramente decorativas (aria-hidden=\"true\") y no interfieren con clics ni foco.",
  ],
  keywords: ['confetti', 'burst', 'click', 'juice'],
});
