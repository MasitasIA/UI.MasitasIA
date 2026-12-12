#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { fetchBinary, fetchRegistryIndex, fetchRegistryItem } from './fetcher.js';
import { hashStrings, resolveTargetPath, rewriteSourceImports } from './rewrite.js';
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
    throw new Error(
      `No se encontró ${CONFIG_FILE} en ${cwd}. Ejecutá primero: npx masitasui init`,
    );
  }
  return JSON.parse(readFileSync(path, 'utf8')) as MasitasConfig;
}

function writeConfig(cwd: string, config: MasitasConfig): void {
  writeFileSync(join(cwd, CONFIG_FILE), `${JSON.stringify(config, null, 2)}\n`);
}

async function confirmPrompt(question: string, assumeYes: boolean): Promise<boolean> {
  if (assumeYes || !process.stdin.isTTY) return true;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = (await rl.question(`${question} (s/N): `)).trim().toLowerCase();
    return answer === 's' || answer === 'si' || answer === 'sí' || answer === 'y' || answer === 'yes';
  } finally {
    rl.close();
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
    const fileName = fontRel.split('/').pop()!;
    const relDest = `${config.paths.styles.replace(/\/+$/, '')}/fonts/${fileName}`;
    const absDest = join(cwd, ...relDest.split('/'));
    if (!dryRun) {
      const buf = await fetchBinary(registryBase, fontRel);
      mkdirSync(dirname(absDest), { recursive: true });
      writeFileSync(absDest, buf);
    }
    written.push(relDest);
  }
  return written;
}

function appendAggregatedCss(cwd: string, config: MasitasConfig, relCssPath: string, dryRun: boolean) {
  const bundleRel = `${config.paths.styles.replace(/\/+$/, '')}/components.css`;
  const bundleAbs = join(cwd, ...bundleRel.split('/'));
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
  npx @masitasia/ui list [--category <categoria>] [--json]
  npx @masitasia/ui diff [componente]

Opciones comunes:
  --cwd <ruta>          Directorio del proyecto destino (por defecto: actual)
  --registry <url|dir>  URL o carpeta local del registry
  --version <ver>       Snapshot de versión del registry (por defecto: v1)
  --yes, -y             Aceptar confirmaciones sin preguntar
  --overwrite           Sobrescribir archivos existentes
  --dry-run             Mostrar qué haría sin escribir archivos
  --ts / --js           Forzar TypeScript o JavaScript en init
  --no-css-auto-import  Concentrar CSS en styles/components.css en init
  --skip-install        Omitir npm/pnpm/yarn/bun install de dependencias externas
`);
}

export async function runCli(
  argv = process.argv.slice(2),
  io: CliIo = defaultIo,
): Promise<number> {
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
      'dry-run': { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
      ts: { type: 'boolean', default: false },
      js: { type: 'boolean', default: false },
      'no-css-auto-import': { type: 'boolean', default: false },
      'skip-install': { type: 'boolean', default: false },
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
      const language: 'tsx' | 'jsx' = values.js
        ? 'jsx'
        : values.ts
          ? 'tsx'
          : detectLanguage(cwd);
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
      const tokenAbs = join(cwd, ...tokenRel.split('/'));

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
        (i) =>
          i.kind === 'component' &&
          (!values.category || i.category === values.category),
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

    if (command === 'add') {
      const config = readConfig(cwd);
      const registryBase = values.registry ?? envRegistry ?? config.registry;
      const index = await fetchRegistryIndex(registryBase, channel);

      let targetNames = positionals.slice(1);
      if (values.all || values.category) {
        targetNames = index.items
          .filter(
            (i) =>
              i.kind === 'component' &&
              (!values.category || i.category === values.category),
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
          const absTarget = join(cwd, ...relTarget.split('/'));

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
            file.type === 'style'
              ? rawSource
              : rewriteSourceImports(rawSource, relTarget, config);

          if (!dryRun) {
            mkdirSync(dirname(absTarget), { recursive: true });
            writeFileSync(absTarget, finalContent);
          }

          if (file.type === 'style' && manifest.name !== 'tokens' && config.css?.autoImport === false) {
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
        const pm = detectPackageManager(cwd);
        const installArgs =
          pm === 'npm' ? ['install', ...npmDeps] : ['add', ...npmDeps];
        io.out(`Instalando dependencias externas con ${pm}: ${[...npmDeps].join(', ')}`);
        const res = spawnSync(pm, installArgs, {
          cwd,
          stdio: 'inherit',
          shell: process.platform === 'win32',
        });
        if (res.status !== 0) {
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
        const entry = config.installed[name];
        if (!entry) {
          io.err(`"${name}" no figura como instalado en masitas.json.`);
          return 1;
        }
        const remote = await fetchRegistryItem(registryBase, name, channel);
        const currentContents: string[] = [];
        let missing = false;
        for (const rel of entry.files) {
          const abs = join(cwd, ...rel.split('/'));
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

    io.err(`Comando desconocido: "${command}". Ejecutá npx masitasui --help.`);
    return 1;
  } catch (error) {
    io.err(`Error: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
}

const invokedDirectly = (() => {
  try {
    const self = resolve(fileURLToPath(import.meta.url));
    const entry = process.argv[1] ? resolve(process.argv[1]) : '';
    return self === entry;
  } catch {
    return false;
  }
})();

if (invokedDirectly) {
  runCli().then((code) => {
    process.exitCode = code;
  });
}
