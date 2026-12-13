import { isAbsolute, posix, relative, resolve } from 'node:path';
import type { MasitasConfig, RegistryFile, RegistryIndex, RegistryManifest } from './types.js';

export const DEFAULT_FETCH_TIMEOUT_MS = 15_000;
export const MAX_JSON_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_BINARY_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_FILE_CONTENT_BYTES = 512 * 1024; // 512 KB

const SAFE_ITEM_NAME_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
const SAFE_CHANNEL_RE = /^(v\d+|\d+\.\d+\.\d+(?:-[a-z0-9.]+)?)$/;
const SAFE_HASH_RE = /^sha256-[a-f0-9]{16,64}$/;
const SAFE_FONT_PATH_RE = /^fonts\/[a-zA-Z0-9._-]{1,80}$/;

/**
 * Valida un especificador de paquete npm sin metacaracteres de shell ni flags.
 * Acepta nombres con scope (`@scope/pkg`), sin scope (`lucide-react`) y versiones semver simples (`pkg@^1.2.3`).
 */
const SAFE_NPM_SPEC_RE =
  /^(?:@[a-z0-9][a-z0-9._-]{0,63}\/)?[a-z0-9][a-z0-9._-]{0,127}(?:@[0-9a-zA-Z._^~-]{1,40})?$/;

const VALID_KINDS = new Set(['component', 'lib', 'style']);

export function validateItemName(name: unknown): string {
  if (typeof name !== 'string' || !SAFE_ITEM_NAME_RE.test(name)) {
    throw new Error(
      `Nombre de ítem inválido en el registry: "${String(name)}". Solo se permiten minúsculas, números y guiones.`,
    );
  }
  return name;
}

export function validateChannel(channel: unknown): string {
  if (typeof channel !== 'string' || !SAFE_CHANNEL_RE.test(channel)) {
    throw new Error(
      `Canal o versión de registry inválido: "${String(channel)}". Ejemplos válidos: v1, 0.2.0.`,
    );
  }
  return channel;
}

export function validateDependencyName(dep: unknown): string {
  if (
    typeof dep !== 'string' ||
    dep.length === 0 ||
    dep.length > 180 ||
    dep.startsWith('-') ||
    !SAFE_NPM_SPEC_RE.test(dep)
  ) {
    throw new Error(`Dependencia externa inválida o insegura: "${String(dep)}".`);
  }
  return dep;
}

export function validateRelativeSubPath(subPath: unknown, label = 'ruta'): string {
  if (typeof subPath !== 'string' || subPath.trim().length === 0) {
    throw new Error(`La ${label} del registry está vacía o no es texto.`);
  }
  if (subPath.includes('\0')) {
    throw new Error(`La ${label} contiene bytes nulos no permitidos.`);
  }
  if (subPath.includes('\\')) {
    throw new Error(`La ${label} "${subPath}" contiene separadores invertidos no permitidos.`);
  }
  if (/^[a-zA-Z]:/.test(subPath) || subPath.startsWith('/')) {
    throw new Error(`La ${label} "${subPath}" no puede ser una ruta absoluta.`);
  }
  const segments = subPath.split('/');
  for (const seg of segments) {
    if (seg === '..' || seg === '.' || seg.length === 0) {
      throw new Error(`La ${label} "${subPath}" contiene segmentos inválidos o path traversal.`);
    }
  }
  return subPath;
}

/**
 * Garantiza que `relPath` resuelva estrictamente dentro del directorio `cwd` del proyecto.
 * Bloquea path traversal (`../`), rutas absolutas y escrituras fuera de la raíz.
 */
export function assertPathInsideProject(cwd: string, relPath: string): string {
  if (typeof relPath !== 'string' || relPath.trim().length === 0 || relPath.includes('\0')) {
    throw new Error(`Ruta destino inválida: "${String(relPath)}".`);
  }
  if (/^[a-zA-Z]:/.test(relPath) || isAbsolute(relPath)) {
    throw new Error(`Ruta destino absoluta no permitida fuera del proyecto: "${relPath}".`);
  }

  const normalizedPosix = posix.normalize(relPath.split('\\').join('/'));
  if (
    normalizedPosix === '.' ||
    normalizedPosix === '..' ||
    normalizedPosix.startsWith('../') ||
    normalizedPosix.startsWith('/')
  ) {
    throw new Error(`Se bloqueó un intento de path traversal hacia "${relPath}".`);
  }

  const rootAbs = resolve(cwd);
  const targetAbs = resolve(rootAbs, ...normalizedPosix.split('/'));
  const rel = relative(rootAbs, targetAbs);

  if (!rel || rel.startsWith('..') || isAbsolute(rel)) {
    throw new Error(
      `Se bloqueó escritura fuera del directorio del proyecto: "${relPath}" → "${targetAbs}".`,
    );
  }
  return targetAbs;
}

export function validateConfigPaths(cwd: string, config: MasitasConfig): void {
  if (!config || typeof config !== 'object' || !config.paths) {
    throw new Error('La configuración masitas.json no contiene el bloque "paths".');
  }
  for (const [key, value] of Object.entries(config.paths)) {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new Error(`Ruta de configuración inválida en paths.${key}.`);
    }
    assertPathInsideProject(cwd, value);
  }
}

export function validateFontAssetPath(fontRel: unknown): string {
  if (typeof fontRel !== 'string' || !SAFE_FONT_PATH_RE.test(fontRel) || fontRel.includes('..')) {
    throw new Error(`Ruta de fuente inválida en el registry: "${String(fontRel)}".`);
  }
  return fontRel;
}

function validateRegistryFile(raw: unknown, itemName: string): RegistryFile {
  if (!raw || typeof raw !== 'object') {
    throw new Error(`Entrada de archivo inválida en el manifiesto de "${itemName}".`);
  }
  const f = raw as Record<string, unknown>;
  const path = validateRelativeSubPath(f.path, `path de archivo (${itemName})`);
  const pathJs = validateRelativeSubPath(f.pathJs, `pathJs de archivo (${itemName})`);

  if (typeof f.type !== 'string' || !VALID_KINDS.has(f.type)) {
    throw new Error(`Tipo de archivo inválido en "${itemName}": "${String(f.type)}".`);
  }
  if (typeof f.content !== 'string') {
    throw new Error(`Contenido faltante en archivo "${path}" de "${itemName}".`);
  }
  if (Buffer.byteLength(f.content, 'utf8') > MAX_FILE_CONTENT_BYTES) {
    throw new Error(`El archivo "${path}" de "${itemName}" excede el límite de tamaño permitido.`);
  }
  if (f.contentJs !== undefined) {
    if (typeof f.contentJs !== 'string') {
      throw new Error(`contentJs inválido en archivo "${pathJs}" de "${itemName}".`);
    }
    if (Buffer.byteLength(f.contentJs, 'utf8') > MAX_FILE_CONTENT_BYTES) {
      throw new Error(
        `El archivo JS "${pathJs}" de "${itemName}" excede el límite de tamaño permitido.`,
      );
    }
  }

  return {
    path,
    pathJs,
    type: f.type as RegistryFile['type'],
    content: f.content,
    ...(f.contentJs !== undefined ? { contentJs: f.contentJs } : {}),
  };
}

export function validateRegistryIndex(raw: unknown): RegistryIndex {
  if (!raw || typeof raw !== 'object') {
    throw new Error('El índice del registry no es un objeto JSON válido.');
  }
  const idx = raw as Record<string, unknown>;
  if (idx.schemaVersion !== 1) {
    throw new Error(
      `schemaVersion no soportada en index.json: ${String(idx.schemaVersion)} (esperada: 1).`,
    );
  }
  if (typeof idx.version !== 'string' || idx.version.trim().length === 0) {
    throw new Error('El índice del registry no declara una versión válida.');
  }
  if (typeof idx.channel !== 'string' || idx.channel.trim().length === 0) {
    throw new Error('El índice del registry no declara un canal válido.');
  }
  if (!Array.isArray(idx.items)) {
    throw new Error('El índice del registry no contiene un arreglo "items".');
  }
  if (idx.fonts !== undefined) {
    if (!Array.isArray(idx.fonts)) {
      throw new Error('El campo "fonts" del índice del registry debe ser un arreglo.');
    }
    for (const font of idx.fonts) validateFontAssetPath(font);
  }

  for (const item of idx.items) {
    if (!item || typeof item !== 'object') {
      throw new Error('Ítem inválido dentro de index.json.');
    }
    const entry = item as Record<string, unknown>;
    validateItemName(entry.name);
    if (typeof entry.kind !== 'string' || !VALID_KINDS.has(entry.kind)) {
      throw new Error(`Tipo inválido en index.json para "${String(entry.name)}".`);
    }
    if (!Array.isArray(entry.dependencies) || !Array.isArray(entry.registryDependencies)) {
      throw new Error(`Dependencias inválidas en index.json para "${String(entry.name)}".`);
    }
    for (const dep of entry.dependencies) validateDependencyName(dep);
    for (const rdep of entry.registryDependencies) validateItemName(rdep);
  }

  return raw as RegistryIndex;
}

export function validateRegistryManifest(raw: unknown, expectedName?: string): RegistryManifest {
  if (!raw || typeof raw !== 'object') {
    throw new Error('El manifiesto del registry no es un objeto JSON válido.');
  }
  const m = raw as Record<string, unknown>;
  if (m.schemaVersion !== 1) {
    throw new Error(
      `schemaVersion no soportada en manifiesto: ${String(m.schemaVersion)} (esperada: 1).`,
    );
  }

  const name = validateItemName(m.name);
  if (expectedName && name !== expectedName) {
    throw new Error(
      `El manifiesto descargado corresponde a "${name}", pero se solicitó "${expectedName}".`,
    );
  }
  if (typeof m.title !== 'string' || m.title.trim().length === 0) {
    throw new Error(`El manifiesto de "${name}" no tiene un título válido.`);
  }
  if (typeof m.version !== 'string' || m.version.trim().length === 0) {
    throw new Error(`El manifiesto de "${name}" no tiene una versión válida.`);
  }
  if (typeof m.kind !== 'string' || !VALID_KINDS.has(m.kind)) {
    throw new Error(`El manifiesto de "${name}" tiene un kind inválido: "${String(m.kind)}".`);
  }
  if (!Array.isArray(m.dependencies)) {
    throw new Error(`El manifiesto de "${name}" debe declarar "dependencies" como arreglo.`);
  }
  const dependencies = m.dependencies.map((d) => validateDependencyName(d));

  if (!Array.isArray(m.registryDependencies)) {
    throw new Error(
      `El manifiesto de "${name}" debe declarar "registryDependencies" como arreglo.`,
    );
  }
  const registryDependencies = m.registryDependencies.map((d) => validateItemName(d));

  if (!Array.isArray(m.files) || m.files.length === 0) {
    throw new Error(`El manifiesto de "${name}" no contiene archivos válidos.`);
  }
  const files = m.files.map((f) => validateRegistryFile(f, name));

  if (typeof m.hash !== 'string' || !SAFE_HASH_RE.test(m.hash)) {
    throw new Error(`Hash de integridad inválido en el manifiesto de "${name}".`);
  }

  return {
    schemaVersion: 1,
    name,
    title: m.title,
    version: m.version,
    kind: m.kind as RegistryManifest['kind'],
    category: typeof m.category === 'string' ? m.category : null,
    description: typeof m.description === 'string' ? m.description : '',
    dependencies,
    registryDependencies,
    files,
    hash: m.hash,
  };
}
