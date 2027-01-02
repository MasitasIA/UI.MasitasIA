/**
 * Construye el registry estático en apps/docs/public/r/ (esquema v1 + snapshot por versión)
 * y genera el catálogo tipado para la app de documentación en apps/docs/src/generated/catalog.ts.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CATEGORY_LABELS } from '../packages/masitasui/meta';
import masitasConfig from '../masitas.config';
import { DOCS, REGISTRY_OUT, ROOT, SRC } from './lib/paths';
import { getPackageVersion, scanRegistry, type ScannedItem } from './lib/registry-scanner';

async function main() {
const version = getPackageVersion();
const items = await scanRegistry({ includeJs: true });

mkdirSync(REGISTRY_OUT, { recursive: true });
for (const dir of ['fonts', 'v1', version]) {
  rmSync(join(REGISTRY_OUT, dir), { recursive: true, force: true });
}

// 0. Restaurar snapshots históricos versionados desde registry-snapshots/<ver>/ (p. ej. 0.1.0)
// y registrar el hash de cada versión para calcular la última versión en la que se modificó cada componente.
const snapshotsRoot = join(ROOT, 'registry-snapshots');
const historicalSnapshots: Array<{ version: string; hashes: Map<string, string> }> = [];
if (existsSync(snapshotsRoot)) {
  const versionDirs = readdirSync(snapshotsRoot)
    .filter((d) => /^\d+\.\d+\.\d+/.test(d) && d !== version)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  for (const verDir of versionDirs) {
    const srcVerDir = join(snapshotsRoot, verDir);
    if (!statSync(srcVerDir).isDirectory()) continue;
    const destVerDir = join(REGISTRY_OUT, verDir);
    mkdirSync(destVerDir, { recursive: true });
    for (const fileName of readdirSync(srcVerDir)) {
      const srcFile = join(srcVerDir, fileName);
      if (statSync(srcFile).isFile()) {
        copyFileSync(srcFile, join(destVerDir, fileName));
      }
    }
    const idxFile = join(srcVerDir, 'index.json');
    if (existsSync(idxFile)) {
      try {
        const parsed = JSON.parse(readFileSync(idxFile, 'utf8')) as {
          items?: Array<{ name: string; hash: string }>;
        };
        const hashes = new Map<string, string>();
        for (const it of parsed.items ?? []) {
          hashes.set(it.name, it.hash);
        }
        historicalSnapshots.push({ version: verDir, hashes });
      } catch {
        // ignore malformed snapshot
      }
    }
  }
}

function resolveLastModifiedVersion(itemName: string, currentHash: string): string {
  for (const snap of historicalSnapshots) {
    if (snap.hashes.get(itemName) === currentHash) {
      return snap.version;
    }
  }
  return version;
}

// 1. Copiar fuentes autoalojadas a /r/fonts/ para que `masitasui init` las descargue junto a tokens.css
const fontsSrc = join(SRC, 'styles', 'fonts');
const fontsDest = join(REGISTRY_OUT, 'fonts');
mkdirSync(fontsDest, { recursive: true });
for (const fontFile of readdirSync(fontsSrc)) {
  copyFileSync(join(fontsSrc, fontFile), join(fontsDest, fontFile));
}

// 2. JSON Schema de masitas.json
const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  title: 'Configuración de proyecto MasitasUI (masitas.json)',
  type: 'object',
  required: ['language', 'paths', 'registry'],
  properties: {
    $schema: { type: 'string' },
    language: { enum: ['tsx', 'jsx'] },
    paths: {
      type: 'object',
      required: ['components', 'lib', 'styles'],
      properties: {
        components: { type: 'string' },
        lib: { type: 'string' },
        styles: { type: 'string' },
      },
    },
    css: {
      type: 'object',
      properties: {
        autoImport: { type: 'boolean', default: true },
      },
    },
    registry: { type: 'string' },
    installed: {
      type: 'object',
      additionalProperties: {
        type: 'object',
        properties: {
          version: { type: 'string' },
          hash: { type: 'string' },
          files: { type: 'array', items: { type: 'string' } },
        },
      },
    },
  },
};
writeFileSync(join(REGISTRY_OUT, 'schema.json'), `${JSON.stringify(schema, null, 2)}\n`);

function writeChannel(channel: string, allItems: ScannedItem[]) {
  const channelDir = join(REGISTRY_OUT, channel);
  mkdirSync(channelDir, { recursive: true });

  const indexPayload = {
    schemaVersion: 1,
    version,
    channel,
    fonts: [
      'fonts/silkscreen-400.woff2',
      'fonts/silkscreen-700.woff2',
      'fonts/quicksand-latin.woff2',
      'fonts/quicksand-latin-ext.woff2',
      'fonts/OFL.txt',
    ],
    categories: CATEGORY_LABELS,
    items: allItems.map((item) => ({
      name: item.name,
      title: item.title,
      kind: item.kind,
      category: item.category ?? null,
      description: item.description,
      dependencies: item.dependencies,
      registryDependencies: item.registryDependencies,
      hash: item.hash,
    })),
  };
  writeFileSync(join(channelDir, 'index.json'), `${JSON.stringify(indexPayload, null, 2)}\n`);

  for (const item of allItems) {
    const manifest = {
      schemaVersion: 1,
      name: item.name,
      title: item.title,
      version,
      kind: item.kind,
      category: item.category ?? null,
      description: item.description,
      dependencies: item.dependencies,
      registryDependencies: item.registryDependencies,
      files: item.files,
      cssVars: item.meta?.cssVars ?? [],
      hash: item.hash,
    };
    writeFileSync(
      join(channelDir, `${item.name}.json`),
      `${JSON.stringify(manifest, null, 2)}\n`,
    );
  }
}

// Publicamos el canal móvil `v1` y el snapshot inmutable de esta versión
writeChannel('v1', items);
writeChannel(version, items);

// 3. Catálogo tipado para apps/docs/src/generated/catalog.ts
const genDir = join(DOCS, 'src', 'generated');
mkdirSync(genDir, { recursive: true });

const componentItems = items.filter((i) => i.kind === 'component' && i.meta);

const importLines: string[] = [
  '// ARCHIVO GENERADO por scripts/build-registry.ts. No editar a mano.',
  "import type { ComponentType } from 'react';",
  "import type { Category, ComponentApi, CssVarDoc, Playground } from '@masitasui/meta';",
];

const pkgImport = `from '${masitasConfig.packageName}'`;
const itemLiterals: string[] = [];
componentItems.forEach((item) => {
  const entryNoExt = item.entryRelPath!.replace(/^\.\//, '');

  const exEntries = item.examples.map((ex) => {
    const exNoExt = ex.path.replace(/\.tsx$/, '');
    const cleanCode = ex.code
      .replace(/from\s+['"]\.\.\/[^'"]+['"]/g, pkgImport)
      .replace(/from\s+['"]\.\.\/\.\.\/\.\.\/[^'"]+['"]/g, pkgImport);
    return `{
      name: ${JSON.stringify(ex.name)},
      title: ${JSON.stringify(ex.title)},
      description: ${JSON.stringify(ex.description ?? null)},
      code: ${JSON.stringify(cleanCode)},
      load: () => import('@masitasui/src/${exNoExt}'),
    }`;
  });

  const lastModifiedVersion = resolveLastModifiedVersion(item.name, item.hash);

  itemLiterals.push(`  {
    name: ${JSON.stringify(item.name)},
    title: ${JSON.stringify(item.title)},
    category: ${JSON.stringify(item.category)},
    description: ${JSON.stringify(item.description)},
    dependencies: ${JSON.stringify(item.dependencies)},
    registryDependencies: ${JSON.stringify(item.registryDependencies)},
    hash: ${JSON.stringify(item.hash)},
    lastModifiedVersion: ${JSON.stringify(lastModifiedVersion)},
    api: ${JSON.stringify(item.meta!.api)},
    cssVars: ${JSON.stringify(item.meta!.cssVars ?? [])},
    playground: ${JSON.stringify(item.meta!.playground ?? null)},
    a11y: ${JSON.stringify(item.meta!.a11y ?? [])},
    keywords: ${JSON.stringify(item.meta!.keywords ?? [])},
    status: ${JSON.stringify(item.meta!.status ?? 'stable')},
    loadComponents: () =>
      import('@masitasui/src/${entryNoExt}') as unknown as Promise<
        Record<string, ComponentType<Record<string, unknown>>>
      >,
    examples: [${exEntries.join(', ')}],
  }`);
});

const catalogTs = `${importLines.join('\n')}

export interface DocsExampleEntry {
  name: string;
  title: string;
  description: string | null;
  code: string;
  load: () => Promise<{ default: ComponentType }>;
}

export interface DocsFileEntry {
  path: string;
  pathJs: string;
  type: 'component' | 'lib' | 'style';
  content: string;
  contentJs?: string;
}

export interface DocsCatalogItem {
  name: string;
  title: string;
  category: Category;
  description: string;
  dependencies: string[];
  registryDependencies: string[];
  hash: string;
  lastModifiedVersion: string;
  api: ComponentApi[];
  cssVars: CssVarDoc[];
  playground: Playground | null;
  a11y: string[];
  keywords: string[];
  status: 'stable' | 'beta';
  loadComponents: () => Promise<Record<string, ComponentType<Record<string, unknown>>>>;
  examples: DocsExampleEntry[];
}

export const CATALOG_VERSION = ${JSON.stringify(version)};

export const CATALOG_ITEMS: DocsCatalogItem[] = [
${itemLiterals.join(',\n')}
];

export const CATALOG_BY_NAME: Record<string, DocsCatalogItem> = Object.fromEntries(
  CATALOG_ITEMS.map((item) => [item.name, item]),
);
`;

writeFileSync(join(genDir, 'catalog.ts'), catalogTs);

// Generar sitemap.xml y robots.txt en apps/docs/public/
const publicDir = join(DOCS, 'public');
mkdirSync(publicDir, { recursive: true });
const siteBase = masitasConfig.urls.homepage.replace(/\/+$/, '');
const today = new Date().toISOString().slice(0, 10);
const staticRoutes = ['/', '/filosofia', '/instalacion', '/temas', '/bordes', '/componentes', '/changelog', '/roadmap', '/licencia'];
const componentRoutes = componentItems.map((c) => `/componentes/${c.name}`);
const allRoutes = [...staticRoutes, ...componentRoutes];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allRoutes
  .map(
    (route) => `  <url>
    <loc>${siteBase}${route}</loc>
    <lastmod>${today}</lastmod>
    <priority>${route === '/' ? '1.0' : route === '/componentes' ? '0.9' : '0.8'}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
writeFileSync(join(publicDir, 'sitemap.xml'), sitemapXml);

const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${siteBase}/sitemap.xml
`;
writeFileSync(join(publicDir, 'robots.txt'), robotsTxt);

console.log(
  `Registry compilado: ${componentItems.length} componentes, ${items.length} items totales → apps/docs/public/r/{v1,${version}} (+ sitemap.xml & robots.txt)`,
);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
