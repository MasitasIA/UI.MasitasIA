import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-glitch-transition',
  title: 'PixelGlitchTransition',
  category: 'transitions',
  description:
    'Transición de cambio de escena con cortes de scanlines horizontales, jitter escalonado y desplazamiento cromático RGB pixelado.',
  files: ['pixel-glitch-transition.tsx', 'pixel-glitch-transition.css'],
  api: [
    {
      name: 'PixelGlitchTransition',
      extends: 'div',
      props: [
        {
          name: 'mode',
          type: "'trigger' | 'scroll' | 'divider'",
          default: "'trigger'",
          description:
            'Modo de activación: por estado (trigger), sticky entre escenas (scroll) o separador formal en bandas horizontales (divider).',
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
          description: 'Multiplicador de velocidad y desplazamiento de las bandas al hacer scroll (0.5 a 3.5).',
        },
        {
          name: 'pixelSize',
          type: 'number',
          default: '12',
          description: 'Alto base de cada banda horizontal en modo divider.',
        },
        {
          name: 'borderWidth',
          type: 'number',
          default: '2',
          description: 'Grosor en píxeles del borde entre bandas.',
        },
        {
          name: 'borderColor',
          type: 'string',
          description: 'Color del borde entre bandas (hex, rgb o var(--ms-*)).',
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
          description: 'Escena B revelada tras el pulso glitch.',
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
          description: 'Estado controlado (false = front, true = back).',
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
          name: 'slices',
          type: 'number',
          default: '12',
          description: 'Cantidad de bandas horizontales de corte (4 a 28).',
        },
        {
          name: 'intensity',
          type: "'low' | 'medium' | 'high'",
          default: "'medium'",
          description: 'Intensidad del desplazamiento lateral y densidad de cortes.',
        },
        {
          name: 'chromatic',
          type: 'boolean',
          default: 'true',
          description: 'Activa franjas cromáticas cian/magenta durante la transición.',
        },
        {
          name: 'duration',
          type: 'number',
          default: '460',
          description: 'Duración total en milisegundos.',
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
    { name: 'basic', title: 'Cambio de señal con pulso glitch' },
    { name: 'advanced', title: 'Controles de intensidad, cortes y RGB' },
  ],
  a11y: [
    'El canvas de interferencia tiene aria-hidden="true" y no interfiere con la interacción.',
    'Desactiva tanto el canvas como la animación CSS cuando prefers-reduced-motion: reduce está activo.',
  ],
  keywords: ['transition', 'glitch', 'scanlines', 'rgb', 'chromatic', 'cyberpunk', 'retro'],
});
