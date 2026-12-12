import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { RegistryIndex, RegistryManifest } from './types.js';

function isHttpUrl(target: string): boolean {
  return /^https?:\/\//i.test(target);
}

function normalizeBase(base: string): string {
  return base.replace(/\/+$/, '');
}

async function fetchJson<T>(base: string, subPath: string): Promise<T> {
  if (isHttpUrl(base)) {
    const url = `${normalizeBase(base)}/${subPath.replace(/^\/+/, '')}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`No se pudo descargar ${url} (HTTP ${res.status}).`);
    }
    return (await res.json()) as T;
  }

  const localPath = join(resolve(base), ...subPath.split('/').filter(Boolean));
  if (!existsSync(localPath)) {
    throw new Error(`No existe el archivo del registry local: ${localPath}`);
  }
  return JSON.parse(readFileSync(localPath, 'utf8')) as T;
}

export async function fetchBinary(base: string, subPath: string): Promise<Buffer> {
  if (isHttpUrl(base)) {
    const url = `${normalizeBase(base)}/${subPath.replace(/^\/+/, '')}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`No se pudo descargar el recurso ${url} (HTTP ${res.status}).`);
    }
    const ab = await res.arrayBuffer();
    return Buffer.from(ab);
  }

  const localPath = join(resolve(base), ...subPath.split('/').filter(Boolean));
  if (!existsSync(localPath)) {
    throw new Error(`No existe el recurso local del registry: ${localPath}`);
  }
  return readFileSync(localPath);
}

export async function fetchRegistryIndex(
  registryBase: string,
  channel = 'v1',
): Promise<RegistryIndex> {
  return fetchJson<RegistryIndex>(registryBase, `${channel}/index.json`);
}

export async function fetchRegistryItem(
  registryBase: string,
  name: string,
  channel = 'v1',
): Promise<RegistryManifest> {
  return fetchJson<RegistryManifest>(registryBase, `${channel}/${name}.json`);
}
