/**
 * Fuente única de metadatos SEO por ruta estática, compartida entre
 * `apps/docs/src/lib/seo.ts` (runtime) y `scripts/prerender-docs.ts` (build SEO).
 */
export interface StaticRouteMeta {
  path: string;
  title: string;
  description: string;
}

export function getStaticRoutesMeta(componentCount: number, version: string): StaticRouteMeta[] {
  return [
    {
      path: '/',
      title: 'MasitasUI — Componentes React con identidad Pixel Art',
      description: `Biblioteca de ${componentCount} componentes React y TypeScript con estética SaaS moderna e identidad Pixel Art. Instalalos con el CLI o vía npm con cero dependencias.`,
    },
    {
      path: '/filosofia',
      title: 'Filosofía visual — MasitasUI',
      description:
        'Principios de diseño de MasitasUI: geometría definida, Silkscreen + Quicksand, motor de bordes escalonados, @layer masitas y accesibilidad WCAG 2.2 AA.',
    },
    {
      path: '/instalacion',
      title: 'Instalación, CLI y compatibilidad — MasitasUI',
      description:
        'Guía de instalación para React + Vite, Next.js App Router y Tailwind CSS v4 usando el CLI + Registry o el paquete npm @masitasia/ui.',
    },
    {
      path: '/guia',
      title: 'Guía de uso y patrones — MasitasUI',
      description:
        'Patrones recomendados de MasitasUI: MasitasProvider, componentes controlados vs no controlados, composición de formularios, SSR y blocks CLI.',
    },
    {
      path: '/agentes',
      title: 'Agentes de IA y Skill oficial (SKILL.md) — MasitasUI',
      description:
        'Descargá o enlazá el SKILL.md y llms.txt oficiales de MasitasUI para que Antigravity, Claude Code, Cursor, Codex o Copilot construyan interfaces con la biblioteca.',
    },
    {
      path: '/componentes',
      title: `Catálogo de ${componentCount} componentes — MasitasUI`,
      description: `Explorá los ${componentCount} componentes de MasitasUI en 11 categorías: Core UI, Layouts, Pixel Art, Backgrounds, Animations, Transitions, Effects, Cursor Effects, Media & Content, E-Commerce y Data Viz.`,
    },
    {
      path: '/ejemplos',
      title: 'Ejemplos prácticos y 9 Blocks SaaS / E-commerce — MasitasUI',
      description:
        'Galería interactiva con 9 blocks instalables por CLI para SaaS, E-commerce con fotos reales, autenticación, precios y gamificación RPG.',
    },
    {
      path: '/temas',
      title: 'Personalizador Visual y Exportador de Temas — MasitasUI',
      description:
        'Personalizá colores semánticos, contraste WCAG, tipografías, escala --ms-px, bordes, espaciados y sombras, y exportá tokens.override.css o createTheme().',
    },
    {
      path: '/tokens',
      title: 'Design Tokens y Personalización CSS — MasitasUI',
      description:
        'Referencia completa de los 60 tokens semánticos --ms-color-*, escalas, tipografía Silkscreen + Quicksand, clases .ms-* y @layer masitas.',
    },
    {
      path: '/bordes',
      title: 'Bordes redondeados y círculos Pixel Art — MasitasUI',
      description:
        'Laboratorio interactivo de 6 geometrías pixel art (sharp a circle) y 5 estilos de contorno en CSS puro.',
    },
    {
      path: '/recursos',
      title: 'Fuentes, Paletas e Íconos recomendados — MasitasUI',
      description:
        'Guía curada de combinaciones tipográficas, paletas compatibles con --ms-color-*, galería de PixelIcon nativos y librerías de íconos recomendadas.',
    },
    {
      path: '/responsive',
      title: 'Diseño Responsive — MasitasUI',
      description:
        'Cómo se adaptan los layouts, tablas y navegación de MasitasUI entre escritorio, tablet y móvil, más Responsive Preview integrado.',
    },
    {
      path: '/accesibilidad',
      title: 'Accesibilidad WCAG 2.2 AA — MasitasUI',
      description:
        'Garantías de accesibilidad de MasitasUI: elementos nativos <dialog>/<details>, navegación por teclado, forced-colors, prefers-reduced-motion y vitest-axe.',
    },
    {
      path: '/hooks',
      title: 'Hooks y Utilidades — MasitasUI',
      description:
        'Referencia de useTheme, useToast, useControllableState, useReducedMotion, createTheme, cornerClasses, Portal y utilidades de matrices pixel art.',
    },
    {
      path: '/arquitectura',
      title: 'Arquitectura y Guía de Contribución — MasitasUI',
      description:
        'Estructura del monorepo, convenciones de desarrollo, fuente única .meta.ts y flujo de contribución para MasitasUI.',
    },
    {
      path: '/changelog',
      title: `Changelog v${version} y Guía de Migración — MasitasUI`,
      description: `Historial de versiones de MasitasUI hasta v${version} y guía práctica para actualizar proyectos con el CLI y npm.`,
    },
    {
      path: '/roadmap',
      title: `Roadmap v${version} y evolución — MasitasUI`,
      description: `Hoja de ruta de MasitasUI: serie estable 1.x, novedades entregadas en v${version} y próximos objetivos de la biblioteca.`,
    },
    {
      path: '/licencia',
      title: 'Licencia MIT y atribución tipográfica — MasitasUI',
      description:
        'Licencia MIT de MasitasUI y atribución SIL OFL 1.1 de las tipografías Silkscreen y Quicksand.',
    },
  ];
}
