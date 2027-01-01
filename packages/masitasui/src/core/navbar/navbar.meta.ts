import { defineItem } from '../../../meta';

export default defineItem({
  name: 'navbar',
  title: 'Navbar',
  category: 'core',
  description: 'Barra superior responsiva con marca, enlaces con aria-current="page", acciones y cajón móvil automático.',
  files: ['navbar.tsx', 'navbar.css'],
  api: [
    {
      name: 'Navbar',
      extends: 'header',
      props: [
        { name: 'brand', type: 'ReactNode', required: true, description: 'Logotipo o título de marca.' },
        { name: 'actions', type: 'ReactNode', description: 'Controles del extremo derecho.' },
        { name: 'sticky', type: 'boolean', default: 'false', description: 'Fija la barra en el borde superior.' },
      ],
    },
    {
      name: 'NavbarLink',
      extends: 'a',
      props: [
        { name: 'href', type: 'string', required: true, description: 'URL de destino.' },
        { name: 'active', type: 'boolean', default: 'false', description: 'Marca la ruta activa.' },
      ],
    },
  ],
  playground: {
    component: 'Navbar',
    controls: {
      brand: { type: 'text' },
      sticky: { type: 'boolean' },
    },
    defaults: {
      brand: 'MASITAS.UI',
      sticky: false,
    },
  },
  examples: [{ name: 'basic', title: 'Barra de aplicación con estado activo' }],
  a11y: [
    "Usa <header> y <nav> semánticos con etiqueta diferenciada y enlaces navegables por Tab.",
    "El menú colapsable móvil expone aria-expanded y permite cerrarse con Escape.",
  ],
  keywords: ['header', 'topbar', 'navigation'],
});
