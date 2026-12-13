import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  assertPathInsideProject,
  DEFAULT_FETCH_TIMEOUT_MS,
  MAX_BINARY_BYTES,
  MAX_JSON_BYTES,
  validateChannel,
  validateFontAssetPath,
  validateItemName,
  validateRegistryIndex,
  validateRegistryManifest,
  validateRelativeSubPath,
} from './security.js';
import type { RegistryIndex, RegistryManifest } from './types.js';

function isHttpUrl(target: string): boolean {
  return /^https?:\/\//i.test(target);
}

function normalizeBase(base: string): string {
  return base.replace(/\/+$/, '');
}

function getTimeoutMs(): number {
  const raw = process.env.MASITAS_TIMEOUT_MS;
  if (!raw) return DEFAULT_FETCH_TIMEOUT_MS;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 1000 && parsed <= 120_000
    ? parsed
    : DEFAULT_FETCH_TIMEOUT_MS;
}

async function fetchWithLimits(url: string, maxBytes: number): Promise<Buffer> {
  const timeoutMs = getTimeoutMs();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let res: Response;
  try {
    res = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: { 'user-agent': 'masitasui-cli/0.2.0' },
    });
  } catch (err) {
    clearTimeout(timer);
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(`Tiempo de espera agotado (${timeoutMs} ms) al descargar ${url}.`, {
        cause: err,
      });
    }
    throw new Error(
      `Error de red al conectar con ${url}: ${err instanceof Error ? err.message : String(err)}`,
      { cause: err },
    );
  }

  try {
    if (!res.ok) {
      throw new Error(`No se pudo descargar ${url} (HTTP ${res.status}).`);
    }

    const contentLength = res.headers.get('content-length');
    if (contentLength && Number(contentLength) > maxBytes) {
      throw new Error(
        `El recurso ${url} supera el límite de tamaño permitido (${Math.round(maxBytes / 1024)} KB).`,
      );
    }

    if (!res.body) {
      const ab = await res.arrayBuffer();
      if (ab.byteLength > maxBytes) {
        throw new Error(
          `El recurso ${url} supera el límite de tamaño permitido (${Math.round(maxBytes / 1024)} KB).`,
        );
      }
      return Buffer.from(ab);
    }

    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new Error(
          `El recurso ${url} supera el límite de tamaño permitido (${Math.round(maxBytes / 1024)} KB).`,
        );
      }
      chunks.push(value);
    }

    return Buffer.concat(chunks.map((c) => Buffer.from(c)));
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(`Tiempo de espera agotado (${timeoutMs} ms) leyendo ${url}.`, { cause: err });
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function readLocalChecked(base: string, subPath: string, maxBytes: number): Buffer {
  const safeSubPath = validateRelativeSubPath(subPath, 'ruta del registry');
  const rootAbs = resolve(base);
  const localPath = assertPathInsideProject(rootAbs, safeSubPath);
  if (!existsSync(localPath)) {
    throw new Error(`No existe el archivo del registry local: ${localPath}`);
  }
  const size = statSync(localPath).size;
  if (size > maxBytes) {
    throw new Error(
      `El archivo local ${localPath} supera el límite de tamaño permitido (${Math.round(maxBytes / 1024)} KB).`,
    );
  }
  return readFileSync(localPath);
}

async function fetchJsonRaw(base: string, subPath: string): Promise<unknown> {
  const safeSubPath = validateRelativeSubPath(subPath, 'ruta del registry');
  const buf = isHttpUrl(base)
    ? await fetchWithLimits(`${normalizeBase(base)}/${safeSubPath}`, MAX_JSON_BYTES)
    : readLocalChecked(base, safeSubPath, MAX_JSON_BYTES);

  try {
    return JSON.parse(buf.toString('utf8')) as unknown;
  } catch (err) {
    throw new Error(
      `JSON inválido en ${safeSubPath}: ${err instanceof Error ? err.message : String(err)}`,
      { cause: err },
    );
  }
}

export async function fetchBinary(base: string, subPath: string): Promise<Buffer> {
  const safeFont = validateFontAssetPath(subPath);
  if (isHttpUrl(base)) {
    return fetchWithLimits(`${normalizeBase(base)}/${safeFont}`, MAX_BINARY_BYTES);
  }
  return readLocalChecked(base, safeFont, MAX_BINARY_BYTES);
}

export async function fetchRegistryIndex(
  registryBase: string,
  channel = 'v1',
): Promise<RegistryIndex> {
  const safeChannel = validateChannel(channel);
  const raw = await fetchJsonRaw(registryBase, `${safeChannel}/index.json`);
  return validateRegistryIndex(raw);
}

export async function fetchRegistryItem(
  registryBase: string,
  name: string,
  channel = 'v1',
): Promise<RegistryManifest> {
  const safeChannel = validateChannel(channel);
  const safeName = validateItemName(name);
  const raw = await fetchJsonRaw(registryBase, `${safeChannel}/${safeName}.json`);
  return validateRegistryManifest(raw, safeName);
}
