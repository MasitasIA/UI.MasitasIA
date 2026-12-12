import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, extname, join, posix, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import * as prettier from 'prettier';
import { CATEGORIES, type Category, type ItemMeta } from '../../packages/masitasui/meta';
import { PKG, ROOT, SRC } from './paths';

export type RegistryItemKind = 'component' | 'lib' | 'style';

export interface RegistryFileEntry {
  /** Ruta canónica relativa a `src/` usando `/` (p. ej. `core/button/button.tsx` o `lib/cx.ts`). */
  path: string;
  /** Ruta equivalente en JavaScript (`core/button/button.jsx` o `lib/cx.js`), o igual para CSS. */
  pathJs: string;
  type: 'component' | 'lib' | 'style';
  content: string;
  contentJs?: string;
}

export interface ScannedExample {
  name: string;
  title: string;
  description?: string;
  path: string;
  code: string;
}

export interface ScannedItem {
  name: string;
  title: string;
  kind: RegistryItemKind;
  category?: Category;
  description: string;
  dir: string;
  entryRelPath?: string;
  files: RegistryFileEntry[];
  dependencies: string[];
  registryDependencies: string[];
  valueExports: string[];
  typeExports: string[];
  meta?: ItemMeta;
  examples: ScannedExample[];
  hash: string;
}

function toPosix(p: string): string {
  return p.split('\\').join('/');
}

function sha256(parts: string[]): string {
  const hash = createHash('sha256');
  for (const part of parts) hash.update(part);
  return `sha256-${hash.digest('hex').slice(0, 16)}`;
}

const PRETTIER_JS_OPTS: prettier.Options = {
  parser: 'babel',
  singleQuote: true,
  semi: true,
  trailingComma: 'all',
  printWidth: 100,
};

export async function transpileToCleanJs(code: string, filePath: string): Promise<string> {
  const isTsx = filePath.endsWith('.tsx');
  const result = ts.transpileModule(code, {
    fileName: basename(filePath),
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      jsx: isTsx ? ts.JsxEmit.Preserve : ts.JsxEmit.None,
      removeComments: false,
      verbatimModuleSyntax: false,
    },
  });
  return prettier.format(result.outputText, PRETTIER_JS_OPTS);
}

export interface ParsedModuleInfo {
  imports: string[];
  valueExports: string[];
  typeExports: string[];
}

export function analyzeModule(code: string, filePath: string): ParsedModuleInfo {
  const sf = ts.createSourceFile(
    filePath,
    code,
    ts.ScriptTarget.ES2022,
    true,
    filePath.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const imports: string[] = [];
  const valueExports = new Set<string>();
  const typeExports = new Set<string>();

  const hasExportModifier = (node: ts.Node): boolean =>
    ts.canHaveModifiers(node) &&
    (ts.getModifiers(node)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) ?? false);

  for (const stmt of sf.statements) {
    if (ts.isImportDeclaration(stmt) && ts.isStringLiteral(stmt.moduleSpecifier)) {
      // Ignoramos `import type` para dependencias de runtime cuando sea paquete o lib de solo tipos?
      // En modo TS del CLI los archivos también necesitan los módulos de tipos si son del registry,
      // así que conservamos todos los imports relativos al registry.
      imports.push(stmt.moduleSpecifier.text);
    } else if (ts.isExportDeclaration(stmt)) {
      if (stmt.moduleSpecifier && ts.isStringLiteral(stmt.moduleSpecifier)) {
        imports.push(stmt.moduleSpecifier.text);
      }
      if (stmt.exportClause && ts.isNamedExports(stmt.exportClause)) {
        for (const el of stmt.exportClause.elements) {
          const exportedName = el.name.text;
          if (stmt.isTypeOnly || el.isTypeOnly) typeExports.add(exportedName);
          else valueExports.add(exportedName);
        }
      }
    } else if (hasExportModifier(stmt)) {
      if (ts.isFunctionDeclaration(stmt) && stmt.name) {
        valueExports.add(stmt.name.text);
      } else if (ts.isClassDeclaration(stmt) && stmt.name) {
        valueExports.add(stmt.name.text);
      } else if (ts.isVariableStatement(stmt)) {
        for (const decl of stmt.declarationList.declarations) {
          if (ts.isIdentifier(decl.name)) valueExports.add(decl.name.text);
        }
      } else if (ts.isInterfaceDeclaration(stmt)) {
        typeExports.add(stmt.name.text);
      } else if (ts.isTypeAliasDeclaration(stmt)) {
        typeExports.add(stmt.name.text);
      } else if (ts.isEnumDeclaration(stmt)) {
        valueExports.add(stmt.name.text);
      }
    }
  }

  return {
    imports,
    valueExports: [...valueExports],
    typeExports: [...typeExports],
  };
}

function resolvePackageVersionMap(): Record<string, string> {
  const rootPkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  const libPkg = JSON.parse(readFileSync(join(PKG, 'package.json'), 'utf8')) as {
    dependencies?: Record<string, string>;
    peerDependencies?: Record<string, string>;
  };
  return {
    ...rootPkg.devDependencies,
    ...rootPkg.dependencies,
    ...libPkg.dependencies,
  };
}

function packageNameFromSpecifier(spec: string): string {
  if (spec.startsWith('@')) {
    const [scope, name] = spec.split('/');
    return `${scope}/${name}`;
  }
  return spec.split('/')[0] ?? spec;
}

const IGNORED_EXTERNAL_PKGS = new Set(['react', 'react-dom']);

export function getPackageVersion(): string {
  const libPkg = JSON.parse(readFileSync(join(PKG, 'package.json'), 'utf8')) as {
    version: string;
  };
  return libPkg.version;
}

export async function scanRegistry(options: { includeJs?: boolean } = {}): Promise<ScannedItem[]> {
  const { includeJs = true } = options;
  const pkgVersions = resolvePackageVersionMap();
  const items: ScannedItem[] = [];

  // 1. Item base de estilos: tokens.css
  const tokensPath = join(SRC, 'styles', 'tokens.css');
  const tokensContent = readFileSync(tokensPath, 'utf8');
  items.push({
    name: 'tokens',
    title: 'Design Tokens',
    kind: 'style',
    description: 'Variables CSS (--ms-*) y tipografía pixel autoalojada sin estilos globales.',
    dir: join(SRC, 'styles'),
    files: [
      {
        path: 'styles/tokens.css',
        pathJs: 'styles/tokens.css',
        type: 'style',
        content: tokensContent,
      },
    ],
    dependencies: [],
    registryDependencies: [],
    valueExports: [],
    typeExports: [],
    examples: [],
    hash: sha256([tokensContent]),
  });

  // 2. Utilidades compartidas en src/lib/*
  const libDir = join(SRC, 'lib');
  const libEntries = existsSync(libDir)
    ? readdirSync(libDir)
        .filter((f) => /\.(ts|tsx)$/.test(f) && !f.endsWith('.test.ts') && !f.endsWith('.test.tsx'))
        .sort()
    : [];

  // Mapa rápido ruta absoluta sin extensión -> nombre del item
  const modulePathToItem = new Map<string, string>();
  for (const file of libEntries) {
    const ext = extname(file);
    const name = basename(file, ext);
    modulePathToItem.set(toPosix(join(libDir, name)), name);
  }

  // Descubrimos también todas las carpetas de componentes antes de resolver dependencias
  const componentMetas: Array<{ category: Category; dir: string; meta: ItemMeta }> = [];
  for (const category of CATEGORIES) {
    const catDir = join(SRC, category);
    if (!existsSync(catDir)) continue;
    for (const entry of readdirSync(catDir).sort()) {
      const itemDir = join(catDir, entry);
      if (!statSync(itemDir).isDirectory()) continue;
      const metaFile = join(itemDir, `${entry}.meta.ts`);
      if (!existsSync(metaFile)) continue;
      const mod = (await import(pathToFileURL(metaFile).href)) as { default: ItemMeta };
      const meta = mod.default;
      componentMetas.push({ category, dir: itemDir, meta });
      for (const f of meta.files) {
        if (/\.(ts|tsx)$/.test(f)) {
          const noExt = f.replace(/\.(ts|tsx)$/, '');
          modulePathToItem.set(toPosix(join(itemDir, noExt)), meta.name);
        }
      }
    }
  }

  const collectDeps = (
    selfName: string,
    fileAbsPath: string,
    imports: string[],
    hasCss: boolean,
  ): { dependencies: string[]; registryDependencies: string[] } => {
    const deps = new Set<string>();
    const regDeps = new Set<string>();
    if (hasCss && selfName !== 'tokens') regDeps.add('tokens');

    for (const spec of imports) {
      if (spec.endsWith('.css')) continue;
      if (spec.startsWith('.')) {
        const resolved = toPosix(resolve(dirname(fileAbsPath), spec));
        const targetItem = modulePathToItem.get(resolved);
        if (targetItem && targetItem !== selfName) {
          regDeps.add(targetItem);
        }
      } else if (!spec.startsWith('node:')) {
        const pkgName = packageNameFromSpecifier(spec);
        if (!IGNORED_EXTERNAL_PKGS.has(pkgName)) {
          const ver = pkgVersions[pkgName];
          deps.add(ver ? `${pkgName}@${ver}` : pkgName);
        }
      }
    }

    return {
      dependencies: [...deps].sort(),
      registryDependencies: [...regDeps].sort(),
    };
  };

  for (const file of libEntries) {
    const ext = extname(file);
    const name = basename(file, ext);
    const abs = join(libDir, file);
    const content = readFileSync(abs, 'utf8');
    const info = analyzeModule(content, abs);
    const { dependencies, registryDependencies } = collectDeps(name, abs, info.imports, false);
    const relPath = `lib/${file}`;
    const relPathJs = `lib/${name}${ext === '.tsx' ? '.jsx' : '.js'}`;
    const contentJs = includeJs ? await transpileToCleanJs(content, abs) : undefined;

    items.push({
      name,
      title: name,
      kind: 'lib',
      description: `Utilidad interna compartida (${name}).`,
      dir: libDir,
      entryRelPath: `./lib/${name}`,
      files: [
        {
          path: relPath,
          pathJs: relPathJs,
          type: 'lib',
          content,
          contentJs,
        },
      ],
      dependencies,
      registryDependencies,
      valueExports: info.valueExports,
      typeExports: info.typeExports,
      examples: [],
      hash: sha256([relPath, content]),
    });
  }

  for (const { category, dir, meta } of componentMetas) {
    const files: RegistryFileEntry[] = [];
    const allImports: Array<{ abs: string; specs: string[] }> = [];
    const valueExports: string[] = [];
    const typeExports: string[] = [];
    let entryRelPath: string | undefined;
    const hasCss = meta.files.some((f) => f.endsWith('.css'));

    for (const relFile of meta.files) {
      const abs = join(dir, relFile);
      const content = readFileSync(abs, 'utf8');
      const srcRel = toPosix(relative(SRC, abs));
      if (relFile.endsWith('.css')) {
        files.push({
          path: srcRel,
          pathJs: srcRel,
          type: 'style',
          content,
        });
      } else {
        const info = analyzeModule(content, abs);
        allImports.push({ abs, specs: info.imports });
        if (!entryRelPath) {
          entryRelPath = `./${srcRel.replace(/\.(ts|tsx)$/, '')}`;
          valueExports.push(...info.valueExports);
          typeExports.push(...info.typeExports);
        }
        const jsRel = posix.join(
          posix.dirname(srcRel),
          basename(srcRel, extname(srcRel)) + (srcRel.endsWith('.tsx') ? '.jsx' : '.js'),
        );
        const contentJs = includeJs ? await transpileToCleanJs(content, abs) : undefined;
        files.push({
          path: srcRel,
          pathJs: jsRel,
          type: 'component',
          content,
          contentJs,
        });
      }
    }

    const depSet = new Set<string>();
    const regDepSet = new Set<string>();
    if (hasCss) regDepSet.add('tokens');
    for (const { abs, specs } of allImports) {
      const res = collectDeps(meta.name, abs, specs, false);
      res.dependencies.forEach((d) => depSet.add(d));
      res.registryDependencies.forEach((r) => regDepSet.add(r));
    }

    const examples: ScannedExample[] = [];
    for (const ex of meta.examples ?? []) {
      const exAbs = join(dir, 'examples', `${ex.name}.tsx`);
      const code = readFileSync(exAbs, 'utf8');
      examples.push({
        name: ex.name,
        title: ex.title,
        description: ex.description,
        path: toPosix(relative(SRC, exAbs)),
        code,
      });
    }

    items.push({
      name: meta.name,
      title: meta.title,
      kind: 'component',
      category,
      description: meta.description,
      dir,
      entryRelPath,
      files,
      dependencies: [...depSet].sort(),
      registryDependencies: [...regDepSet].sort(),
      valueExports,
      typeExports,
      meta,
      examples,
      hash: sha256(files.flatMap((f) => [f.path, f.content])),
    });
  }

  return items;
}
