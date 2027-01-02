/**
 * Genera packages/masitasui/src/index.ts, sincroniza packages/masitasui/cli/defaults.ts,
 * actualiza metadatos + mapa `exports` de packages/masitasui/package.json desde masitas.config.ts
 * y sincroniza automáticamente el conteo/listado de componentes en README.md, packages/masitasui/README.md
 * y apps/docs/index.html.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import masitasConfig from '../masitas.config';
import { CATEGORIES, CATEGORY_LABELS } from '../packages/masitasui/meta';
import { DOCS, PKG, ROOT, SRC } from './lib/paths';
import { scanRegistry } from './lib/registry-scanner';

async function main() {
  const items = await scanRegistry({ includeJs: false });

  const lines: string[] = [
    '// ARCHIVO GENERADO por scripts/generate-index.ts. No editar a mano.',
    '',
  ];

  const exportsMap: Record<string, unknown> = {
    '.': {
      types: './dist/index.d.ts',
      import: './dist/index.js',
    },
    './tokens.css': './dist/styles/tokens.css',
  };

  const seenValues = new Set<string>();
  const seenTypes = new Set<string>();

  for (const item of items) {
    if (!item.entryRelPath) continue;
    const specifiers = [
      ...item.valueExports.filter((v) => {
        if (seenValues.has(v)) return false;
        seenValues.add(v);
        return true;
      }),
      ...item.typeExports
        .filter((t) => {
          if (seenTypes.has(t) || seenValues.has(t)) return false;
          seenTypes.add(t);
          return true;
        })
        .map((t) => `type ${t}`),
    ];
    if (specifiers.length > 0) {
      lines.push(`export { ${specifiers.join(', ')} } from '${item.entryRelPath}';`);
    }

    if (item.kind === 'component') {
      const distBase = item.entryRelPath.replace(/^\.\//, './dist/');
      exportsMap[`./${item.name}`] = {
        types: `${distBase}.d.ts`,
        import: `${distBase}.js`,
      };
    }
  }

  exportsMap['./package.json'] = './package.json';

  writeFileSync(join(SRC, 'index.ts'), `${lines.join('\n')}\n`);

  // Sincronizar valores por defecto del CLI desde masitas.config.ts
  const cliDefaults = `// ARCHIVO GENERADO por scripts/generate-index.ts desde masitas.config.ts. No editar a mano.
export const DEFAULT_REGISTRY_URL = ${JSON.stringify(masitasConfig.urls.registry)};
export const DEFAULT_CONFIG_FILE = ${JSON.stringify(masitasConfig.cli.configFile)};
export const DEFAULT_CHANNEL = ${JSON.stringify(masitasConfig.cli.channel)};
export const DEFAULT_PATHS = ${JSON.stringify(masitasConfig.cli.defaultPaths, null, 2)} as const;
`;
  writeFileSync(join(PKG, 'cli', 'defaults.ts'), cliDefaults);

  // Sincronizar metadatos y exports de packages/masitasui/package.json
  const pkgPath = join(PKG, 'package.json');
  const pkgJson = JSON.parse(readFileSync(pkgPath, 'utf8')) as Record<string, unknown>;
  pkgJson.name = masitasConfig.packageName;
  pkgJson.author = masitasConfig.author;
  pkgJson.description = masitasConfig.description;
  pkgJson.license = masitasConfig.license;
  pkgJson.homepage = masitasConfig.urls.homepage;
  pkgJson.repository = {
    type: 'git',
    url: masitasConfig.urls.repository,
    directory: 'packages/masitasui',
  };
  pkgJson.exports = exportsMap;
  writeFileSync(pkgPath, `${JSON.stringify(pkgJson, null, 2)}\n`);

  const components = items.filter((i) => i.kind === 'component');
  const componentCount = components.length;

  // Sincronizar automáticamente README.md y packages/masitasui/README.md
  const rootReadmePath = join(ROOT, 'README.md');
  if (existsSync(rootReadmePath)) {
    const categoryParts = CATEGORIES.map((cat) => {
      const count = components.filter((c) => c.category === cat).length;
      return `${CATEGORY_LABELS[cat]} (${count})`;
    });
    const lastPart = categoryParts.pop()!;
    const summaryBlock = `<!-- AUTO-CATALOG-SUMMARY:START -->\n- **${componentCount} componentes** en ${CATEGORIES.length} categorías: *${categoryParts.join(', ')} y ${lastPart}*.\n<!-- AUTO-CATALOG-SUMMARY:END -->`;

    const tableRows = CATEGORIES.map((cat) => {
      const list = components
        .filter((c) => c.category === cat)
        .map((c) => `\`${c.title}\``);
      return `| **${CATEGORY_LABELS[cat]}** | ${list.length} | ${list.join(', ')} |`;
    });
    const tableBlock = [
      '<!-- AUTO-CATALOG-TABLE:START -->',
      '| Categoría | Cantidad | Componentes |',
      '| --- | :---: | --- |',
      ...tableRows,
      '<!-- AUTO-CATALOG-TABLE:END -->',
    ].join('\n');

    let readme = readFileSync(rootReadmePath, 'utf8');
    readme = readme.replace(
      /<!-- AUTO-CATALOG-SUMMARY:START -->[\s\S]*?<!-- AUTO-CATALOG-SUMMARY:END -->/,
      summaryBlock,
    );
    readme = readme.replace(
      /<!-- AUTO-CATALOG-TABLE:START -->[\s\S]*?<!-- AUTO-CATALOG-TABLE:END -->/,
      tableBlock,
    );
    writeFileSync(rootReadmePath, readme);
    const npmReadme = readme.replace(
      './apps/docs/public/Logo.png',
      `${masitasConfig.urls.homepage}${masitasConfig.ui.logo}`,
    );
    writeFileSync(join(PKG, 'README.md'), npmReadme);
  }

  // Sincronizar conteo base en apps/docs/index.html para evitar números obsoletos
  const docsHtmlPath = join(DOCS, 'index.html');
  if (existsSync(docsHtmlPath)) {
    let html = readFileSync(docsHtmlPath, 'utf8');
    html = html.replace(/\b\d+\s+componentes\b/g, `${componentCount} componentes`);
    writeFileSync(docsHtmlPath, html);
  }

  console.log(
    `index.ts, cli/defaults.ts, package.json, README.md y docs/index.html sincronizados (${componentCount} componentes, ${items.length} items totales).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
