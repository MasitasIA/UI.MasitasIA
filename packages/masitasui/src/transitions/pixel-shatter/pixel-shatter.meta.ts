import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-shatter',
  title: 'PixelShatter',
  category: 'transitions',
  description:
    'Transición de desintegración física Pixel Art: la escena superior se agrieta en zigzag escalonado y se rompe en bloques cuadrangulares de 2×2, 4×4 y 8×8 con gravedad, dispersión o explosión.',
  files: ['pixel-shatter.tsx', 'pixel-shatter.css'],
  api: [
    {
      name: 'PixelShatter',
      extends: 'div',
      props: [
        {
          name: 'mode',
          type: "'trigger' | 'scroll' | 'divider'",
          default: "'trigger'",
          description:
            'Modo de activación: por clic/estado (trigger), sticky entre escenas (scroll) o separador full-width entre secciones (divider).',
        },
        {
          name: 'height',
          type: 'number',
          default: '76',
          description: 'Altura en píxeles de la banda separadora en modo divider.',
        },
        {
          name: 'scrollSpeed',
          type: 'number',
          default: '1.5',
          description: 'Multiplicador de velocidad y movimiento de los cubitos al hacer scroll (0.5 a 3.5).',
        },
        {
          name: 'pixelSize',
          type: 'number',
          default: '12',
          description: 'Tamaño exacto en píxeles de cada cubito de la grilla (p. ej. 8, 12, 16, 24).',
        },
        {
          name: 'borderWidth',
          type: 'number',
          default: '2',
          description: 'Grosor en píxeles del borde alrededor de los cubitos y la frontera entre secciones.',
        },
        {
          name: 'borderColor',
          type: 'string',
          description: 'Color del borde de los cubitos (acepta hex, rgb o var(--ms-*)).',
        },
        {
          name: 'front',
          type: 'ReactNode',
          description: 'Escena superior que se agrieta y desintegra (si se omite, usa children).',
        },
        {
          name: 'back',
          type: 'ReactNode',
          description: 'Escena inferior revelada al bajar o al completarse la ruptura (modo dual escena A → B).',
        },
        {
          name: 'progress',
          type: 'number',
          description: 'Progreso controlado (0 a 1) para el modo scroll.',
        },
        {
          name: 'scrollHeight',
          type: 'number | string',
          default: "'220vh'",
          description: 'Altura total del recorrido de scroll en modo scroll.',
        },
        {
          name: 'stageHeight',
          type: 'number | string',
          default: "'100vh'",
          description: 'Altura visible del escenario sticky en modo scroll.',
        },
        {
          name: 'fromColor',
          type: 'string',
          description: 'Color base de los bloques fracturados de la sección superior en modo scroll.',
        },
        {
          name: 'toColor',
          type: 'string',
          description: 'Color base de las partículas de la sección inferior en modo scroll.',
        },
        {
          name: 'accentColors',
          type: 'readonly string[]',
          description: 'Colores de acento para los escombros intermedios en modo scroll.',
        },
        {
          name: 'active',
          type: 'boolean',
          description: 'Estado controlado: true desintegra la capa superior; false la restaura.',
        },
        {
          name: 'defaultActive',
          type: 'boolean',
          default: 'false',
          description: 'Estado inicial cuando no se controla desde afuera.',
        },
        {
          name: 'onActiveChange',
          type: '(next: boolean) => void',
          description: 'Callback al cambiar el estado active.',
        },
        {
          name: 'blockSize',
          type: "'mixed' | 2 | 4 | 8",
          default: "'mixed'",
          description: 'Tamaño de fragmentos cuadrangulares (2×2, 4×4, 8×8 o mezcla progresiva).',
        },
        {
          name: 'physics',
          type: "'gravity' | 'scatter' | 'explode'",
          default: "'gravity'",
          description: 'Simulación física: caída por gravedad, dispersión radial o explosión combinada.',
        },
        {
          name: 'gravity',
          type: 'number',
          default: '920',
          description: 'Aceleración vertical en px/s² para los modos gravity y explode.',
        },
        {
          name: 'spread',
          type: 'number',
          default: '1',
          description: 'Multiplicador de dispersión inicial de los bloques.',
        },
        {
          name: 'cracks',
          type: 'boolean',
          default: 'true',
          description: 'Dibuja grietas pixeladas desde el punto de impacto antes de fragmentar.',
        },
        {
          name: 'duration',
          type: 'number',
          default: '950',
          description: 'Duración total de la transición en milisegundos.',
        },
        {
          name: 'colors',
          type: 'readonly string[]',
          description: 'Paleta personalizada para los fragmentos (por defecto usa tokens --ms-*).',
        },
        {
          name: 'triggerOnClick',
          type: 'boolean',
          default: 'false',
          description: 'Dispara la ruptura usando la posición del clic como epicentro.',
        },
        {
          name: 'onTransitionStart',
          type: '(toActive: boolean) => void',
          description: 'Callback al comenzar la transición.',
        },
        {
          name: 'onTransitionEnd',
          type: '(toActive: boolean) => void',
          description: 'Callback al completar la transición.',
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
    { name: 'basic', title: 'Ruptura escena A → B' },
    { name: 'advanced', title: 'Controles de física y bloques (2×2 / 4×4 / 8×8)' },
  ],
  a11y: [
    'El canvas de partículas es puramente decorativo (aria-hidden="true") y nunca bloquea puntero ni teclado.',
    'Respeta prefers-reduced-motion: alterna instantáneamente entre escenas sin animación física cuando el usuario solicita movimiento reducido.',
    'Marca con aria-hidden la capa oculta para evitar contenido duplicado en lectores de pantalla.',
  ],
  keywords: ['transition', 'shatter', 'blocks', 'gravity', 'particles', 'break', 'pixel-art'],
});
