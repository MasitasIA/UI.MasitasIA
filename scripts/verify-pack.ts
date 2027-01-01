/**
 * Smoke test real del empaquetado npm (`npm pack`) de @masitasia/ui:
 * 1. Genera el tarball .tgz con `npm pack --json` en packages/masitasui.
 * 2. Verifica que incluya todos los archivos esenciales (dist, tipos .d.ts, tokens.css,
 *    CLI ejecutable, README.md y LICENSE) sin archivos temporales ni fuentes innecesarias.
 * 3. Verifica la ejecución del binario CLI compilado (`dist/cli/index.js --help`).
 * 4. Limpia el tarball generado al terminar.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { PKG } from './lib/paths';

interface PackFileEntry {
  path: string;
  size: number;
}

interface PackEntry {
  id: string;
  name: string;
  version: string;
  filename: string;
  size: number;
  unpackedSize: number;
  entryCount: number;
  files: PackFileEntry[];
}

const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function run() {
  let tarballPath: string | null = null;
  try {
    const stdout = execFileSync(npmBin, ['pack', '--json'], {
      cwd: PKG,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: process.platform === 'win32',
    });

    const parsed = JSON.parse(stdout) as PackEntry[];
    const info = parsed[0];
    if (!info || !info.filename) {
      throw new Error('npm pack --json no devolvió metadatos del tarball.');
    }

    tarballPath = join(PKG, info.filename);
    const filePaths = new Set(info.files.map((f) => f.path.replace(/\\/g, '/')));

    const requiredFiles = [
      'package.json',
      'README.md',
      'LICENSE',
      'dist/index.js',
      'dist/index.d.ts',
      'dist/styles/tokens.css',
      'dist/styles/fonts/silkscreen-400.woff2',
      'dist/styles/fonts/silkscreen-700.woff2',
      'dist/cli/index.js',
      'dist/pixel-art/pixel-frame/pixel-frame.js',
      'dist/pixel-art/pixel-frame/pixel-frame.d.ts',
    ];

    const missing = requiredFiles.filter((f) => !filePaths.has(f));
    if (missing.length > 0) {
      throw new Error(`Faltan archivos esenciales en el tarball npm: ${missing.join(', ')}`);
    }

    // Verificar que no se cuelen carpetas de desarrollo o pruebas en el paquete publicado
    const forbidden = [...filePaths].filter(
      (p) => p.startsWith('test/') || p.startsWith('src/') || p.includes('/examples/'),
    );
    if (forbidden.length > 0) {
      throw new Error(`Archivos no deseados incluidos en el tarball npm: ${forbidden.slice(0, 5).join(', ')}`);
    }

    // Smoke test del binario CLI compilado
    const cliOut = execFileSync(process.execPath, [join(PKG, 'dist', 'cli', 'index.js'), '--help'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    if (!cliOut.includes('MasitasUI CLI') || !cliOut.includes('theme') || !cliOut.includes('block')) {
      throw new Error('La salida de `dist/cli/index.js --help` no contiene los comandos esperados.');
    }

    console.log(
      `verify:pack OK — ${info.name}@${info.version} (${info.entryCount} archivos, ${(info.size / 1024).toFixed(1)} kB gzip / ${(info.unpackedSize / 1024).toFixed(1)} kB sin comprimir).`,
    );
  } finally {
    if (tarballPath && existsSync(tarballPath)) {
      rmSync(tarballPath, { force: true });
    }
  }
}

run();
