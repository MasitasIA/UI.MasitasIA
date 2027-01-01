import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-dissolve',
  title: 'PixelDissolve',
  category: 'transitions',
  description:
    'Transición retro por tramado ordenado de Bayer (4×4 u 8×8) en Canvas 2D: funde en pasos discretos entre dos escenas o revela/oculta contenido con estética 16-bit.',
  files: ['pixel-dissolve.tsx', 'pixel-dissolve.css'],
  api: [
    {
      name: 'PixelDissolve',
      extends: 'div',
      props: [
        {
          name: 'mode',
          type: "'trigger' | 'scroll' | 'divider'",
          default: "'trigger'",
          description:
            'Modo de activación: por estado (trigger), sticky entre escenas (scroll) o separador formal entre secciones (divider).',
        },
        {
          name: 'height',
          type: 'number',
          default: '84',
          description: 'Altura en píxeles de la banda separadora en modo divider.',
        },
        {
          name: 'scrollSpeed',
          type: 'number',
          default: '1.5',
          description: 'Multiplicador de velocidad y movimiento del tramado Bayer al hacer scroll (0.5 a 3.5).',
        },
        {
          name: 'borderWidth',
          type: 'number',
          default: '1',
          description: 'Grosor en píxeles del borde en las aristas expuestas de los cubitos.',
        },
        {
          name: 'borderColor',
          type: 'string',
          description: 'Color del borde de los cubitos (hex, rgb o var(--ms-*)).',
        },
        {
          name: 'fromColor',
          type: 'string',
          description: 'Color superior en divider (auto-detectado de la sección anterior si se omite).',
        },
        {
          name: 'toColor',
          type: 'string',
          description: 'Color inferior en divider (auto-detectado de la sección siguiente si se omite).',
        },
        {
          name: 'front',
          type: 'ReactNode',
          description: 'Escena A (si se omite, se usa children).',
        },
        {
          name: 'back',
          type: 'ReactNode',
          description: 'Escena B mostrada tras completar el fundido Bayer.',
        },
        {
          name: 'progress',
          type: 'number',
          description: 'Progreso controlado (0 a 1) en modo scroll.',
        },
        {
          name: 'scrollHeight',
          type: 'number | string',
          default: "'200vh'",
          description: 'Altura total del recorrido de scroll en modo scroll.',
        },
        {
          name: 'stageHeight',
          type: 'number | string',
          default: "'100vh'",
          description: 'Altura visible del escenario sticky en modo scroll.',
        },
        {
          name: 'active',
          type: 'boolean',
          description: 'Controla qué escena está activa (false = front, true = back).',
        },
        {
          name: 'defaultActive',
          type: 'boolean',
          default: 'false',
          description: 'Estado inicial no controlado.',
        },
        {
          name: 'onActiveChange',
          type: '(next: boolean) => void',
          description: 'Callback al cambiar el estado active.',
        },
        {
          name: 'matrix',
          type: "'4x4' | '8x8'",
          default: "'4x4'",
          description: 'Matriz de tramado Bayer (16 o 64 umbrales ordenados).',
        },
        {
          name: 'pixelSize',
          type: 'number',
          default: '6',
          description: 'Tamaño en píxeles de cada celda de dithering.',
        },
        {
          name: 'steps',
          type: 'number',
          default: '10',
          description: 'Cantidad de pasos discretos del fundido.',
        },
        {
          name: 'duration',
          type: 'number',
          default: '620',
          description: 'Duración total de la transición en milisegundos.',
        },
        {
          name: 'color',
          type: 'string',
          description: 'Color del velo Bayer (por defecto toma --ms-color-border).',
        },
        {
          name: 'onTransitionStart',
          type: '(toActive: boolean) => void',
          description: 'Callback al iniciar la transición.',
        },
        {
          name: 'onTransitionEnd',
          type: '(toActive: boolean) => void',
          description: 'Callback al finalizar la transición.',
        },
        {
          name: 'corners',
          type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'",
          description: 'Geometría pixel art de las esquinas.',
        },
        {
          name: 'borderStyle',
          type: "'solid' | 'bevel' | 'double' | 'dashed' | 'none'",
          description: 'Acabado visual del borde (sólido, bisel 3D, doble RPG, discontinuo o sin borde).',
        },
      ],
    },
  ],
  examples: [
    { name: 'basic', title: 'Tramado Bayer 4×4 entre escenas' },
    { name: 'advanced', title: 'Controles de matriz 4×4 / 8×8 y pasos' },
  ],
  a11y: [
    'El canvas de tramado tiene aria-hidden="true" y pointer-events: none.',
    'Respeta prefers-reduced-motion intercambiando la escena sin parpadeo.',
  ],
  keywords: ['transition', 'dissolve', 'bayer', 'dither', 'dithering', 'fade', 'retro'],
});
