import { defineItem } from '../../../meta';

export default defineItem({
  name: 'crt-scanlines',
  title: 'CRTScanlines',
  category: 'effects',
  description: 'Superposición sutil de líneas de barrido de monitor CRT y viñeta sin bloquear eventos de puntero.',
  files: ['crt-scanlines.tsx', 'crt-scanlines.css'],
  api: [
    {
      name: 'CRTScanlines',
      extends: 'div',
      props: [
        { name: 'intensity', type: "'subtle' | 'medium' | 'strong'", default: "'subtle'", description: 'Opacidad de las líneas.' },
        { name: 'vignette', type: 'boolean', default: 'true', description: 'Sombra interior suave en bordes.' },
      ],
    },
  ],
  playground: {
    component: 'CRTScanlines',
    childrenProp: 'children',
    controls: {
      intensity: { type: 'select', options: ['subtle', 'medium', 'strong'] },
      vignette: { type: 'boolean' },
      children: { type: 'text' },
    },
    defaults: {
      intensity: 'medium',
      vignette: true,
      children: 'SEÑAL CANAL 03 — ACTIVA',
    },
  },
  examples: [{ name: 'basic', title: 'Monitor retro con líneas sutiles' }],
  a11y: [
    "Aplica pointer-events: none y aria-hidden=\"true\" para no bloquear interacciones del contenido subyacente.",
    "Detiene el barrido vertical de líneas automáticamente bajo prefers-reduced-motion.",
  ],
  keywords: ['crt', 'retro', 'monitor', 'overlay'],
});
