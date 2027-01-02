/**
 * Genera archivos HTML estáticos por ruta en apps/docs/dist/<ruta>/index.html
 * inyectando <title>, meta[name="description"], <link rel="canonical">,
 * Open Graph y Twitter Cards específicos de cada página y componente.
 *
 * Compatible con Cloudflare Workers Static Assets (`not_found_handling: "single-page-application"`):
 * las rutas conocidas responden con metadatos reales para crawlers y vistas previas sociales,
 * mientras que las rutas no existentes siguen cayendo al fallback SPA.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import masitasConfig from '../masitas.config';
import { CATEGORY_LABELS } from '../packages/masitasui/meta';
import { DOCS } from './lib/paths';
import { getPackageVersion, scanRegistry } from './lib/registry-scanner';
import { getStaticRoutesMeta } from '../apps/docs/src/lib/route-meta';

interface PrerenderRoute {
  route: string;
  title: string;
  description: string;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectRouteHead(baseHtml: string, siteBase: string, entry: PrerenderRoute): string {
  const fullUrl = entry.route === '/' ? `${siteBase}/` : `${siteBase}${entry.route}`;
  const safeTitle = escapeHtmlAttr(entry.title);
  const safeDesc = escapeHtmlAttr(entry.description);
  const safeUrl = escapeHtmlAttr(fullUrl);

  let html = baseHtml;

  // Normalizar favicon relativo ./Logo.png -> /Logo.png para rutas anidadas (/componentes/<slug>)
  html = html.replace(/href="\.\/Logo\.png"/g, 'href="/Logo.png"');

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${safeDesc}" />`,
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${safeUrl}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${safeUrl}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${safeTitle}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${safeDesc}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${safeTitle}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${safeDesc}" />`,
  );

  return html;
}

async function main() {
  const distDir = join(DOCS, 'dist');
  const templatePath = join(distDir, 'index.html');
  if (!existsSync(templatePath)) {
    throw new Error(`No se encontró ${templatePath}. Ejecutá "vite build" antes de prerenderizar.`);
  }

  const baseHtml = readFileSync(templatePath, 'utf8');
  const siteBase = masitasConfig.urls.homepage.replace(/\/+$/, '');
  const items = await scanRegistry({ includeJs: false });
  const components = items.filter((i) => i.kind === 'component' && i.category);
  const totalCount = components.length;
  const version = getPackageVersion();
  const staticRoutes = getStaticRoutesMeta(totalCount, version);

  const routes: PrerenderRoute[] = [
    ...staticRoutes.map((r) => ({
      route: r.path,
      title: r.title,
      description: r.description,
    })),
    ...components.map((comp) => ({
      route: `/componentes/${comp.name}`,
      title: `${comp.title} (${CATEGORY_LABELS[comp.category!]}) — ${masitasConfig.name}`,
      description: `${comp.description} Instalalo con "${masitasConfig.cliCommand} add ${comp.name}" o importalo desde ${masitasConfig.packageName}/${comp.name}.`,
    })),
  ];

  for (const entry of routes) {
    const rendered = injectRouteHead(baseHtml, siteBase, entry);
    if (entry.route === '/') {
      writeFileSync(templatePath, rendered);
    } else {
      const segments = entry.route.replace(/^\/+/, '').split('/');
      const outDir = join(distDir, ...segments);
      mkdirSync(outDir, { recursive: true });
      writeFileSync(join(outDir, 'index.html'), rendered);
    }
  }

  console.log(`Prerender SEO completado: ${routes.length} rutas estáticas generadas en apps/docs/dist.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
