import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-wipe',
  title: 'PixelWipe',
  category: 'transitions',
  description:
    'Transición de barrido escalonado Pixel Art en 6 direcciones (izquierda, derecha, arriba, abajo, diagonal escalonada e iris circular Bresenham) para alternar entre escenas.',
  files: ['pixel-wipe.tsx', 'pixel-wipe.css'],
  api: [
    {
      name: 'PixelWipe',
      extends: 'div',
      props: [
        {
          name: 'mode',
          type: "'trigger' | 'scroll' | 'divider'",
          default: "'trigger'",
          description:
            'Modo de activación: por estado (trigger), sticky entre escenas (scroll) o separador escalonado formal (divider).',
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
          description: 'Multiplicador de velocidad y avance del corte escalonado al hacer scroll (0.5 a 3.5).',
        },
        {
          name: 'borderWidth',
          type: 'number',
          default: '2',
          description: 'Grosor en píxeles del borde en la arista expuesta.',
        },
        {
          name: 'borderColor',
          type: 'string',
          description: 'Color del borde en modo divider (hex, rgb o var(--ms-*)).',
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
          description: 'Escena B revelada tras el barrido.',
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
          name: 'direction',
          type: "'left' | 'right' | 'up' | 'down' | 'diagonal' | 'iris'",
          default: "'diagonal'",
          description: 'Patrón de barrido escalonado o iris circular pixelado.',
        },
        {
          name: 'pixelSize',
          type: 'number',
          default: '10',
          description: 'Tamaño en píxeles de cada bloque del barrido.',
        },
        {
          name: 'duration',
          type: 'number',
          default: '640',
          description: 'Duración total de la transición en milisegundos.',
        },
        {
          name: 'color',
          type: 'string',
          description: 'Color de la cortina pixelada (por defecto --ms-color-border).',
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
    { name: 'basic', title: 'Barrido diagonal e iris circular' },
    { name: 'advanced', title: 'Selector de 6 direcciones y tamaño de bloque' },
  ],
  a11y: [
    'El canvas del barrido es puramente visual (aria-hidden="true") y no intercepta eventos.',
    'Respeta prefers-reduced-motion aplicando el cambio de escena de forma instantánea.',
  ],
  keywords: ['transition', 'wipe', 'iris', 'curtain', 'scene', 'diagonal', 'pixel-art'],
});
