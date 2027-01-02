/**
 * Genera packages/masitasui/src/index.ts, sincroniza packages/masitasui/cli/defaults.ts,
 * actualiza metadatos + mapa `exports` de packages/masitasui/package.json desde masitas.config.ts
 * y sincroniza automáticamente el conteo/listado de componentes en README.md, packages/masitasui/README.md
 * y apps/docs/index.html.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import masitasConfig from '../masitas.config';
import { CATEGORIES, CATEGORY_LABELS } from '../packages/masitasui/meta';
import { CLI_BLOCKS } from '../packages/masitasui/cli/blocks';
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

  // Generar SKILL.md y llms.txt públicos para agentes de IA
  const version = String(pkgJson.version ?? '1.4.1');
  const homepage = masitasConfig.urls.homepage.replace(/\/+$/, '');
  const categoryCatalogLines = CATEGORIES.map((cat) => {
    const list = components
      .filter((c) => c.category === cat)
      .map((c) => `\`${c.title}\` (\`${c.name}\`)`);
    return `- **${CATEGORY_LABELS[cat]}** (${list.length}): ${list.join(', ')}`;
  });
  const blockLines = CLI_BLOCKS.map(
    (b) => `- \`${b.name}\` — **${b.title}**: ${b.description} (\`npx ${masitasConfig.packageName} block ${b.name}\`)`,
  );

  const skillMd = `---
name: masitasui
description: Guía oficial para construir interfaces React/TypeScript con MasitasUI (${masitasConfig.packageName} v${version}). Activar cuando el proyecto use MasitasUI, @masitasia/ui, tokens --ms-* o clases .ms-*.
---

# MasitasUI (\`${masitasConfig.packageName}\` v${version}) — Skill para Agentes de IA

MasitasUI es una biblioteca de **${componentCount} componentes React + TypeScript** en **${CATEGORIES.length} categorías** y **${CLI_BLOCKS.length} blocks CLI** con estética SaaS moderna e identidad Pixel Art, **cero dependencias visuales de runtime** (solo \`react >= 18\` y \`react-dom >= 18\`), soporte SSR/Next.js App Router y accesibilidad WCAG 2.2 AA.

- Sitio y documentación: ${homepage}/
- Registry JSON: ${homepage}/r/latest/index.json
- Guía rápida para LLMs: ${homepage}/llms.txt

## 1. Instalación y configuración rápida

### Opción A — CLI + Registry (recomendada, código propio en el repo)
\`\`\`bash
npx ${masitasConfig.packageName} init
npx ${masitasConfig.packageName} add button card modal product-card
npx ${masitasConfig.packageName} block ecommerce-storefront
\`\`\`

### Opción B — Paquete npm completo
\`\`\`bash
npm install ${masitasConfig.packageName}
\`\`\`
\`\`\`tsx
import '${masitasConfig.packageName}/tokens.css';
import { MasitasProvider, ToastProvider, Button } from '${masitasConfig.packageName}';

export function App({ children }: { children: React.ReactNode }) {
  return (
    <MasitasProvider defaultTheme="system" defaultCorners="pixel">
      <ToastProvider>{children}</ToastProvider>
    </MasitasProvider>
  );
}
\`\`\`

## 2. Reglas de arquitectura y estilos (obligatorias)

- **Capas CSS (\`@layer masitas\`)**: todos los estilos de la librería viven en \`@layer masitas\`. Si el proyecto usa **Tailwind CSS v4**, declarar al inicio del CSS global:
  \`\`\`css
  @layer theme, base, masitas, components, utilities;
  \`\`\`
- **Design Tokens (\`--ms-*\`)**: personalizar siempre mediante variables CSS (\`--ms-color-primary\`, \`--ms-color-bg\`, \`--ms-color-surface\`, \`--ms-color-text\`, \`--ms-color-border\`, \`--ms-px\`, \`--ms-font-display\`, \`--ms-font-sans\`, \`--ms-font-mono\`) o con \`createTheme()\` + \`<MasitasProvider customTheme={...}>\`.
- **Tipografías**: \`Silkscreen\` (\`--ms-font-display\`) para títulos, badges, botones y métricas; \`Quicksand\` (\`--ms-font-sans\`) para párrafos, formularios y lectura prolongada.
- **Bordes Pixel Art**: usar las props \`corners="sharp" | "pixel" | "pixel-lg" | "pixel-xl" | "pill" | "circle"\` y \`borderStyle="solid" | "bevel" | "double" | "dashed" | "none"\`, o envolver cualquier bloque con \`<PixelFrame>\`.
- **Contención responsive por defecto**: los componentes evitan desbordes horizontales automáticamente. Para desactivar la regla en un elemento o subárbol puntual, agregar \`.ms-no-fit\`, \`data-ms-fit="off"\` o \`responsive={false}\` en \`Grid\`/\`BentoGrid\`.
- **Next.js App Router / SSR**: todo archivo que use hooks o componentes interactivos de MasitasUI debe declarar \`'use client';\` al principio.
- **Accesibilidad**: preservar elementos nativos (\`<dialog>\`, \`<details>\`), \`aria-label\` en botones de solo ícono (\`IconButton\`) y respetar \`prefers-reduced-motion\`.

## 3. Comandos del CLI

- \`npx ${masitasConfig.packageName} init\` — Inicializa \`masitas.json\`, \`tokens.css\` y fuentes locales.
- \`npx ${masitasConfig.packageName} add <componentes...>\` — Instala componentes y sus dependencias internas automáticamente.
- \`npx ${masitasConfig.packageName} block <nombre>\` — Instala una pantalla completa lista para editar.
- \`npx ${masitasConfig.packageName} theme <preset>\` — Aplica un preset de color oficial.
- \`npx ${masitasConfig.packageName} list\` / \`diff\` / \`update\` / \`remove\` / \`doctor\` — Gestión del proyecto.

## 4. Catálogo completo (${componentCount} componentes en ${CATEGORIES.length} categorías)

${categoryCatalogLines.join('\n')}

## 5. Blocks CLI disponibles (${CLI_BLOCKS.length})

${blockLines.join('\n')}

## 6. Buenas prácticas al generar UI con MasitasUI

1. Usar \`Stack\`, \`Flex\`, \`Grid\`, \`BentoGrid\` y \`Container\` para maquetar en lugar de escribir layouts ad-hoc que rompan en móvil.
2. Envolvé formularios con \`FormField\` para conectar \`label\`, \`hint\` y \`error\` de forma accesible.
3. Para E-Commerce, combinar \`ProductCard\`, \`PriceTag\`, \`RatingStars\`, \`QuantityStepper\`, \`CartItem\` y \`CartSummary\` dentro de un \`Drawer\`.
4. Para imágenes, preferir \`PixelImage\` (evita CLS con \`aspectRatio\` y trae lightbox nativo con \`zoomable\`).
5. Consultar el esquema JSON exacto de props de cualquier componente en \`${homepage}/r/latest/<kebab-name>.json\`.
`;

  const llmsTxt = `# MasitasUI (${masitasConfig.packageName} v${version})

> Biblioteca de ${componentCount} componentes React + TypeScript con estética SaaS moderna e identidad Pixel Art. Cero dependencias de runtime, CLI + Registry propio y paquete npm.

## Skill para agentes de IA
- [SKILL.md completo](${homepage}/SKILL.md): Instrucciones listas para instalar como Skill en Antigravity, Claude Code, Cursor, Codex o Copilot.

## Documentación principal
- [Inicio](${homepage}/): Presentación general y demostración interactiva.
- [Instalación y CLI](${homepage}/instalacion): React + Vite, Next.js App Router y Tailwind CSS v4.
- [Guía de uso](${homepage}/guia): MasitasProvider, formularios, SSR y patrones.
- [Catálogo de ${componentCount} componentes](${homepage}/componentes): Explorador por ${CATEGORIES.length} categorías.
- [Ejemplos y ${CLI_BLOCKS.length} Blocks CLI](${homepage}/ejemplos): Pantallas SaaS, E-Commerce con fotos reales, Checkout, CRM y RPG.
- [Personalizador y Temas](${homepage}/temas): Editor visual de tokens y exportador CSS / createTheme().
- [Design Tokens y CSS](${homepage}/tokens): Variables --ms-*, escalas y @layer masitas.
- [Fuentes, Paletas e Íconos recomendados](${homepage}/recursos): Combinaciones tipográficas, paletas copiables e íconos.
- [Agentes y Skill IA](${homepage}/agentes): Cómo enseñar MasitasUI a tu agente de programación.

## Registry JSON (máquina)
- [Índice del registry](${homepage}/r/latest/index.json): Metadatos y archivos de los ${items.length} ítems.
`;

  const publicDir = join(DOCS, 'public');
  mkdirSync(publicDir, { recursive: true });
  writeFileSync(join(publicDir, 'SKILL.md'), skillMd);
  writeFileSync(join(publicDir, 'llms.txt'), llmsTxt);

  const generatedDir = join(DOCS, 'src', 'generated');
  mkdirSync(generatedDir, { recursive: true });
  writeFileSync(
    join(generatedDir, 'skill.ts'),
    `// ARCHIVO GENERADO por scripts/generate-index.ts. No editar a mano.\nexport const MASITAS_SKILL_MD = ${JSON.stringify(skillMd)};\nexport const MASITAS_LLMS_TXT = ${JSON.stringify(llmsTxt)};\n`,
  );

  console.log(
    `index.ts, cli/defaults.ts, package.json, README.md, docs/index.html, SKILL.md y llms.txt sincronizados (${componentCount} componentes, ${items.length} items totales).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
