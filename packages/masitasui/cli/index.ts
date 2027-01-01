#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { CLI_BLOCKS, findCliBlock, type CliBlockDefinition } from './blocks.js';
import { formatLineDiff } from './diff-util.js';
import { fetchBinary, fetchRegistryIndex, fetchRegistryItem } from './fetcher.js';
import { hashStrings, resolveTargetPath, rewriteSourceImports } from './rewrite.js';
import {
  assertPathInsideProject,
  validateConfigPaths,
  validateDependencyName,
  validateFontAssetPath,
  validateItemName,
} from './security.js';
import {
  buildThemeOverrideCss,
  CLI_THEME_PRESETS,
  findThemePreset,
  isValidCorners,
  type ThemeCorners,
} from './themes.js';
import {
  DEFAULT_CHANNEL,
  DEFAULT_CONFIG_FILE,
  DEFAULT_PATHS,
  DEFAULT_REGISTRY_URL,
} from './defaults.js';
import type { MasitasConfig, RegistryIndex, RegistryManifest } from './types.js';

const CONFIG_FILE = DEFAULT_CONFIG_FILE;

export interface CliIo {
  out: (msg: string) => void;
  err: (msg: string) => void;
}

const defaultIo: CliIo = {
  out: (msg) => console.log(msg),
  err: (msg) => console.error(msg),
};

function detectPackageManager(cwd: string): 'pnpm' | 'yarn' | 'bun' | 'npm' {
  if (existsSync(join(cwd, 'pnpm-lock.yaml'))) return 'pnpm';
  if (existsSync(join(cwd, 'yarn.lock'))) return 'yarn';
  if (existsSync(join(cwd, 'bun.lockb')) || existsSync(join(cwd, 'bun.lock'))) return 'bun';
  return 'npm';
}

function detectLanguage(cwd: string): 'tsx' | 'jsx' {
  return existsSync(join(cwd, 'tsconfig.json')) ? 'tsx' : 'jsx';
}

function detectRootPrefix(cwd: string): string {
  return existsSync(join(cwd, 'src')) ? 'src/' : '';
}

function detectFramework(cwd: string): 'nextjs' | 'vite' | 'react' {
  const nextConfigs = ['next.config.ts', 'next.config.mjs', 'next.config.js', 'next.config.cjs'];
  if (nextConfigs.some((f) => existsSync(join(cwd, f)))) return 'nextjs';
  const viteConfigs = ['vite.config.ts', 'vite.config.mts', 'vite.config.js', 'vite.config.mjs'];
  if (viteConfigs.some((f) => existsSync(join(cwd, f)))) return 'vite';
  return 'react';
}

function readConfig(cwd: string): MasitasConfig {
  const path = join(cwd, CONFIG_FILE);
  if (!existsSync(path)) {
    throw new Error(`No se encontró ${CONFIG_FILE} en ${cwd}. Ejecutá primero: npx masitasui init`);
  }
  const parsed = JSON.parse(readFileSync(path, 'utf8')) as MasitasConfig;
  validateConfigPaths(cwd, parsed);
  return parsed;
}

function installExternalDependencies(cwd: string, deps: Iterable<string>, io: CliIo): boolean {
  const safeDeps = [...deps].map((d) => validateDependencyName(d));
  if (safeDeps.length === 0) return true;

  const pm = detectPackageManager(cwd);
  io.out(`Instalando dependencias externas con ${pm}: ${safeDeps.join(', ')}`);

  // En Windows evitamos invocar un shell genérico cuando es posible:
  // si npm_execpath apunta al CLI JS de npm, lo ejecutamos directo con Node (shell: false).
  if (
    pm === 'npm' &&
    process.env.npm_execpath &&
    existsSync(process.env.npm_execpath) &&
    /\.(c?js|mjs)$/i.test(process.env.npm_execpath)
  ) {
    const res = spawnSync(
      process.execPath,
      [process.env.npm_execpath, 'install', '--', ...safeDeps],
      { cwd, stdio: 'inherit', shell: false },
    );
    return res.status === 0;
  }

  const installArgs = pm === 'npm' ? ['install', '--', ...safeDeps] : ['add', '--', ...safeDeps];

  if (process.platform === 'win32') {
    if (pm === 'bun') {
      const res = spawnSync('bun.exe', installArgs, { cwd, stdio: 'inherit', shell: false });
      return res.status === 0;
    }
    const comspec = process.env.ComSpec || 'cmd.exe';
    const res = spawnSync(comspec, ['/d', '/s', '/c', `${pm}.cmd`, ...installArgs], {
      cwd,
      stdio: 'inherit',
      shell: false,
    });
    return res.status === 0;
  }

  const res = spawnSync(pm, installArgs, { cwd, stdio: 'inherit', shell: false });
  return res.status === 0;
}

function writeConfig(cwd: string, config: MasitasConfig): void {
  writeFileSync(join(cwd, CONFIG_FILE), `${JSON.stringify(config, null, 2)}\n`);
}

async function confirmPrompt(question: string, assumeYes: boolean): Promise<boolean> {
  if (assumeYes || !process.stdin.isTTY) return true;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = (await rl.question(`${question} (s/N): `)).trim().toLowerCase();
    return (
      answer === 's' || answer === 'si' || answer === 'sí' || answer === 'y' || answer === 'yes'
    );
  } finally {
    rl.close();
  }
}

async function resolveConflictPrompt(
  relPath: string,
  strategy: string | undefined,
  force: boolean,
): Promise<'overwrite' | 'keep' | 'side-by-side'> {
  if (force || strategy === 'overwrite') return 'overwrite';
  if (strategy === 'keep') return 'keep';
  if (strategy === 'side-by-side') return 'side-by-side';
  if (!process.stdin.isTTY) return 'keep';

  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = (
      await rl.question(
        `Conflicto local en ${relPath}. Elegí [s]obrescribir / [m]antener local / [n]uevo (.masitas-new): `,
      )
    )
      .trim()
      .toLowerCase();
    if (answer === 's' || answer === 'overwrite') return 'overwrite';
    if (answer === 'n' || answer === 'new' || answer === 'side-by-side') return 'side-by-side';
    return 'keep';
  } finally {
    rl.close();
  }
}

function removeAggregatedCss(
  cwd: string,
  config: MasitasConfig,
  relCssPath: string,
  dryRun: boolean,
) {
  const bundleRel = `${config.paths.styles.replace(/\/+$/, '')}/components.css`;
  const bundleAbs = assertPathInsideProject(cwd, bundleRel);
  if (!existsSync(bundleAbs) || dryRun) return;
  const current = readFileSync(bundleAbs, 'utf8');
  const fileName = relCssPath.split('/').pop() ?? '';
  const filtered = current
    .split('\n')
    .filter((line) => !line.includes(fileName))
    .join('\n');
  if (filtered !== current) {
    writeFileSync(bundleAbs, filtered);
  }
}

function cleanupEmptyDir(cwd: string, dirAbs: string): void {
  const rootAbs = resolve(cwd);
  let cur = resolve(dirAbs);
  while (cur.startsWith(rootAbs) && cur !== rootAbs) {
    if (!existsSync(cur)) break;
    const entries = readdirSync(cur);
    if (entries.length > 0) break;
    rmdirSync(cur);
    cur = dirname(cur);
  }
}
/** Resuelve el grafo completo de dependencias del registry en orden topológico (sin duplicados). */
async function resolveInstallGraph(
  requestedNames: string[],
  registryBase: string,
  channel: string,
): Promise<RegistryManifest[]> {
  const manifests = new Map<string, RegistryManifest>();
  const order: RegistryManifest[] = [];
  const visiting = new Set<string>();

  async function visit(name: string): Promise<void> {
    if (manifests.has(name)) return;
    if (visiting.has(name)) {
      throw new Error(`Dependencia circular en el registry al resolver "${name}".`);
    }
    visiting.add(name);
    const manifest = await fetchRegistryItem(registryBase, name, channel);
    for (const dep of manifest.registryDependencies) {
      await visit(dep);
    }
    visiting.delete(name);
    manifests.set(name, manifest);
    order.push(manifest);
  }

  for (const name of requestedNames) {
    await visit(name);
  }
  return order;
}

async function installFontAssets(
  cwd: string,
  config: MasitasConfig,
  index: RegistryIndex,
  registryBase: string,
  dryRun: boolean,
): Promise<string[]> {
  const written: string[] = [];
  const fontList = index.fonts ?? [
    'fonts/silkscreen-400.woff2',
    'fonts/silkscreen-700.woff2',
    'fonts/OFL.txt',
  ];
  for (const fontRel of fontList) {
    const safeFont = validateFontAssetPath(fontRel);
    const fileName = safeFont.split('/').pop()!;
    const relDest = `${config.paths.styles.replace(/\/+$/, '')}/fonts/${fileName}`;
    const absDest = assertPathInsideProject(cwd, relDest);
    if (!dryRun) {
      const buf = await fetchBinary(registryBase, safeFont);
      mkdirSync(dirname(absDest), { recursive: true });
      writeFileSync(absDest, buf);
    }
    written.push(relDest);
  }
  return written;
}

function appendAggregatedCss(
  cwd: string,
  config: MasitasConfig,
  relCssPath: string,
  dryRun: boolean,
) {
  const bundleRel = `${config.paths.styles.replace(/\/+$/, '')}/components.css`;
  const bundleAbs = assertPathInsideProject(cwd, bundleRel);
  const relImport = (() => {
    const fromParts = bundleRel.split('/').slice(0, -1);
    const toParts = relCssPath.split('/');
    let common = 0;
    while (
      common < fromParts.length &&
      common < toParts.length &&
      fromParts[common] === toParts[common]
    ) {
      common += 1;
    }
    const ups = Array(fromParts.length - common).fill('..');
    const rest = toParts.slice(common);
    const joined = [...ups, ...rest].join('/');
    return joined.startsWith('.') ? joined : `./${joined}`;
  })();
  const line = `@import '${relImport}';\n`;
  if (dryRun) return;
  mkdirSync(dirname(bundleAbs), { recursive: true });
  const current = existsSync(bundleAbs) ? readFileSync(bundleAbs, 'utf8') : '';
  if (!current.includes(line.trim())) {
    writeFileSync(bundleAbs, current + line);
  }
}

function readPackageVersion(): string {
  try {
    const here = dirname(fileURLToPath(import.meta.url));
    const pkgPath = resolve(here, '../../package.json');
    if (existsSync(pkgPath)) {
      return (JSON.parse(readFileSync(pkgPath, 'utf8')) as { version: string }).version;
    }
  } catch {
    // fallback
  }
  return '0.0.0';
}

function printHelp(io: CliIo) {
  io.out(`MasitasUI CLI (@masitasia/ui) — Componentes React con identidad Pixel Art

Uso:
  npx @masitasia/ui init [opciones]
  npx @masitasia/ui add <componente...> [opciones]
  npx @masitasia/ui add --all [--category <categoria>]
  npx @masitasia/ui add --block <bloque>
  npx @masitasia/ui block list [--json]
  npx @masitasia/ui block add <bloque...> [opciones]
  npx @masitasia/ui theme [--preset <id>] [--px <2|3|4>] [--corners <sharp|pixel|pixel-lg|pixel-xl|pill|circle>]
  npx @masitasia/ui theme --list
  npx @masitasia/ui update <componente...> | --all [opciones]
  npx @masitasia/ui remove <componente...> [--force] [--dry-run]
  npx @masitasia/ui doctor [--cwd <ruta>] [--registry <url|dir>]
  npx @masitasia/ui list [--category <categoria>] [--json]
  npx @masitasia/ui diff [componente]

Opciones comunes:
  --cwd <ruta>          Directorio del proyecto destino (por defecto: actual)
  --registry <url|dir>  URL o carpeta local del registry
  --version <ver>       Snapshot de versión del registry (por defecto: v1)
  --yes, -y             Aceptar confirmaciones sin preguntar
  --overwrite, --force  Sobrescribir archivos modificados o forzar eliminación
  --strategy <modo>     Resolución de conflictos en update: overwrite | keep | side-by-side
  --dry-run             Mostrar qué haría sin escribir ni borrar archivos
  --ts / --js           Forzar TypeScript o JavaScript en init
  --no-css-auto-import  Concentrar CSS en styles/components.css en init
  --skip-install        Omitir npm/pnpm/yarn/bun install de dependencias externas
  --preset <id>         Preset de color para \`theme\` (masitas | arcade | menta | gameboy)
  --px <n>              Tamaño de píxel base (1..6) para \`theme\`
  --corners <estilo>    Estilo de esquinas para \`theme\` (sharp | pixel | pixel-lg | pixel-xl | pill | circle)
  --block <nombre>      Instalar un bloque/template desde \`add\`
`);
}

export async function runCli(argv = process.argv.slice(2), io: CliIo = defaultIo): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      help: { type: 'boolean', short: 'h', default: false },
      'show-version': { type: 'boolean', short: 'v', default: false },
      cwd: { type: 'string' },
      registry: { type: 'string' },
      version: { type: 'string' },
      category: { type: 'string', short: 'c' },
      all: { type: 'boolean', default: false },
      yes: { type: 'boolean', short: 'y', default: false },
      overwrite: { type: 'boolean', default: false },
      force: { type: 'boolean', short: 'f', default: false },
      strategy: { type: 'string' },
      'dry-run': { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
      ts: { type: 'boolean', default: false },
      js: { type: 'boolean', default: false },
      'no-css-auto-import': { type: 'boolean', default: false },
      'skip-install': { type: 'boolean', default: false },
      preset: { type: 'string' },
      px: { type: 'string' },
      corners: { type: 'string' },
      list: { type: 'boolean', default: false },
      block: { type: 'string' },
    },
  });

  if (values['show-version']) {
    io.out(readPackageVersion());
    return 0;
  }

  const command = positionals[0];
  if (values.help || !command) {
    printHelp(io);
    return 0;
  }

  const cwd = resolve(values.cwd ?? process.cwd());
  const channel = values.version ?? DEFAULT_CHANNEL;
  const dryRun = Boolean(values['dry-run']);
  const envRegistry = process.env.MASITAS_REGISTRY;

  try {
    if (command === 'init') {
      const registryBase = values.registry ?? envRegistry ?? DEFAULT_REGISTRY_URL;
      const prefix = detectRootPrefix(cwd);
      const language: 'tsx' | 'jsx' = values.js ? 'jsx' : values.ts ? 'tsx' : detectLanguage(cwd);
      const autoImport = !values['no-css-auto-import'];

      const configPath = join(cwd, CONFIG_FILE);
      if (existsSync(configPath) && !values.overwrite) {
        const proceed = await confirmPrompt(
          `${CONFIG_FILE} ya existe. ¿Deseás reinicializarlo?`,
          Boolean(values.yes),
        );
        if (!proceed) {
          io.out('Operación cancelada.');
          return 0;
        }
      }

      const schemaUrl = /^https?:\/\//i.test(registryBase)
        ? `${registryBase.replace(/\/+$/, '')}/schema.json`
        : './masitas.schema.json';

      const config: MasitasConfig = {
        $schema: schemaUrl,
        language,
        paths: {
          components: `${prefix}${DEFAULT_PATHS.components}`,
          lib: `${prefix}${DEFAULT_PATHS.lib}`,
          styles: `${prefix}${DEFAULT_PATHS.styles}`,
        },
        css: { autoImport },
        registry: registryBase,
        installed: {},
      };

      const index = await fetchRegistryIndex(registryBase, channel);
      const tokensManifest = await fetchRegistryItem(registryBase, 'tokens', channel);
      const tokenFile = tokensManifest.files[0]!;
      const tokenRel = resolveTargetPath('tokens', tokenFile, config);
      const tokenAbs = assertPathInsideProject(cwd, tokenRel);

      if (!dryRun) {
        mkdirSync(dirname(tokenAbs), { recursive: true });
        writeFileSync(tokenAbs, tokenFile.content);
      }
      await installFontAssets(cwd, config, index, registryBase, dryRun);

      config.installed.tokens = {
        version: tokensManifest.version,
        hash: tokensManifest.hash,
        localHash: hashStrings([tokenFile.content]),
        files: [tokenRel],
      };

      if (!dryRun) writeConfig(cwd, config);

      const framework = detectFramework(cwd);
      io.out(`✔ Proyecto inicializado (${language.toUpperCase()}, ${framework}) en ${CONFIG_FILE}`);
      io.out(`✔ Tokens y tipografía pixel instalados en ${tokenRel}`);
      if (framework === 'nextjs') {
        io.out(
          `\nNext.js detectado: importá las variables en tu layout raíz (app/layout.tsx):\n  import '../${tokenRel.replace(/^src\//, '')}';\nTodos los componentes interactivos ya incluyen 'use client'.`,
        );
      } else {
        io.out(
          `\nImportá las variables una vez en tu entrada principal:\n  import './${tokenRel.replace(/^src\//, '')}';`,
        );
      }
      return 0;
    }

    if (command === 'list') {
      const existing = existsSync(join(cwd, CONFIG_FILE)) ? readConfig(cwd) : null;
      const registryBase =
        values.registry ?? envRegistry ?? existing?.registry ?? DEFAULT_REGISTRY_URL;
      const index = await fetchRegistryIndex(registryBase, channel);
      const items = index.items.filter(
        (i) => i.kind === 'component' && (!values.category || i.category === values.category),
      );

      if (values.json) {
        io.out(JSON.stringify(items, null, 2));
        return 0;
      }

      const byCat = new Map<string, typeof items>();
      for (const item of items) {
        const cat = item.category ?? 'otros';
        const list = byCat.get(cat) ?? [];
        list.push(item);
        byCat.set(cat, list);
      }

      io.out(`MasitasUI Registry (${index.version}) — ${items.length} componentes\n`);
      for (const [cat, group] of byCat) {
        const label = index.categories[cat] ?? cat;
        io.out(`■ ${label} (${cat})`);
        for (const item of group) {
          const mark = existing?.installed[item.name] ? ' [instalado]' : '';
          io.out(`  - ${item.name.padEnd(20)} ${item.description}${mark}`);
        }
        io.out('');
      }
      return 0;
    }

    const installBlockNames = async (blockNames: string[]): Promise<number> => {
      const config = readConfig(cwd);
      const registryBase = values.registry ?? envRegistry ?? config.registry;
      const blocksToInstall: CliBlockDefinition[] = [];
      for (const rawName of blockNames) {
        const safeName = validateItemName(rawName);
        const def = findCliBlock(safeName);
        if (!def) {
          io.err(
            `Bloque desconocido "${safeName}". Disponibles: ${CLI_BLOCKS.map((b) => b.name).join(', ')}.`,
          );
          return 1;
        }
        blocksToInstall.push(def);
      }

      const requiredComponents = [
        ...new Set(blocksToInstall.flatMap((b) => b.components)),
      ];
      const index = await fetchRegistryIndex(registryBase, channel);
      const plan = await resolveInstallGraph(requiredComponents, registryBase, channel);
      const npmDeps = new Set<string>();
      let installedCompCount = 0;

      for (const manifest of plan) {
        const prev = config.installed[manifest.name];
        if (prev && prev.hash === manifest.hash && !values.overwrite) {
          const allExist = prev.files.every((f) => existsSync(join(cwd, ...f.split('/'))));
          if (allExist) continue;
        }
        if (manifest.name === 'tokens') {
          await installFontAssets(cwd, config, index, registryBase, dryRun);
        }

        const writtenFiles: string[] = [];
        const writtenContents: string[] = [];
        for (const file of manifest.files) {
          const relTarget = resolveTargetPath(manifest.name, file, config);
          const absTarget = assertPathInsideProject(cwd, relTarget);
          const rawSource =
            config.language === 'jsx' && file.contentJs ? file.contentJs : file.content;
          const finalContent =
            file.type === 'style' ? rawSource : rewriteSourceImports(rawSource, relTarget, config);
          if (!dryRun) {
            mkdirSync(dirname(absTarget), { recursive: true });
            writeFileSync(absTarget, finalContent);
          }
          if (
            file.type === 'style' &&
            manifest.name !== 'tokens' &&
            config.css?.autoImport === false
          ) {
            appendAggregatedCss(cwd, config, relTarget, dryRun);
          }
          writtenFiles.push(relTarget);
          writtenContents.push(finalContent);
        }
        for (const dep of manifest.dependencies) npmDeps.add(dep);
        config.installed[manifest.name] = {
          version: manifest.version,
          hash: manifest.hash,
          localHash: hashStrings(writtenContents),
          files: writtenFiles,
        };
        installedCompCount += 1;
        io.out(`✔ ${manifest.name} → ${writtenFiles.join(', ')}`);
      }

      const ext = config.language === 'jsx' ? 'jsx' : 'tsx';
      const compBase = config.paths.components.replace(/\/+$/, '');
      for (const block of blocksToInstall) {
        const relBlock = `${compBase}/blocks/${block.fileBaseName}.${ext}`;
        const absBlock = assertPathInsideProject(cwd, relBlock);
        if (existsSync(absBlock) && !values.overwrite) {
          const ok = await confirmPrompt(
            `El bloque ${relBlock} ya existe. ¿Sobrescribir?`,
            Boolean(values.yes),
          );
          if (!ok) {
            io.out(`• ${block.name} omitido.`);
            continue;
          }
        }
        const source = block.renderSource(config.language);
        if (!dryRun) {
          mkdirSync(dirname(absBlock), { recursive: true });
          writeFileSync(absBlock, source);
        }
        io.out(`✔ Bloque ${block.name} → ${relBlock}${dryRun ? ' (dry-run)' : ''}`);
      }

      if (!dryRun) writeConfig(cwd, config);
      if (npmDeps.size > 0 && !dryRun && !values['skip-install']) {
        const ok = installExternalDependencies(cwd, npmDeps, io);
        if (!ok) {
          io.err('Falló la instalación automática de dependencias npm.');
          return 1;
        }
      }

      io.out(
        `\nResumen block: ${blocksToInstall.length} bloque(s) y ${installedCompCount} componente(s) instalados${dryRun ? ' (dry-run)' : ''}.`,
      );
      return 0;
    };

    if (command === 'theme') {
      if (values.list) {
        io.out('Presets de tema disponibles en MasitasUI:\n');
        for (const p of CLI_THEME_PRESETS) {
          io.out(
            `  - ${p.id.padEnd(10)} ${p.label} (px: ${p.px}px, primary: ${p.primary[0]} / ${p.primary[1]})`,
          );
        }
        return 0;
      }

      const config = readConfig(cwd);
      let presetId = values.preset;
      let pxRaw = values.px;
      let cornersRaw = values.corners;

      if (!presetId && process.stdin.isTTY && !values.yes) {
        const rl = createInterface({ input: process.stdin, output: process.stdout });
        try {
          io.out('Presets disponibles:');
          CLI_THEME_PRESETS.forEach((p, idx) => {
            io.out(`  ${idx + 1}. ${p.id} — ${p.label}`);
          });
          const pAns = (await rl.question('Elegí preset (por defecto: masitas): ')).trim();
          const num = Number(pAns);
          if (Number.isInteger(num) && num >= 1 && num <= CLI_THEME_PRESETS.length) {
            presetId = CLI_THEME_PRESETS[num - 1]!.id;
          } else {
            presetId = pAns || 'masitas';
          }
          if (!pxRaw) {
            pxRaw = (await rl.question('Tamaño de píxel base --ms-px [2/3/4] (por defecto: preset): ')).trim();
          }
          if (!cornersRaw) {
            cornersRaw = (
              await rl.question(
                'Estilo de esquinas [sharp/pixel/pixel-lg/pixel-xl/pill/circle] (por defecto: pixel): ',
              )
            ).trim();
          }
        } finally {
          rl.close();
        }
      }

      const preset = findThemePreset(presetId ?? 'masitas');
      if (!preset) {
        io.err(
          `Preset desconocido "${presetId}". Disponibles: ${CLI_THEME_PRESETS.map((p) => p.id).join(', ')}.`,
        );
        return 1;
      }

      const parsedPx = pxRaw ? Number(pxRaw) : preset.px;
      if (!Number.isFinite(parsedPx) || parsedPx < 1 || parsedPx > 6) {
        io.err(`Valor inválido para --px ("${pxRaw}"). Usá un entero entre 1 y 6.`);
        return 1;
      }

      const cornersValue: ThemeCorners = cornersRaw
        ? isValidCorners(cornersRaw)
          ? cornersRaw
          : (() => {
              throw new Error(
                `Estilo de esquinas inválido "${cornersRaw}". Usá: sharp, pixel, pixel-lg, pixel-xl, pill o circle.`,
              );
            })()
        : 'pixel';

      const cssContent = buildThemeOverrideCss({
        preset,
        px: Math.round(parsedPx),
        corners: cornersValue,
      });

      const relDest = `${config.paths.styles.replace(/\/+$/, '')}/tokens.override.css`;
      const absDest = assertPathInsideProject(cwd, relDest);
      if (!dryRun) {
        mkdirSync(dirname(absDest), { recursive: true });
        writeFileSync(absDest, cssContent);
      }

      io.out(
        `✔ Tema "${preset.id}" (px: ${Math.round(parsedPx)}px, corners: ${cornersValue}) escrito en ${relDest}${dryRun ? ' (dry-run)' : ''}`,
      );
      io.out(
        `\nImportalo justo después de tokens.css:\n  import './${relDest.replace(/^src\//, '')}';`,
      );
      return 0;
    }

    if (command === 'block') {
      const sub = positionals[1];
      if (!sub || sub === 'list') {
        if (values.json) {
          io.out(
            JSON.stringify(
              CLI_BLOCKS.map(({ name, title, category, description, components }) => ({
                name,
                title,
                category,
                description,
                components,
              })),
              null,
              2,
            ),
          );
          return 0;
        }
        io.out(`MasitasUI Blocks — ${CLI_BLOCKS.length} templates instalables\n`);
        for (const b of CLI_BLOCKS) {
          io.out(`■ ${b.name.padEnd(18)} ${b.title} [${b.category}]`);
          io.out(`  ${b.description}`);
          io.out(`  Componentes: ${b.components.join(', ')}\n`);
        }
        return 0;
      }

      if (sub === 'add') {
        const names = positionals.slice(2);
        if (names.length === 0) {
          io.err(
            `Indicá al menos un bloque. Disponibles: ${CLI_BLOCKS.map((b) => b.name).join(', ')}.`,
          );
          return 1;
        }
        return await installBlockNames(names);
      }

      io.err(`Subcomando desconocido para block: "${sub}". Usá: block list | block add <nombre>.`);
      return 1;
    }

    if (command === 'add') {
      if (values.block) {
        return await installBlockNames([values.block]);
      }
      const config = readConfig(cwd);
      const registryBase = values.registry ?? envRegistry ?? config.registry;
      const index = await fetchRegistryIndex(registryBase, channel);

      let targetNames = positionals.slice(1);
      if (values.all || values.category) {
        targetNames = index.items
          .filter(
            (i) => i.kind === 'component' && (!values.category || i.category === values.category),
          )
          .map((i) => i.name);
      }

      if (targetNames.length === 0) {
        io.err('Indicá al menos un componente o usá --all / --category <cat>.');
        return 1;
      }

      const plan = await resolveInstallGraph(targetNames, registryBase, channel);
      const npmDeps = new Set<string>();
      let installedCount = 0;
      let skippedCount = 0;

      for (const manifest of plan) {
        const prev = config.installed[manifest.name];
        if (prev && prev.hash === manifest.hash && !values.overwrite) {
          const allExist = prev.files.every((f) => existsSync(join(cwd, ...f.split('/'))));
          if (allExist) {
            skippedCount += 1;
            continue;
          }
        }

        if (manifest.name === 'tokens') {
          await installFontAssets(cwd, config, index, registryBase, dryRun);
        }

        const writtenFiles: string[] = [];
        const writtenContents: string[] = [];
        let aborted = false;

        for (const file of manifest.files) {
          const relTarget = resolveTargetPath(manifest.name, file, config);
          const absTarget = assertPathInsideProject(cwd, relTarget);

          if (existsSync(absTarget) && !values.overwrite && prev) {
            const ok = await confirmPrompt(
              `El archivo ${relTarget} ya existe. ¿Sobrescribir?`,
              Boolean(values.yes),
            );
            if (!ok) {
              aborted = true;
              break;
            }
          }

          const rawSource =
            config.language === 'jsx' && file.contentJs ? file.contentJs : file.content;
          const finalContent =
            file.type === 'style' ? rawSource : rewriteSourceImports(rawSource, relTarget, config);

          if (!dryRun) {
            mkdirSync(dirname(absTarget), { recursive: true });
            writeFileSync(absTarget, finalContent);
          }

          if (
            file.type === 'style' &&
            manifest.name !== 'tokens' &&
            config.css?.autoImport === false
          ) {
            appendAggregatedCss(cwd, config, relTarget, dryRun);
          }

          writtenFiles.push(relTarget);
          writtenContents.push(finalContent);
        }

        if (aborted) {
          skippedCount += 1;
          continue;
        }

        for (const dep of manifest.dependencies) npmDeps.add(dep);

        config.installed[manifest.name] = {
          version: manifest.version,
          hash: manifest.hash,
          localHash: hashStrings(writtenContents),
          files: writtenFiles,
        };
        installedCount += 1;
        io.out(`✔ ${manifest.name} → ${writtenFiles.join(', ')}`);
      }

      if (!dryRun) writeConfig(cwd, config);

      if (npmDeps.size > 0 && !dryRun && !values['skip-install']) {
        const ok = installExternalDependencies(cwd, npmDeps, io);
        if (!ok) {
          io.err('Falló la instalación automática de dependencias npm.');
          return 1;
        }
      }

      io.out(
        `\nResumen: ${installedCount} instalado(s), ${skippedCount} ya al día${dryRun ? ' (dry-run)' : ''}.`,
      );
      return 0;
    }

    if (command === 'diff') {
      const config = readConfig(cwd);
      const registryBase = values.registry ?? envRegistry ?? config.registry;
      const filterName = positionals[1];
      const names = filterName ? [filterName] : Object.keys(config.installed);

      if (names.length === 0) {
        io.out('No hay items registrados en masitas.json.');
        return 0;
      }

      for (const name of names) {
        const safeName = validateItemName(name);
        const entry = config.installed[safeName];
        if (!entry) {
          io.err(`"${safeName}" no figura como instalado en masitas.json.`);
          return 1;
        }
        const remote = await fetchRegistryItem(registryBase, safeName, channel);
        const currentContents: string[] = [];
        let missing = false;
        for (const rel of entry.files) {
          const abs = assertPathInsideProject(cwd, rel);
          if (!existsSync(abs)) {
            missing = true;
            break;
          }
          currentContents.push(readFileSync(abs, 'utf8'));
        }
        const diskHash = missing ? 'missing' : hashStrings(currentContents);
        const locallyEdited = diskHash !== entry.localHash;
        const upstreamChanged = remote.hash !== entry.hash;

        const status = missing
          ? 'archivos faltantes'
          : !locallyEdited && !upstreamChanged
            ? 'sin cambios'
            : [
                locallyEdited ? 'modificado localmente' : null,
                upstreamChanged ? `nueva versión en registry (${remote.version})` : null,
              ]
                .filter(Boolean)
                .join(' + ');

        io.out(`• ${name.padEnd(20)} ${status}`);
      }
      return 0;
    }

    if (command === 'update') {
      const config = readConfig(cwd);
      const registryBase = values.registry ?? envRegistry ?? config.registry;
      const force = Boolean(values.force || values.overwrite);
      const strategy = values.strategy;
      if (strategy && !['overwrite', 'keep', 'side-by-side'].includes(strategy)) {
        io.err(`Estrategia inválida "${strategy}". Usá: overwrite, keep o side-by-side.`);
        return 1;
      }

      const targetNames = values.all
        ? Object.keys(config.installed)
        : positionals.slice(1).map((n) => validateItemName(n));

      if (targetNames.length === 0) {
        io.err('Indicá al menos un componente o usá `update --all`.');
        return 1;
      }

      for (const name of targetNames) {
        if (!config.installed[name]) {
          io.err(`"${name}" no figura como instalado en masitas.json.`);
          return 1;
        }
      }

      const index = await fetchRegistryIndex(registryBase, channel);
      const npmDeps = new Set<string>();
      let updatedCount = 0;
      let keptCount = 0;
      let upToDateCount = 0;

      for (const name of targetNames) {
        const prev = config.installed[name]!;
        const manifest = await fetchRegistryItem(registryBase, name, channel);

        const currentDiskContents: string[] = [];
        let missingOnDisk = false;
        for (const rel of prev.files) {
          const abs = assertPathInsideProject(cwd, rel);
          if (!existsSync(abs)) {
            missingOnDisk = true;
            break;
          }
          currentDiskContents.push(readFileSync(abs, 'utf8'));
        }

        const diskHash = missingOnDisk ? 'missing' : hashStrings(currentDiskContents);
        const locallyEdited = !missingOnDisk && diskHash !== prev.localHash;
        const upstreamChanged = manifest.hash !== prev.hash;

        if (!upstreamChanged && !missingOnDisk && !force) {
          upToDateCount += 1;
          io.out(`• ${name.padEnd(20)} ya está actualizado (${manifest.version})`);
          continue;
        }

        if (manifest.name === 'tokens') {
          await installFontAssets(cwd, config, index, registryBase, dryRun);
        }

        const nextFiles: string[] = [];
        const nextContents: string[] = [];
        let itemHadConflictKept = false;

        for (const file of manifest.files) {
          const relTarget = resolveTargetPath(manifest.name, file, config);
          const absTarget = assertPathInsideProject(cwd, relTarget);
          const rawSource =
            config.language === 'jsx' && file.contentJs ? file.contentJs : file.content;
          const finalContent =
            file.type === 'style' ? rawSource : rewriteSourceImports(rawSource, relTarget, config);

          const existingContent = existsSync(absTarget) ? readFileSync(absTarget, 'utf8') : null;

          if (existingContent !== null && existingContent !== finalContent) {
            const diffPreview = formatLineDiff(existingContent, finalContent);
            if (diffPreview) {
              io.out(`\n--- Cambios en ${relTarget} (${prev.version} → ${manifest.version}) ---`);
              io.out(diffPreview);
            }
          }

          if (locallyEdited && existingContent !== null && existingContent !== finalContent) {
            const decision = await resolveConflictPrompt(relTarget, strategy, force);
            if (decision === 'keep') {
              io.out(
                `⚠ ${relTarget}: modificado localmente, se conserva tu versión (usá --force o --strategy=overwrite|side-by-side).`,
              );
              itemHadConflictKept = true;
              nextFiles.push(relTarget);
              nextContents.push(existingContent);
              continue;
            }
            if (decision === 'side-by-side') {
              const sideRel = `${relTarget}.masitas-new`;
              const sideAbs = assertPathInsideProject(cwd, sideRel);
              if (!dryRun) {
                mkdirSync(dirname(sideAbs), { recursive: true });
                writeFileSync(sideAbs, finalContent);
              }
              io.out(`✔ ${sideRel} creado para revisión manual (se conservó ${relTarget}).`);
              itemHadConflictKept = true;
              nextFiles.push(relTarget);
              nextContents.push(existingContent);
              continue;
            }
          }

          if (!dryRun) {
            mkdirSync(dirname(absTarget), { recursive: true });
            writeFileSync(absTarget, finalContent);
          }
          nextFiles.push(relTarget);
          nextContents.push(finalContent);
        }

        for (const dep of manifest.dependencies) npmDeps.add(dep);

        if (itemHadConflictKept) {
          keptCount += 1;
        } else {
          config.installed[name] = {
            version: manifest.version,
            hash: manifest.hash,
            localHash: hashStrings(nextContents),
            files: nextFiles,
          };
          updatedCount += 1;
          io.out(
            `✔ ${name} actualizado (${prev.version} → ${manifest.version})${dryRun ? ' (dry-run)' : ''}`,
          );
        }
      }

      if (!dryRun) writeConfig(cwd, config);

      if (npmDeps.size > 0 && !dryRun && !values['skip-install']) {
        const ok = installExternalDependencies(cwd, npmDeps, io);
        if (!ok) {
          io.err('Falló la instalación de dependencias externas.');
          return 1;
        }
      }

      io.out(
        `\nResumen update: ${updatedCount} actualizado(s), ${upToDateCount} al día, ${keptCount} con cambios locales preservados${dryRun ? ' (dry-run)' : ''}.`,
      );
      return 0;
    }

    if (command === 'remove') {
      const config = readConfig(cwd);
      const registryBase = values.registry ?? envRegistry ?? config.registry;
      const force = Boolean(values.force || values.overwrite);
      const targetNames = positionals.slice(1).map((n) => validateItemName(n));

      if (targetNames.length === 0) {
        io.err(
          'Indicá al menos un componente para eliminar. Ejemplo: npx @masitasia/ui remove button',
        );
        return 1;
      }

      for (const name of targetNames) {
        if (!config.installed[name]) {
          io.err(`"${name}" no está instalado en masitas.json.`);
          return 1;
        }
      }

      // Verificar si otros ítems instalados dependen de los que se quieren borrar
      const targetSet = new Set(targetNames);
      let index: RegistryIndex | null = null;
      try {
        index = await fetchRegistryIndex(registryBase, channel);
      } catch {
        // Si no hay red, continuamos sin bloquear si --force está activo
      }

      if (index && !force) {
        const byName = new Map(index.items.map((i) => [i.name, i]));
        const blockers: string[] = [];
        for (const installedName of Object.keys(config.installed)) {
          if (targetSet.has(installedName)) continue;
          const meta = byName.get(installedName);
          if (!meta) continue;
          for (const dep of meta.registryDependencies) {
            if (targetSet.has(dep)) {
              blockers.push(`${installedName} depende de ${dep}`);
            }
          }
        }
        if (blockers.length > 0) {
          io.err(
            `No se puede eliminar de forma segura porque otros ítems instalados lo requieren:\n  - ${blockers.join('\n  - ')}\nUsá --force para eliminarlo igualmente.`,
          );
          return 1;
        }
      }

      let removedFiles = 0;
      for (const name of targetNames) {
        const entry = config.installed[name]!;
        for (const rel of entry.files) {
          const abs = assertPathInsideProject(cwd, rel);
          if (existsSync(abs)) {
            if (!dryRun) {
              unlinkSync(abs);
              cleanupEmptyDir(cwd, dirname(abs));
            }
            removedFiles += 1;
          }
          if (rel.endsWith('.css') && config.css?.autoImport === false) {
            removeAggregatedCss(cwd, config, rel, dryRun);
          }
        }
        delete config.installed[name];
        io.out(
          `✔ ${name} eliminado (${entry.files.length} archivo(s))${dryRun ? ' (dry-run)' : ''}`,
        );
      }

      if (!dryRun) writeConfig(cwd, config);
      io.out(
        `\nResumen remove: ${targetNames.length} ítem(s), ${removedFiles} archivo(s) borrados${dryRun ? ' (dry-run)' : ''}.`,
      );
      return 0;
    }

    if (command === 'doctor') {
      let errors = 0;
      let warnings = 0;
      const reportOk = (msg: string) => io.out(`✔ ${msg}`);
      const reportWarn = (msg: string) => {
        warnings += 1;
        io.out(`⚠ ${msg}`);
      };
      const reportErr = (msg: string) => {
        errors += 1;
        io.err(`✖ ${msg}`);
      };

      const configPath = join(cwd, CONFIG_FILE);
      if (!existsSync(configPath)) {
        reportErr(`No se encontró ${CONFIG_FILE} en ${cwd}. Ejecutá: npx @masitasia/ui init`);
        return 1;
      }

      let config: MasitasConfig;
      try {
        config = readConfig(cwd);
        reportOk(`${CONFIG_FILE} válido y rutas seguras dentro del proyecto`);
      } catch (err) {
        reportErr(err instanceof Error ? err.message : String(err));
        return 1;
      }

      if (config.language === 'tsx' && !existsSync(join(cwd, 'tsconfig.json'))) {
        reportWarn('El proyecto usa language="tsx" pero no se encontró tsconfig.json.');
      } else {
        reportOk(`Lenguaje configurado: ${config.language.toUpperCase()}`);
      }

      const tokensPath = assertPathInsideProject(
        cwd,
        `${config.paths.styles.replace(/\/+$/, '')}/tokens.css`,
      );
      if (existsSync(tokensPath)) {
        reportOk(`tokens.css encontrado en ${config.paths.styles}/tokens.css`);
      } else {
        reportErr(`Falta tokens.css en ${config.paths.styles}/tokens.css`);
      }

      const fontsDir = assertPathInsideProject(
        cwd,
        `${config.paths.styles.replace(/\/+$/, '')}/fonts`,
      );
      if (existsSync(join(fontsDir, 'silkscreen-400.woff2'))) {
        reportOk('Fuentes pixel Silkscreen autoalojadas presentes');
      } else {
        reportWarn(`No se encontró silkscreen-400.woff2 en ${config.paths.styles}/fonts`);
      }

      const installedEntries = Object.entries(config.installed);
      let missingFilesCount = 0;
      let modifiedCount = 0;
      for (const [name, entry] of installedEntries) {
        const contents: string[] = [];
        let missing = false;
        for (const rel of entry.files) {
          const abs = assertPathInsideProject(cwd, rel);
          if (!existsSync(abs)) {
            missing = true;
            missingFilesCount += 1;
            reportErr(`Falta archivo de "${name}": ${rel}`);
          } else {
            contents.push(readFileSync(abs, 'utf8'));
          }
        }
        if (!missing && hashStrings(contents) !== entry.localHash) {
          modifiedCount += 1;
        }
      }

      if (missingFilesCount === 0) {
        reportOk(
          `Integridad de ${installedEntries.length} ítem(s) instalados verificada${modifiedCount > 0 ? ` (${modifiedCount} con ediciones locales)` : ''}`,
        );
      }

      const pkgPath = join(cwd, 'package.json');
      if (existsSync(pkgPath)) {
        try {
          const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as {
            dependencies?: Record<string, string>;
            devDependencies?: Record<string, string>;
          };
          const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
          if (!allDeps.react || !allDeps['react-dom']) {
            reportWarn('react o react-dom no figuran en package.json.');
          } else {
            reportOk(`React detectado en package.json (${allDeps.react})`);
          }
        } catch {
          reportWarn('No se pudo parsear package.json para verificar dependencias.');
        }
      } else {
        reportWarn('No se encontró package.json en el directorio raíz.');
      }

      const registryBase = values.registry ?? envRegistry ?? config.registry;
      try {
        const idx = await fetchRegistryIndex(registryBase, channel);
        reportOk(`Registry accesible (${idx.version}, ${idx.items.length} ítems)`);
      } catch (err) {
        reportErr(
          `No se pudo verificar el registry (${registryBase}): ${err instanceof Error ? err.message : String(err)}`,
        );
      }

      io.out(`\nDiagnóstico doctor: ${errors} error(es), ${warnings} advertencia(s).`);
      return errors === 0 ? 0 : 1;
    }

    io.err(`Comando desconocido: "${command}". Ejecutá npx masitasui --help.`);
    return 1;
  } catch (error) {
    io.err(`Error: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
}

const invokedDirectly = (() => {
  try {
    if (!process.argv[1]) return false;
    const normalize = (p: string) => {
      const real = existsSync(p) ? realpathSync(p) : resolve(p);
      return process.platform === 'win32' ? real.toLowerCase() : real;
    };
    return normalize(fileURLToPath(import.meta.url)) === normalize(process.argv[1]);
  } catch {
    return false;
  }
})();

if (invokedDirectly) {
  runCli().then((code) => {
    process.exitCode = code;
  });
}
