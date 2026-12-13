/**
 * Generador minimalista de diff unificado por línea (cero dependencias externas)
 * para previsualizar cambios en `masitasui update` y `masitasui diff`.
 */
export function formatLineDiff(oldText: string, newText: string, maxLines = 40): string {
  const a = oldText.replace(/\r\n/g, '\n').split('\n');
  const b = newText.replace(/\r\n/g, '\n').split('\n');

  const out: string[] = [];
  let i = 0;
  let j = 0;

  while (i < a.length || j < b.length) {
    if (out.length >= maxLines) {
      out.push(`... (diff truncado a ${maxLines} líneas)`);
      break;
    }
    if (i < a.length && j < b.length && a[i] === b[j]) {
      i += 1;
      j += 1;
      continue;
    }

    // Buscar próxima coincidencia cercana dentro de una ventana pequeña
    let matchedA = -1;
    let matchedB = -1;
    for (let look = 1; look <= 6; look++) {
      if (i + look < a.length && j < b.length && a[i + look] === b[j]) {
        matchedA = i + look;
        break;
      }
      if (j + look < b.length && i < a.length && a[i] === b[j + look]) {
        matchedB = j + look;
        break;
      }
    }

    if (matchedA !== -1) {
      while (i < matchedA && out.length < maxLines) {
        out.push(`- ${a[i]}`);
        i += 1;
      }
    } else if (matchedB !== -1) {
      while (j < matchedB && out.length < maxLines) {
        out.push(`+ ${b[j]}`);
        j += 1;
      }
    } else {
      if (i < a.length) {
        out.push(`- ${a[i]}`);
        i += 1;
      }
      if (j < b.length && out.length < maxLines) {
        out.push(`+ ${b[j]}`);
        j += 1;
      }
    }
  }

  return out.join('\n');
}
