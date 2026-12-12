import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const PKG = join(ROOT, 'packages', 'masitasui');
export const SRC = join(PKG, 'src');
export const DOCS = join(ROOT, 'apps', 'docs');
export const REGISTRY_OUT = join(DOCS, 'public', 'r');
