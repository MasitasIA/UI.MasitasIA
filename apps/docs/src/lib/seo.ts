import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CATEGORY_LABELS } from '@masitasui/meta';
import masitasConfig from '@masitasui/config';
import { CATALOG_BY_NAME, CATALOG_ITEMS } from '../generated/catalog';

interface RouteSeo {
  title: string;
  description: string;
  canonicalPath: string;
}

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href: string) {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function resolveRouteSeo(pathname: string): RouteSeo {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/') {
    return {
      title: masitasConfig.ui.docsTitle,
      description: `${masitasConfig.name} (${masitasConfig.packageName}): ${CATALOG_ITEMS.length} componentes React y Next.js en TypeScript con estética pixel art, instalación selectiva vía CLI + Registry y paquete npm sin dependencias externas.`,
      canonicalPath: '/',
    };
  }

  if (clean === '/filosofia') {
    return {
      title: `Filosofía visual — ${masitasConfig.name}`,
      description:
        'Principios de diseño pixel art moderno, tokens CSS en @layer masitas, accesibilidad y legibilidad en MasitasUI.',
      canonicalPath: '/filosofia',
    };
  }

  if (clean === '/instalacion') {
    return {
      title: `Instalación, CLI y compatibilidad — ${masitasConfig.name}`,
      description:
        'Guía de instalación de MasitasUI mediante CLI + Registry o paquete npm, y matriz de compatibilidad con React 18/19, Next.js y TypeScript.',
      canonicalPath: '/instalacion',
    };
  }

  if (clean === '/temas') {
    return {
      title: `Sistema de temas y tokens — ${masitasConfig.name}`,
      description:
        'Explorá presets, variables CSS --ms-*, modo claro/oscuro y personalización de escala pixel en MasitasUI.',
      canonicalPath: '/temas',
    };
  }

  if (clean === '/componentes') {
    return {
      title: `Catálogo de ${CATALOG_ITEMS.length} componentes — ${masitasConfig.name}`,
      description: `Explorá los ${CATALOG_ITEMS.length} componentes React pixel art de MasitasUI por categoría, copiá comandos CLI y probá cada componente en vivo.`,
      canonicalPath: '/componentes',
    };
  }

  if (clean === '/changelog') {
    return {
      title: `Changelog y versiones — ${masitasConfig.name}`,
      description:
        'Historial de lanzamientos, nuevos componentes y mejoras por versión en MasitasUI (@masitasia/ui).',
      canonicalPath: '/changelog',
    };
  }

  if (clean === '/roadmap') {
    return {
      title: `Roadmap y pendientes — ${masitasConfig.name}`,
      description:
        'Seguimiento público de MasitasUI: foco v0.8.0 (Gran Auditoría Integral y estabilización rumbo a v1.0.0) e hitos entregados hasta v0.7.0.',
      canonicalPath: '/roadmap',
    };
  }

  if (clean === '/licencia') {
    return {
      title: `Licencia ${masitasConfig.license} — ${masitasConfig.name}`,
      description:
        'Licencia MIT open source de MasitasUI y atribución SIL OFL 1.1 de la tipografía Silkscreen.',
      canonicalPath: '/licencia',
    };
  }

  if (clean === '/bordes') {
    return {
      title: `Bordes redondeados y círculos Pixel Art — ${masitasConfig.name}`,
      description:
        'Laboratorio interactivo con 6 formas escalonadas Pixel Art (sharp, pixel, pixel-lg, pixel-xl, pill y circle Bresenham), 5 estilos de contorno y <PixelFrame>.',
      canonicalPath: '/bordes',
    };
  }

  if (clean.startsWith('/componentes/')) {
    const slug = decodeURIComponent(clean.slice('/componentes/'.length));
    const item = CATALOG_BY_NAME[slug];
    if (item) {
      return {
        title: `${item.title} (${CATEGORY_LABELS[item.category]}) — ${masitasConfig.name}`,
        description: `${item.description} Instalalo con "${masitasConfig.cliCommand} add ${item.name}" o importalo desde ${masitasConfig.packageName}/${item.name}.`,
        canonicalPath: `/componentes/${item.name}`,
      };
    }
    return {
      title: `Componente no encontrado — ${masitasConfig.name}`,
      description: `El componente solicitado no existe en el catálogo de ${masitasConfig.name}.`,
      canonicalPath: '/componentes',
    };
  }

  return {
    title: `Página no encontrada — ${masitasConfig.name}`,
    description: `La ruta solicitada no existe en la documentación de ${masitasConfig.name}.`,
    canonicalPath: '/',
  };
}

export function useRouteSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const seo = resolveRouteSeo(pathname);
    const base = masitasConfig.urls.homepage.replace(/\/+$/, '');
    const fullUrl = `${base}${seo.canonicalPath}`;

    document.title = seo.title;
    setMeta('meta[name="description"]', 'name', 'description', seo.description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', seo.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', seo.description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', fullUrl);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', seo.title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', seo.description);
    setCanonical(fullUrl);
  }, [pathname]);
}
