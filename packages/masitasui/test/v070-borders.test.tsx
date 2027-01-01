import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardBody,
  IconButton,
  Input,
  MasitasProvider,
  PixelAvatar,
  PixelBarChart,
  PixelFrame,
  PixelIcon,
  Textarea,
  cornerClasses,
  isCornerStyle,
  isPixelBorderStyle,
} from '../src';
import { runCli } from '../cli/index';

const REGISTRY_DIR = resolve(process.cwd(), 'apps/docs/public/r');
const tempDirs: string[] = [];

function makeTempProject(): string {
  const dir = mkdtempSync(join(tmpdir(), 'masitas-v070-cli-'));
  tempDirs.push(dir);
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({ name: 'demo', dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' } }),
  );
  writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify({ compilerOptions: { jsx: 'react-jsx' } }));
  return dir;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
  document.documentElement.removeAttribute('data-corners');
  document.documentElement.removeAttribute('data-corners-scope');
});

describe('v0.7.0 — Sistema ampliado de bordes, círculos pixel art y PixelFrame', () => {
  it('cornerClasses, isCornerStyle e isPixelBorderStyle validan y generan clases', () => {
    expect(isCornerStyle('pixel-xl')).toBe(true);
    expect(isCornerStyle('pill')).toBe(true);
    expect(isCornerStyle('circle')).toBe(true);
    expect(isCornerStyle('oval')).toBe(false);

    expect(isPixelBorderStyle('bevel')).toBe(true);
    expect(isPixelBorderStyle('double')).toBe(true);
    expect(isPixelBorderStyle('dashed')).toBe(true);
    expect(isPixelBorderStyle('none')).toBe(true);
    expect(isPixelBorderStyle('dotted')).toBe(false);

    expect(cornerClasses(undefined, undefined)).toBe('');
    expect(cornerClasses('sharp', 'solid')).toBe('ms-corners-sharp');
    expect(cornerClasses('pixel-xl', 'bevel')).toBe('ms-corners-pixel-xl ms-border-bevel');
    expect(cornerClasses('circle', 'double')).toBe('ms-corners-circle ms-border-double');
    expect(cornerClasses(undefined, 'dashed')).toBe('ms-border-dashed');
  });

  it('PixelFrame renderiza las 6 geometrías y 5 estilos, soporta SSR y pasa vitest-axe', async () => {
    const shapes = ['sharp', 'pixel', 'pixel-lg', 'pixel-xl', 'pill', 'circle'] as const;
    const styles = ['solid', 'bevel', 'double', 'dashed', 'none'] as const;

    const { container } = render(
      <div>
        {shapes.map((shape) => (
          <PixelFrame
            key={shape}
            corners={shape}
            borderStyle="bevel"
            tone="primary"
            size={shape === 'circle' ? 64 : undefined}
          >
            <span>{shape}</span>
          </PixelFrame>
        ))}
        {styles.map((style) => (
          <PixelFrame key={style} corners="pixel-xl" borderStyle={style} shadow={false}>
            <span>{style}</span>
          </PixelFrame>
        ))}
      </div>,
    );

    expect(container.querySelector('.ms-corners-pixel-xl')).toBeTruthy();
    expect(container.querySelector('.ms-corners-pill')).toBeTruthy();
    expect(container.querySelector('.ms-corners-circle')).toBeTruthy();
    expect(container.querySelector('.ms-border-bevel')).toBeTruthy();
    expect(container.querySelector('.ms-border-double')).toBeTruthy();
    expect(container.querySelector('.ms-border-dashed')).toBeTruthy();
    expect(container.querySelector('.ms-border-none')).toBeTruthy();

    const ssrHtml = renderToString(
      <PixelFrame corners="circle" borderStyle="double" size={72}>
        <span>OK</span>
      </PixelFrame>,
    );
    expect(ssrHtml).toContain('ms-frame');
    expect(ssrHtml).toContain('ms-corners-circle');
    expect(ssrHtml).toContain('ms-border-double');

    expect(await axe(container)).toHaveNoViolations();
  });

  it('MasitasProvider aplica data-corners y data-corners-scope="all" en document y local', () => {
    const { container } = render(
      <MasitasProvider scope="local" defaultCorners="pixel-xl" defaultCornersScope="all">
        <Button>Botón local</Button>
      </MasitasProvider>,
    );

    const localRoot = container.querySelector('[data-theme]');
    expect(localRoot?.getAttribute('data-corners')).toBe('pixel-xl');
    expect(localRoot?.getAttribute('data-corners-scope')).toBe('all');

    render(
      <MasitasProvider
        scope="document"
        storageKey={null}
        defaultCorners="pill"
        defaultCornersScope="all"
      >
        <span>Doc</span>
      </MasitasProvider>,
    );
    expect(document.documentElement.getAttribute('data-corners')).toBe('pill');
    expect(document.documentElement.getAttribute('data-corners-scope')).toBe('all');
  });

  it('componentes clave aceptan props nativas corners + borderStyle y pasan vitest-axe', async () => {
    const { container } = render(
      <main>
        <Button corners="pill" borderStyle="bevel">
          Jugar
        </Button>
        <IconButton
          corners="circle"
          borderStyle="double"
          label="Favorito"
          icon={<PixelIcon name="star" />}
        />
        <Badge corners="pill" borderStyle="dashed">
          NUEVO
        </Badge>
        <Avatar name="MasitasIA" corners="circle" borderStyle="bevel" />
        <PixelAvatar seed="masitas" corners="circle" borderStyle="double" />
        <Card corners="pixel-xl" borderStyle="double">
          <CardBody>Contenido</CardBody>
        </Card>
        <Input aria-label="Usuario" corners="pill" borderStyle="solid" />
        <Textarea aria-label="Notas" corners="pixel-xl" borderStyle="dashed" />
        <PixelBarChart
          label="Barras v0.7"
          corners="pixel-xl"
          data={[
            { label: 'A', value: 40 },
            { label: 'B', value: 80 },
          ]}
        />
      </main>,
    );

    expect(screen.getByRole('button', { name: 'Jugar' })).toHaveClass(
      'ms-corners-pill',
      'ms-border-bevel',
    );
    expect(screen.getByRole('button', { name: 'Favorito' })).toHaveClass(
      'ms-corners-circle',
      'ms-border-double',
    );
    expect(container.querySelector('.ms-pavatar-wrap.ms-corners-circle.ms-border-double')).toBeTruthy();
    expect(container.querySelector('.ms-textarea-wrap.ms-corners-pixel-xl.ms-border-dashed')).toBeTruthy();
    const chartPaths = Array.from(container.querySelectorAll('.ms-chart-svg path'));
    expect(chartPaths.length).toBeGreaterThanOrEqual(4);
    expect(chartPaths[1]?.getAttribute('d')?.match(/H/g)?.length).toBe(7);

    expect(await axe(container)).toHaveNoViolations();
  });

  it('CLI theme acepta --corners circle, pill y pixel-xl', async () => {
    const cwd = makeTempProject();
    const out: string[] = [];
    const err: string[] = [];
    const io = { out: (m: string) => out.push(m), err: (m: string) => err.push(m) };

    expect(await runCli(['init', '--cwd', cwd, '--registry', REGISTRY_DIR, '--yes'], io)).toBe(0);
    expect(
      await runCli(['theme', '--cwd', cwd, '--corners', 'circle', '--px', '3'], io),
    ).toBe(0);
    expect(err).toHaveLength(0);

    const overridePath = join(cwd, 'styles/masitas/tokens.override.css');
    expect(existsSync(overridePath)).toBe(true);
    const css = readFileSync(overridePath, 'utf8');
    expect(css).toContain('circle');
    expect(css).toContain('--ms-px: 3px;');
  });
});
