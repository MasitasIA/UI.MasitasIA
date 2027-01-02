import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-video-player',
  title: 'PixelVideoPlayer',
  category: 'media',
  description:
    'Reproductor HTML5 <video> con controles pixel art accesibles (play/pausa, barra de progreso, silencio, velocidad 0.5x–2x y pantalla completa) o controles nativos.',
  files: ['pixel-video-player.tsx', 'pixel-video-player.css'],
  api: [
    {
      name: 'PixelVideoPlayer',
      extends: 'div',
      props: [
        { name: 'src', type: 'string', description: 'URL del video MP4/WebM.' },
        { name: 'poster', type: 'string', description: 'Imagen de portada previa a la reproducción.' },
        { name: 'title', type: 'string', default: "'Reproductor de video'", description: 'Etiqueta accesible del reproductor.' },
        { name: 'aspectRatio', type: 'string', default: "'16/9'", description: 'Relación de aspecto del contenedor.' },
        { name: 'nativeControls', type: 'boolean', default: 'false', description: 'Usa los controles nativos del navegador.' },
        { name: 'loop', type: 'boolean', default: 'false', description: 'Reproduce en bucle.' },
        { name: 'muted', type: 'boolean', default: 'false', description: 'Inicia silenciado.' },
        { name: 'corners', type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'", description: 'Geometría pixel art de las esquinas.' },
        { name: 'borderStyle', type: "'solid' | 'bevel' | 'double' | 'dashed' | 'none'", description: 'Estilo de contorno pixel art.' },
      ],
    },
  ],
  playground: {
    component: 'PixelVideoPlayer',
    controls: {
      title: { type: 'text' },
      aspectRatio: { type: 'select', options: ['16/9', '4/3', '21/9'] },
      corners: { type: 'select', options: ['sharp', 'pixel', 'pixel-lg'] },
      nativeControls: { type: 'boolean' },
    },
    defaults: {
      title: 'Demo MasitasUI',
      aspectRatio: '16/9',
      corners: 'pixel',
      nativeControls: false,
    },
  },
  examples: [{ name: 'basic', title: 'Reproductor con portada y controles pixel art' }],
  a11y: [
    'Envuelto en role="region" con aria-label descriptivo y todos los controles con aria-label explícito.',
    'Admite pistas <track kind="captions"> como children del componente.',
  ],
  keywords: ['video', 'player', 'media', 'mp4', 'webm', 'controls'],
});
