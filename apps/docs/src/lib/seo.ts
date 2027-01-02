import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CATEGORY_LABELS } from '@masitasui/meta';
import masitasConfig from '@masitasui/config';
import { CATALOG_BY_NAME, CATALOG_ITEMS, CATALOG_VERSION } from '../generated/catalog';
import { getStaticRoutesMeta } from './route-meta';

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
  const staticRoutes = getStaticRoutesMeta(CATALOG_ITEMS.length, CATALOG_VERSION);
  const foundStatic = staticRoutes.find((r) => r.path === clean);

  if (foundStatic) {
    return {
      title: foundStatic.title,
      description: foundStatic.description,
      canonicalPath: foundStatic.path,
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
