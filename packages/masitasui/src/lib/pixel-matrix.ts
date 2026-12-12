/**
 * Utilidades para pixel art definido como matriz de texto.
 * Cada string es una fila; `.` y espacio son transparentes y cualquier otro carácter es un pixel.
 *
 * @example
 * const heart = ['.##.##.', '#######', '.#####.', '..###..', '...#...'];
 */
export type PixelMatrix = readonly string[];

const isEmpty = (char: string) => char === '.' || char === ' ';

/** Ancho y alto de la matriz en pixeles. */
export function matrixSize(matrix: PixelMatrix): { width: number; height: number } {
  let width = 0;
  for (const row of matrix) width = Math.max(width, row.length);
  return { width, height: matrix.length };
}

/**
 * Convierte la matriz en un único `d` de `<path>` SVG, uniendo pixeles contiguos de cada fila.
 * Si se pasa `char`, solo se incluyen los pixeles con ese carácter.
 */
export function matrixToPath(matrix: PixelMatrix, char?: string): string {
  let d = '';
  matrix.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row.charAt(x);
      const on = char === undefined ? !isEmpty(c) : c === char;
      if (!on) {
        x += 1;
        continue;
      }
      let end = x + 1;
      while (end < row.length) {
        const next = row.charAt(end);
        if (char === undefined ? isEmpty(next) : next !== char) break;
        end += 1;
      }
      d += `M${x} ${y}h${end - x}v1h-${end - x}z`;
      x = end;
    }
  });
  return d;
}

/** Agrupa los pixeles por carácter para dibujar sprites de varios colores. */
export function matrixToLayers(
  matrix: PixelMatrix,
  colors: Readonly<Record<string, string>>,
): Array<{ char: string; color: string; d: string }> {
  const chars = new Set<string>();
  for (const row of matrix) for (const c of row) if (!isEmpty(c)) chars.add(c);
  return [...chars]
    .filter((char) => colors[char] !== undefined)
    .map((char) => ({ char, color: colors[char] as string, d: matrixToPath(matrix, char) }));
}

/** Espeja la matriz horizontalmente. */
export function mirrorMatrix(matrix: PixelMatrix): PixelMatrix {
  const { width } = matrixSize(matrix);
  return matrix.map((row) => row.padEnd(width, '.').split('').reverse().join(''));
}

/** Rota la matriz 90° en sentido horario. */
export function rotateMatrix(matrix: PixelMatrix): PixelMatrix {
  const { width, height } = matrixSize(matrix);
  const rows: string[] = [];
  for (let x = 0; x < width; x += 1) {
    let row = '';
    for (let y = height - 1; y >= 0; y -= 1) row += matrix[y]?.charAt(x) || '.';
    rows.push(row);
  }
  return rows;
}
