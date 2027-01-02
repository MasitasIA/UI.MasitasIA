import { defineItem } from '../../../meta';

export default defineItem({
  name: 'modal',
  title: 'Modal',
  category: 'core',
  description: 'Ventana modal sobre el elemento nativo <dialog> + showModal() con top-layer, foco contenido y bloqueo de scroll por overscroll-behavior.',
  files: ['modal.tsx', 'modal.css'],
  api: [
    {
      name: 'Modal',
      extends: 'dialog',
      props: [
        { name: 'open', type: 'boolean', required: true, description: 'Controla si el modal está abierto.' },
        { name: 'onClose', type: '() => void', required: true, description: 'Se ejecuta al cerrar con Esc, backdrop o botón.' },
        { name: 'title', type: 'ReactNode', description: 'Título principal enlazado con aria-labelledby.' },
        { name: 'description', type: 'ReactNode', description: 'Subtítulo enlazado con aria-describedby.' },
        { name: 'footer', type: 'ReactNode', description: 'Zona inferior de acciones del modal.' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Ancho máximo del diálogo.' },
        { name: 'closeOnBackdrop', type: 'boolean', default: 'true', description: 'Habilita cierre al pulsar fuera del cuadro.' },
        { name: 'showCloseButton', type: 'boolean', default: 'true', description: 'Muestra u oculta el botón de cierre superior.' },
        { name: 'closeLabel', type: 'string', default: "'Cerrar diálogo'", description: 'Etiqueta accesible del botón de cierre.' },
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
  examples: [{ name: 'basic', title: 'Modal interactivo' }],
  a11y: [
    'Usa <dialog>.showModal() nativo: vuelve inerte el fondo, contiene el foco y devuelve el foco al invocador al cerrar.',
    'Contiene el scroll con overscroll-behavior: contain en dialog:modal y ::backdrop sin mutar overflow de body.',
  ],
  keywords: ['overlay', 'popup', 'lightbox'],
});
