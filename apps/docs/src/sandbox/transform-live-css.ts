/**
 * Transforma el CSS escrito por el usuario en el editor en vivo del sandbox:
 * 1. Reemplaza `.live-scope` por `#sandbox-root`.
 * 2. Extrae custom properties (`--*: valor;`) declaradas dentro de bloques `.live-scope` / `:root`
 *    y las propaga en un bloque unlayered hacia `:root`, `html[data-theme]`, `#sandbox-root`,
 *    los elementos `.ms-*` internos y los portales directos en `body`.
 *    Esto permite que variables locales de componente (como `--ms-btn-bg` o `--ms-badge-bg`)
 *    y tokens globales (como `--ms-px` o `--ms-color-primary`) funcionen en tiempo real
 *    venciendo a las declaraciones dentro de `@layer masitas`.
 */

function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function isScopeSelector(selectorList: string): boolean {
  const parts = selectorList
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.some(
    (sel) =>
      sel === '.live-scope' ||
      sel === '#sandbox-root' ||
      sel === ':root' ||
      sel === 'html',
  );
}

/**
 * Extrae las declaraciones `--prop: value;` de bloques de nivel superior dirigidos a
 * `.live-scope`, `#sandbox-root`, `:root` o `html`.
 */
export function extractScopedCustomProperties(css: string): string[] {
  const clean = stripCssComments(css);
  const decls: string[] = [];

  let i = 0;
  const len = clean.length;

  while (i < len) {
    // Saltar espacios en blanco
    while (i < len && /\s/.test(clean[i]!)) i++;
    if (i >= len) break;

    // Leer selector o regla @ hasta '{' o ';'
    const start = i;
    while (i < len && clean[i] !== '{' && clean[i] !== ';') i++;
    if (i >= len) break;

    if (clean[i] === ';') {
      i++;
      continue;
    }

    const header = clean.slice(start, i).trim();
    i++; // saltar '{'

    // Encontrar '}' correspondiente manejando llaves anidadas
    const bodyStart = i;
    let depth = 1;
    while (i < len && depth > 0) {
      if (clean[i] === '{') depth++;
      else if (clean[i] === '}') depth--;
      i++;
    }
    const body = clean.slice(bodyStart, Math.max(bodyStart, i - 1));

    // Ignorar @-rules (@media, @keyframes, etc.) para no alterar su contexto condicional
    if (header.startsWith('@')) continue;

    if (isScopeSelector(header)) {
      const matches = body.matchAll(/(--[A-Za-z0-9_-]+)\s*:\s*([^;{}]+);?/g);
      for (const match of matches) {
        const prop = match[1]?.trim();
        const val = match[2]?.trim();
        if (prop && val) {
          decls.push(`${prop}: ${val};`);
        }
      }
    }
  }

  return decls;
}

export function transformLiveCss(rawCss: string): string {
  const rewritten = rawCss.replace(/\.live-scope\b/g, '#sandbox-root');
  const customProps = extractScopedCustomProperties(rawCss);

  if (customProps.length === 0) {
    return rewritten;
  }

  const indented = customProps.map((d) => `  ${d}`).join('\n');
  return `${rewritten}\n\n/* Propagación de variables CSS en vivo sobre componentes y portales */\n:root,\nhtml[data-theme],\n#sandbox-root,\n#sandbox-root [class*="ms-"],\nbody > [class*="ms-"],\nbody > [class*="ms-"] [class*="ms-"] {\n${indented}\n}\n`;
}
