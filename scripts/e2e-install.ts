/**
 * Prueba end-to-end de instalación aislada vía CLI + Registry:
 * 1. Crea un proyecto temporal con tsconfig estricto.
 * 2. Ejecuta `masitasui init` y `masitasui add --all` contra el registry generado local.
 * 3. Compila con `tsc --noEmit` todo el código instalado en el proyecto del usuario.
 * 4. Verifica también el modo JavaScript (`--js`) y `css.autoImport: false`.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { runCli } from '../packages/masitasui/cli/index';
import { REGISTRY_OUT, ROOT } from './lib/paths';

const tmpBase = join(ROOT, '.tmp', 'e2e-cli');
rmSync(tmpBase, { recursive: true, force: true });

const logs: string[] = [];
const silentIo = {
  out: (msg: string) => logs.push(msg),
  err: (msg: string) => {
    logs.push(msg);
    console.error(msg);
  },
};

// Caso A: Proyecto TypeScript estricto
const tsApp = join(tmpBase, 'ts-app');
mkdirSync(join(tsApp, 'src'), { recursive: true });
symlinkSync(
  join(ROOT, 'node_modules'),
  join(tsApp, 'node_modules'),
  process.platform === 'win32' ? 'junction' : 'dir',
);

writeFileSync(
  join(tsApp, 'tsconfig.json'),
  JSON.stringify(
    {
      compilerOptions: {
        target: 'ES2022',
        lib: ['ES2022', 'DOM', 'DOM.Iterable'],
        module: 'ESNext',
        moduleResolution: 'Bundler',
        jsx: 'react-jsx',
        strict: true,
        noEmit: true,
        skipLibCheck: true,
      },
      include: ['src'],
    },
    null,
    2,
  ),
);

writeFileSync(join(tsApp, 'src', 'css.d.ts'), "declare module '*.css' {}\n");

let code = await runCli(['init', '--cwd', tsApp, '--registry', REGISTRY_OUT, '--yes'], silentIo);
if (code !== 0) throw new Error(`init TS devolvió código ${code}`);

code = await runCli(
  ['add', '--all', '--cwd', tsApp, '--registry', REGISTRY_OUT, '--yes', '--skip-install'],
  silentIo,
);
if (code !== 0) throw new Error(`add --all TS devolvió código ${code}`);

const tscBin = join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc');
const tscRes = spawnSync(process.execPath, [tscBin, '-p', join(tsApp, 'tsconfig.json'), '--noEmit'], {
  encoding: 'utf8',
});
if (tscRes.status !== 0) {
  console.error(tscRes.stdout, tscRes.stderr);
  throw new Error('Falló tsc --noEmit sobre los componentes instalados vía CLI.');
}

// Caso B: Proyecto JavaScript + CSS concentrado (autoImport: false)
const jsApp = join(tmpBase, 'js-app');
mkdirSync(join(jsApp, 'src'), { recursive: true });

code = await runCli(
  ['init', '--js', '--no-css-auto-import', '--cwd', jsApp, '--registry', REGISTRY_OUT, '--yes'],
  silentIo,
);
if (code !== 0) throw new Error(`init JS devolvió código ${code}`);

code = await runCli(
  ['add', 'button', '--cwd', jsApp, '--registry', REGISTRY_OUT, '--yes', '--skip-install'],
  silentIo,
);
if (code !== 0) throw new Error(`add button JS devolvió código ${code}`);

const jsButton = join(jsApp, 'src', 'components', 'masitas', 'button', 'button.jsx');
const cssBundle = join(jsApp, 'src', 'styles', 'masitas', 'components.css');
if (!existsSync(jsButton)) throw new Error('No se generó button.jsx en modo JS.');
if (!existsSync(cssBundle)) throw new Error('No se generó styles/masitas/components.css con --no-css-auto-import.');
if (readFileSync(jsButton, 'utf8').includes("import './button.css'")) {
  throw new Error('button.jsx no debería importar ./button.css cuando autoImport es false.');
}

rmSync(tmpBase, { recursive: true, force: true });
console.log('E2E CLI OK: init + add --all (TS + tsc --noEmit) y modo JS + CSS concentrado verificados.');
