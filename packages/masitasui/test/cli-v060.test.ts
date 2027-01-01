import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { runCli } from '../cli/index';

const REGISTRY_DIR = resolve(process.cwd(), 'apps/docs/public/r');
const tempDirs: string[] = [];

function makeTempProject(): string {
  const dir = mkdtempSync(join(tmpdir(), 'masitas-v060-cli-'));
  tempDirs.push(dir);
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'demo', dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' } }));
  writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify({ compilerOptions: { jsx: 'react-jsx' } }));
  return dir;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe('CLI v0.6.0 — comandos theme y block', () => {
  it('lista presets y genera tokens.override.css sin modificar tokens.css', async () => {
    const cwd = makeTempProject();
    const out: string[] = [];
    const err: string[] = [];
    const io = { out: (m: string) => out.push(m), err: (m: string) => err.push(m) };

    expect(await runCli(['theme', '--list'], io)).toBe(0);
    expect(out.join('\n')).toContain('arcade');

    expect(await runCli(['init', '--cwd', cwd, '--registry', REGISTRY_DIR, '--yes'], io)).toBe(0);
    const tokensBefore = readFileSync(join(cwd, 'styles/masitas/tokens.css'), 'utf8');

    const code = await runCli(
      ['theme', '--cwd', cwd, '--preset', 'arcade', '--px', '3', '--corners', 'pixel-lg'],
      io,
    );
    expect(code).toBe(0);
    expect(err).toHaveLength(0);

    const overridePath = join(cwd, 'styles/masitas/tokens.override.css');
    expect(existsSync(overridePath)).toBe(true);
    const overrideCss = readFileSync(overridePath, 'utf8');
    expect(overrideCss).toContain('--ms-px: 3px;');
    expect(overrideCss).toContain('#6f3bbf');
    expect(overrideCss).toContain('pixel-lg');
    // tokens.css original permanece intacto
    expect(readFileSync(join(cwd, 'styles/masitas/tokens.css'), 'utf8')).toBe(tokensBefore);
  });

  it('lista bloques e instala login-retro (via block add y alias add --block) junto a sus dependencias', async () => {
    const cwd = makeTempProject();
    const out: string[] = [];
    const err: string[] = [];
    const io = { out: (m: string) => out.push(m), err: (m: string) => err.push(m) };

    expect(await runCli(['block', 'list', '--json'], io)).toBe(0);
    expect(out.join('\n')).toContain('dashboard-saas');
    expect(out.join('\n')).toContain('login-retro');

    expect(await runCli(['init', '--cwd', cwd, '--registry', REGISTRY_DIR, '--yes'], io)).toBe(0);
    const addCode = await runCli(
      ['block', 'add', 'login-retro', '--cwd', cwd, '--registry', REGISTRY_DIR, '--yes', '--skip-install'],
      io,
    );
    expect(addCode).toBe(0);
    expect(err).toHaveLength(0);

    expect(existsSync(join(cwd, 'components/masitas/blocks/LoginRetroBlock.tsx'))).toBe(true);
    expect(existsSync(join(cwd, 'components/masitas/input/input.tsx'))).toBe(true);
    expect(existsSync(join(cwd, 'components/masitas/form-field/form-field.tsx'))).toBe(true);

    // Probar también alias `add --block`
    const aliasCode = await runCli(
      ['add', '--block', 'pricing-table', '--cwd', cwd, '--registry', REGISTRY_DIR, '--yes', '--skip-install'],
      io,
    );
    expect(aliasCode).toBe(0);
    expect(existsSync(join(cwd, 'components/masitas/blocks/PricingTableBlock.tsx'))).toBe(true);
  });
});
