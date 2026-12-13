import { createHash } from 'node:crypto';
import { posix } from 'node:path';
import { validateItemName, validateRelativeSubPath } from './security.js';
import type { MasitasConfig, RegistryFile } from './types.js';

function norm(p: string): string {
  return p.split('\\').join('/').replace(/^\.\/+/, '').replace(/\/+$/, '');
}

/**
 * Calcula la ruta destino (relativa al proyecto del usuario, con `/`) para un archivo del registry.
 */
export function resolveTargetPath(
  itemName: string,
  file: RegistryFile,
  config: MasitasConfig,
): string {
  const safeItem = validateItemName(itemName);
  const chosen = validateRelativeSubPath(
    config.language === 'jsx' ? file.pathJs : file.path,
    'ruta de archivo',
  );
  if (file.type === 'style' && safeItem === 'tokens') {
    const fileName = posix.basename(chosen);
    return posix.join(norm(config.paths.styles), fileName);
  }
  if (file.type === 'lib') {
    const fileName = posix.basename(chosen);
    return posix.join(norm(config.paths.lib), fileName);
  }
  const fileName = posix.basename(chosen);
  return posix.join(norm(config.paths.components), safeItem, fileName);
}

function relativeModuleSpec(fromFile: string, toFileNoExt: string): string {
  const rel = posix.relative(posix.dirname(fromFile), toFileNoExt);
  return rel.startsWith('.') ? rel : `./${rel}`;
}

/**
 * Reescribe los imports relativos canónicos del registry (`../../lib/cx`,
 * `../../pixel-art/pixel-icon/pixel-icon`) según las rutas configuradas en `masitas.json`.
 */
export function rewriteSourceImports(
  source: string,
  targetFileRel: string,
  config: MasitasConfig,
): string {
  let output = source;
  const autoImportCss = config.css?.autoImport !== false;

  if (!autoImportCss) {
    output = output.replace(/^\s*import\s+['"]\.\.?\/[^'"]+\.css['"];?\s*\r?\n/gm, '');
  }

  output = output.replace(
    /(from\s+['"])(\.\.\/\.\.\/([^'"]+))(['"])/g,
    (_full, prefix: string, _rawRel: string, tail: string, suffix: string) => {
      const cleanTail = tail.replace(/\.(ts|tsx|js|jsx)$/, '');
      if (cleanTail.startsWith('lib/')) {
        const libModule = cleanTail.slice('lib/'.length);
        const destNoExt = posix.join(norm(config.paths.lib), libModule);
        return `${prefix}${relativeModuleSpec(targetFileRel, destNoExt)}${suffix}`;
      }

      // `tail` tiene forma `<category>/<otherItem>/<otherFile>`
      const segments = cleanTail.split('/');
      if (segments.length >= 3) {
        const otherItem = segments[1]!;
        const otherFile = segments.slice(2).join('/');
        const destNoExt = posix.join(norm(config.paths.components), otherItem, otherFile);
        return `${prefix}${relativeModuleSpec(targetFileRel, destNoExt)}${suffix}`;
      }

      return _full;
    },
  );

  return output;
}

export function hashStrings(parts: string[]): string {
  const h = createHash('sha256');
  for (const part of parts) h.update(part);
  return `sha256-${h.digest('hex').slice(0, 16)}`;
}
