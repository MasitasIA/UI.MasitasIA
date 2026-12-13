import type { DocsCatalogItem } from '../generated/catalog';

/** Normaliza texto eliminando diacríticos/acentos y convirtiendo a minúsculas. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function matchesCatalogItem(item: DocsCatalogItem, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return (
    normalizeSearchText(item.name).includes(normalizedQuery) ||
    normalizeSearchText(item.title).includes(normalizedQuery) ||
    normalizeSearchText(item.description).includes(normalizedQuery) ||
    item.keywords.some((k) => normalizeSearchText(k).includes(normalizedQuery))
  );
}
