/**
 * Transforma y valida el CSS escrito por el usuario en el editor en vivo del sandbox:
 * 1. Reemplaza `.live-scope` (sin corromper `.live-scope-foo`) por `#sandbox-root`.
 * 2. Extrae custom properties (`--*: valor;`) declaradas dentro de bloques `.live-scope` / `:root`
 *    y las propaga en un bloque unlayered hacia `:root`, `html[data-theme]`, `#sandbox-root`,
 *    los elementos `.ms-*` internos y los portales directos en `body`.
 * 3. Valida llaves balanceadas y comentarios/strings cerrados para dar feedback inmediato.
 */

function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

/** Valida errores estructurales básicos en CSS en vivo. Devuelve `null` si es válido. */
export function validateLiveCss(css: string): string | null {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inComment = false;

  for (let i = 0; i < css.length; i++) {
    const ch = css[i]!;
    const next = css[i + 1];

    if (inComment) {
      if (ch === '*' && next === '/') {
        inComment = false;
        i++;
      }
      continue;
    }

    if (inSingle) {
      if (ch === '\\') {
        i++;
      } else if (ch === "'") {
        inSingle = false;
      }
      continue;
    }

    if (inDouble) {
      if (ch === '\\') {
        i++;
      } else if (ch === '"') {
        inDouble = false;
      }
      continue;
    }

    if (ch === '/' && next === '*') {
      inComment = true;
      i++;
      continue;
    }
    if (ch === "'") {
      inSingle = true;
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      continue;
    }
    if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth < 0) {
        return 'Hay una llave de cierre `}` sin su apertura correspondiente `{`.';
      }
    }
  }

  if (inComment) return 'Hay un comentario CSS `/* ... */` sin cerrar.';
  if (inSingle || inDouble) return 'Hay una cadena de texto entre comillas sin cerrar en el CSS.';
  if (depth > 0) {
    return `Falta cerrar ${depth} bloque${depth > 1 ? 's' : ''} CSS (\`}\`).`;
  }
  return null;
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
 * `.live-scope`, `#sandbox-root`, `:root` o `html`, respetando strings entre comillas.
 */
export function extractScopedCustomProperties(css: string): string[] {
  const clean = stripCssComments(css);
  const decls: string[] = [];

  let i = 0;
  const len = clean.length;

  const advanceString = (quote: string) => {
    i++;
    while (i < len) {
      if (clean[i] === '\\') {
        i += 2;
        continue;
      }
      if (clean[i] === quote) {
        i++;
        break;
      }
      i++;
    }
  };

  while (i < len) {
    while (i < len && /\s/.test(clean[i]!)) i++;
    if (i >= len) break;

    const start = i;
    while (i < len && clean[i] !== '{' && clean[i] !== ';') {
      if (clean[i] === "'" || clean[i] === '"') {
        advanceString(clean[i]!);
      } else {
        i++;
      }
    }
    if (i >= len) break;

    if (clean[i] === ';') {
      i++;
      continue;
    }

    const header = clean.slice(start, i).trim();
    i++; // saltar '{'

    const bodyStart = i;
    let depth = 1;
    while (i < len && depth > 0) {
      const ch = clean[i]!;
      if (ch === "'" || ch === '"') {
        advanceString(ch);
        continue;
      }
      if (ch === '{') depth++;
      else if (ch === '}') depth--;
      i++;
    }
    const body = clean.slice(bodyStart, Math.max(bodyStart, i - 1));

    if (header.startsWith('@')) continue;

    if (isScopeSelector(header)) {
      const matches = body.matchAll(/(--[A-Za-z0-9_-]+)\s*:\s*((?:[^;{}'"]|'[^']*'|"[^"]*")+);?/g);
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
  const rewritten = rawCss.replace(/\.live-scope(?![A-Za-z0-9_-])/g, '#sandbox-root');
  const customProps = extractScopedCustomProperties(rawCss);

  if (customProps.length === 0) {
    return rewritten;
  }

  const indented = customProps.map((d) => `  ${d}`).join('\n');
  return `${rewritten}\n\n/* Propagación de variables CSS en vivo sobre componentes y portales */\n:root,\nhtml[data-theme],\n#sandbox-root,\n#sandbox-root [class*="ms-"],\nbody > [class*="ms-"],\nbody > [class*="ms-"] [class*="ms-"] {\n${indented}\n}\n`;
}
