import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { runCli, type CliIo } from '../cli/index';

const REGISTRY_DIR = resolve(process.cwd(), 'apps/docs/public/r');

function makeTempProject(): string {
  const dir = join(tmpdir(), `masitas-cli-cmd-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  mkdirSync(join(dir, 'src'), { recursive: true });
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({ name: 'tmp-app', dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' } }),
  );
  writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify({ compilerOptions: {} }));
  return dir;
}

function captureIo(): { io: CliIo; out: string[]; err: string[] } {
  const out: string[] = [];
  const err: string[] = [];
  return {
    out,
    err,
    io: {
      out: (m) => out.push(m),
      err: (m) => err.push(m),
    },
  };
}

describe('CLI v0.2.0 commands: update, remove, doctor', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length > 0) {
      const d = tempDirs.pop()!;
      rmSync(d, { recursive: true, force: true });
    }
  });

  it('ejecuta doctor en un proyecto sano y detecta archivos faltantes', async () => {
    const dir = makeTempProject();
    tempDirs.push(dir);
    const { io, out, err } = captureIo();

    expect(
      await runCli(['init', '--cwd', dir, '--registry', REGISTRY_DIR, '--yes'], io),
    ).toBe(0);
    expect(
      await runCli(['add', 'button', '--cwd', dir, '--registry', REGISTRY_DIR, '--skip-install'], io),
    ).toBe(0);

    out.length = 0;
    err.length = 0;
    expect(await runCli(['doctor', '--cwd', dir, '--registry', REGISTRY_DIR], io)).toBe(0);
    expect(out.join('\n')).toContain('0 error(es)');

    // Borrar tokens.css manualmente y verificar que doctor lo detecte
    rmSync(join(dir, 'src/styles/masitas/tokens.css'));
    out.length = 0;
    err.length = 0;
    expect(await runCli(['doctor', '--cwd', dir, '--registry', REGISTRY_DIR], io)).toBe(1);
    expect(err.join('\n')).toContain('Falta tokens.css');
  });

  it('update protege ediciones locales, muestra diff, soporta side-by-side y --force', async () => {
    const dir = makeTempProject();
    tempDirs.push(dir);
    const { io, out } = captureIo();

    expect(
      await runCli(['init', '--cwd', dir, '--registry', REGISTRY_DIR, '--yes'], io),
    ).toBe(0);
    expect(
      await runCli(['add', 'button', '--cwd', dir, '--registry', REGISTRY_DIR, '--skip-install'], io),
    ).toBe(0);

    // Simular que el registry tiene una versión más nueva (cambiando hash guardado) + edición local
    const cfgPath = join(dir, 'masitas.json');
    const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
    cfg.installed.button.hash = 'sha256-0000000000000000';
    writeFileSync(cfgPath, JSON.stringify(cfg, null, 2));

    const btnFile = join(dir, 'src/components/masitas/button/button.tsx');
    const original = readFileSync(btnFile, 'utf8');
    writeFileSync(btnFile, `// Mi cambio local\n${original}`);

    // 1) Sin --force en no-TTY debe conservar la versión local
    out.length = 0;
    expect(
      await runCli(['update', 'button', '--cwd', dir, '--registry', REGISTRY_DIR, '--skip-install'], io),
    ).toBe(0);
    expect(readFileSync(btnFile, 'utf8')).toContain('// Mi cambio local');
    expect(out.join('\n')).toContain('modificado localmente');

    // 2) Con --strategy=side-by-side crea .masitas-new y conserva el local
    out.length = 0;
    expect(
      await runCli(
        [
          'update',
          'button',
          '--strategy',
          'side-by-side',
          '--cwd',
          dir,
          '--registry',
          REGISTRY_DIR,
          '--skip-install',
        ],
        io,
      ),
    ).toBe(0);
    expect(existsSync(`${btnFile}.masitas-new`)).toBe(true);
    expect(readFileSync(btnFile, 'utf8')).toContain('// Mi cambio local');

    // 3) Con --force sobrescribe con la versión del registry
    out.length = 0;
    expect(
      await runCli(
        ['update', '--all', '--force', '--cwd', dir, '--registry', REGISTRY_DIR, '--skip-install'],
        io,
      ),
    ).toBe(0);
    expect(readFileSync(btnFile, 'utf8')).not.toContain('// Mi cambio local');
  });

  it('remove bloquea dependencias en uso y elimina componentes seguros', async () => {
    const dir = makeTempProject();
    tempDirs.push(dir);
    const { io, err } = captureIo();

    expect(
      await runCli(['init', '--cwd', dir, '--registry', REGISTRY_DIR, '--yes'], io),
    ).toBe(0);
    expect(
      await runCli(['add', 'button', '--cwd', dir, '--registry', REGISTRY_DIR, '--skip-install'], io),
    ).toBe(0);

    // `button` depende de `cx`, así que `remove cx` sin --force debe fallar
    err.length = 0;
    expect(await runCli(['remove', 'cx', '--cwd', dir, '--registry', REGISTRY_DIR], io)).toBe(1);
    expect(err.join('\n')).toContain('depende de cx');

    // Eliminar `button` sí debe funcionar y borrar su archivo + entrada de masitas.json
    expect(await runCli(['remove', 'button', '--cwd', dir, '--registry', REGISTRY_DIR], io)).toBe(0);
    expect(existsSync(join(dir, 'src/components/masitas/button/button.tsx'))).toBe(false);
    const cfg = JSON.parse(readFileSync(join(dir, 'masitas.json'), 'utf8'));
    expect(cfg.installed.button).toBeUndefined();
  });
});
