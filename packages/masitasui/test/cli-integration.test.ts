import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { runCli } from '../cli/index';

const LOCAL_REGISTRY = resolve(__dirname, '../../../apps/docs/public/r');

function createCaptureIo() {
  const out: string[] = [];
  const err: string[] = [];
  return {
    io: {
      out: (msg: string) => out.push(msg),
      err: (msg: string) => err.push(msg),
    },
    out,
    err,
  };
}

describe('CLI integration (init, add, list, diff)', () => {
  let workDir: string;

  beforeEach(() => {
    workDir = join(tmpdir(), `masitas-cli-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    mkdirSync(join(workDir, 'src'), { recursive: true });
    writeFileSync(join(workDir, 'tsconfig.json'), '{}');
  });

  afterEach(() => {
    rmSync(workDir, { recursive: true, force: true });
  });

  it('initializes project, installs button with dependencies, lists catalog, and detects diffs', async () => {
    if (!existsSync(join(LOCAL_REGISTRY, 'v1', 'index.json'))) {
      // Si todavía no se generó el registry, saltamos de forma explícita con aviso claro
      throw new Error('Ejecutá `npm run registry` antes de correr los tests de integración del CLI.');
    }

    // 1. init
    const initCap = createCaptureIo();
    const initCode = await runCli(
      ['init', '--cwd', workDir, '--registry', LOCAL_REGISTRY, '--yes'],
      initCap.io,
    );
    expect(initCode).toBe(0);
    expect(existsSync(join(workDir, 'masitas.json'))).toBe(true);
    expect(existsSync(join(workDir, 'src/styles/masitas/tokens.css'))).toBe(true);
    expect(existsSync(join(workDir, 'src/styles/masitas/fonts/silkscreen-400.woff2'))).toBe(true);

    // 2. add --dry-run no debe escribir archivos
    const dryCap = createCaptureIo();
    const dryCode = await runCli(
      ['add', 'button', '--dry-run', '--cwd', workDir, '--registry', LOCAL_REGISTRY, '--yes'],
      dryCap.io,
    );
    expect(dryCode).toBe(0);
    expect(existsSync(join(workDir, 'src/components/masitas/button/button.tsx'))).toBe(false);

    // 3. add button (resuelve automáticamente `cx` y reescribe imports)
    const addCap = createCaptureIo();
    const addCode = await runCli(
      ['add', 'button', '--cwd', workDir, '--registry', LOCAL_REGISTRY, '--yes', '--skip-install'],
      addCap.io,
    );
    expect(addCode).toBe(0);
    const buttonPath = join(workDir, 'src/components/masitas/button/button.tsx');
    expect(existsSync(buttonPath)).toBe(true);
    expect(existsSync(join(workDir, 'src/lib/masitas/cx.ts'))).toBe(true);
    expect(readFileSync(buttonPath, 'utf8')).toContain("from '../../../lib/masitas/cx'");

    // 4. list --json filtrado por categoría
    const listCap = createCaptureIo();
    const listCode = await runCli(
      ['list', '--category', 'pixel-art', '--json', '--cwd', workDir, '--registry', LOCAL_REGISTRY],
      listCap.io,
    );
    expect(listCode).toBe(0);
    const parsed = JSON.parse(listCap.out.join('\n')) as Array<{ name: string }>;
    expect(parsed.some((i) => i.name === 'pixel-card')).toBe(true);
    expect(parsed.some((i) => i.name === 'pixel-icon')).toBe(true);

    // 5. diff sin cambios -> luego editamos localmente -> diff detecta modificación
    const diffClean = createCaptureIo();
    expect(
      await runCli(['diff', 'button', '--cwd', workDir, '--registry', LOCAL_REGISTRY], diffClean.io),
    ).toBe(0);
    expect(diffClean.out.join('\n')).toContain('sin cambios');

    writeFileSync(buttonPath, `${readFileSync(buttonPath, 'utf8')}\n// cambio local\n`);
    const diffEdited = createCaptureIo();
    expect(
      await runCli(['diff', 'button', '--cwd', workDir, '--registry', LOCAL_REGISTRY], diffEdited.io),
    ).toBe(0);
    expect(diffEdited.out.join('\n')).toContain('modificado localmente');
  });

  it('detects Next.js projects and outputs App Router guidance on init', async () => {
    writeFileSync(join(workDir, 'next.config.ts'), 'export default {};\n');
    const cap = createCaptureIo();
    const code = await runCli(
      ['init', '--cwd', workDir, '--registry', LOCAL_REGISTRY, '--yes'],
      cap.io,
    );
    expect(code).toBe(0);
    const output = cap.out.join('\n');
    expect(output).toContain('nextjs');
    expect(output).toContain('app/layout.tsx');
    expect(output).toContain("'use client'");
  });

  it('returns non-zero exit code for missing masitas.json or unknown commands', async () => {
    const missingCfg = createCaptureIo();
    expect(await runCli(['add', 'button', '--cwd', workDir], missingCfg.io)).toBe(1);
    expect(missingCfg.err.join('\n')).toContain('masitas.json');

    const unknown = createCaptureIo();
    expect(await runCli(['comando-inexistente', '--cwd', workDir], unknown.io)).toBe(1);
    expect(unknown.err.join('\n')).toContain('Comando desconocido');
  });
});
