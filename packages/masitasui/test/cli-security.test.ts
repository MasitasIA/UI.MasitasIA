import { describe, expect, it } from 'vitest';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  assertPathInsideProject,
  validateChannel,
  validateDependencyName,
  validateFontAssetPath,
  validateItemName,
  validateRegistryIndex,
  validateRegistryManifest,
  validateRelativeSubPath,
} from '../cli/security';

describe('CLI security & manifest validation', () => {
  const projectRoot = join(tmpdir(), 'masitas-sec-test');

  it('valida nombres de ítems y bloquea path traversal o caracteres peligrosos', () => {
    expect(validateItemName('button')).toBe('button');
    expect(validateItemName('pixel-card')).toBe('pixel-card');
    expect(() => validateItemName('../evil')).toThrow();
    expect(() => validateItemName('Button')).toThrow();
    expect(() => validateItemName('foo/bar')).toThrow();
    expect(() => validateItemName('a;rm -rf /')).toThrow();
  });

  it('valida canales y versiones del registry', () => {
    expect(validateChannel('v1')).toBe('v1');
    expect(validateChannel('0.2.0')).toBe('0.2.0');
    expect(() => validateChannel('../etc')).toThrow();
    expect(() => validateChannel('v1/../../x')).toThrow();
  });

  it('valida dependencias npm y bloquea inyección de comandos o flags', () => {
    expect(validateDependencyName('react')).toBe('react');
    expect(validateDependencyName('@masitasia/ui@0.2.0')).toBe('@masitasia/ui@0.2.0');
    expect(() => validateDependencyName('react && calc.exe')).toThrow();
    expect(() => validateDependencyName('--eval=1')).toThrow();
    expect(() => validateDependencyName('pkg;whoami')).toThrow();
    expect(() => validateDependencyName('pkg|echo')).toThrow();
  });

  it('bloquea path traversal y escrituras fuera del directorio del proyecto', () => {
    const ok = assertPathInsideProject(projectRoot, 'src/components/masitas/button/button.tsx');
    expect(ok).toContain('button.tsx');

    expect(() => assertPathInsideProject(projectRoot, '../outside.txt')).toThrow();
    expect(() => assertPathInsideProject(projectRoot, 'src/../../outside.txt')).toThrow();
    expect(() => assertPathInsideProject(projectRoot, '/etc/passwd')).toThrow();
    expect(() => assertPathInsideProject(projectRoot, 'C:\\Windows\\System32\\x.dll')).toThrow();
  });

  it('valida rutas relativas y fuentes', () => {
    expect(validateRelativeSubPath('core/button/button.tsx')).toBe('core/button/button.tsx');
    expect(() => validateRelativeSubPath('core/../secret.txt')).toThrow();
    expect(() => validateRelativeSubPath('core\\button.tsx')).toThrow();
    expect(validateFontAssetPath('fonts/silkscreen-400.woff2')).toBe('fonts/silkscreen-400.woff2');
    expect(() => validateFontAssetPath('../fonts/a.woff2')).toThrow();
    expect(() => validateFontAssetPath('other/a.woff2')).toThrow();
  });

  it('valida la estructura completa de index.json y manifiestos', () => {
    expect(() =>
      validateRegistryIndex({
        schemaVersion: 99,
        version: '0.2.0',
        channel: 'v1',
        categories: {},
        items: [],
      }),
    ).toThrow(/schemaVersion/);

    expect(() =>
      validateRegistryManifest(
        {
          schemaVersion: 1,
          name: 'other',
          title: 'Other',
          version: '0.2.0',
          kind: 'component',
          category: 'core',
          description: 'desc',
          dependencies: [],
          registryDependencies: [],
          files: [
            {
              path: 'core/other/other.tsx',
              pathJs: 'core/other/other.jsx',
              type: 'component',
              content: 'export const x = 1;',
            },
          ],
          hash: 'sha256-0123456789abcdef',
        },
        'button',
      ),
    ).toThrow(/solicitó "button"/);

    expect(() =>
      validateRegistryManifest({
        schemaVersion: 1,
        name: 'button',
        title: 'Button',
        version: '0.2.0',
        kind: 'component',
        category: 'core',
        description: 'desc',
        dependencies: ['bad;cmd'],
        registryDependencies: [],
        files: [
          {
            path: 'core/button/button.tsx',
            pathJs: 'core/button/button.jsx',
            type: 'component',
            content: 'export const x = 1;',
          },
        ],
        hash: 'sha256-0123456789abcdef',
      }),
    ).toThrow(/Dependencia externa inválida/);
  });
});
