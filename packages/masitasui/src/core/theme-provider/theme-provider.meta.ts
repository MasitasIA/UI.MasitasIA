import { defineItem } from '../../../meta';

export default defineItem({
  name: 'theme-provider',
  title: 'MasitasProvider',
  category: 'core',
  description:
    'Proveedor opcional de tema claro, oscuro y sistema con persistencia, sincronización de color-scheme y soporte de temas personalizados.',
  files: ['theme-provider.tsx'],
  api: [
    {
      name: 'MasitasProvider',
      props: [
        {
          name: 'defaultTheme',
          type: "'light' | 'dark' | 'system'",
          default: "'system'",
          description: 'Modo inicial cuando no hay preferencia guardada.',
        },
        {
          name: 'theme',
          type: "'light' | 'dark' | 'system'",
          description: 'Controla el modo desde afuera.',
        },
        {
          name: 'storageKey',
          type: 'string | null',
          default: "'masitas-theme'",
          description: 'Clave en localStorage; null desactiva la persistencia.',
        },
        {
          name: 'scope',
          type: "'document' | 'local'",
          default: "'document'",
          description: 'Aplica el tema al documento completo o solo al subárbol.',
        },
        {
          name: 'customTheme',
          type: 'ThemeVars',
          description: 'Variables generadas con createTheme().',
        },
        {
          name: 'defaultCorners',
          type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'",
          default: "'sharp'",
          description: 'Geometría pixel art inicial aplicada vía data-corners.',
        },
        {
          name: 'corners',
          type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'",
          description: 'Controla el estilo de esquinas global desde afuera.',
        },
        {
          name: 'defaultCornersScope',
          type: "'buttons' | 'all'",
          default: "'buttons'",
          description: 'Alcance de data-corners: solo botones (por defecto) o todos los componentes compatibles.',
        },
        {
          name: 'cornersScope',
          type: "'buttons' | 'all'",
          description: 'Controla el alcance global de data-corners desde afuera.',
        },
      ],
    },
  ],
  examples: [{ name: 'basic', title: 'Selector de tema y subárbol local' }],
  a11y: [
    'Sincroniza <meta name="color-scheme"> y data-theme para que scrollbars y controles nativos sigan el tema.',
    'Al alternar de vuelta al esquema del sistema elimina el override en localStorage para seguir cambios horarios del SO.',
  ],
  keywords: ['theme', 'dark-mode', 'light-mode', 'provider'],
});
