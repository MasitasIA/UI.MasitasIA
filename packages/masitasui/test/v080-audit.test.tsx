import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import {
  Button,
  Card,
  CardBody,
  DitherGradient,
  MasitasProvider,
  PixelFrame,
  Progress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '../src';

const SRC_ROOT = resolve(process.cwd(), 'packages/masitasui/src');
const CATEGORIES = [
  'core',
  'layouts',
  'pixel-art',
  'backgrounds',
  'animations',
  'transitions',
  'effects',
  'cursor-effects',
  'media',
  'ecommerce',
  'data-viz',
] as const;

describe('v0.8.0 — Gran Auditoría Integral (guardias de los 78 componentes)', () => {
  it('todos los componentes que usan hooks de React declaran "use client" para Next.js App Router', () => {
    const missing: string[] = [];
    for (const cat of CATEGORIES) {
      const catDir = join(SRC_ROOT, cat);
      for (const name of readdirSync(catDir)) {
        const dir = join(catDir, name);
        if (!statSync(dir).isDirectory()) continue;
        const tsxPath = join(dir, `${name}.tsx`);
        if (!existsSync(tsxPath)) continue;
        const tsx = readFileSync(tsxPath, 'utf8');
        const usesClientHooks =
          /\b(useState|useEffect|useRef|useCallback|useMemo|useId|useContext|useLayoutEffect|createContext)\b/.test(
            tsx,
          );
        const hasUseClient = /^['"]use client['"];?/.test(tsx.trimStart());
        if (usesClientHooks && !hasUseClient) {
          missing.push(`${cat}/${name}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('todas las hojas CSS viven en @layer masitas y todos los @keyframes respetan prefers-reduced-motion', () => {
    const withoutLayer: string[] = [];
    const withoutReducedMotion: string[] = [];

    for (const cat of CATEGORIES) {
      const catDir = join(SRC_ROOT, cat);
      for (const name of readdirSync(catDir)) {
        const dir = join(catDir, name);
        if (!statSync(dir).isDirectory()) continue;
        const cssPath = join(dir, `${name}.css`);
        if (!existsSync(cssPath)) continue;
        const css = readFileSync(cssPath, 'utf8');
        if (!css.includes('@layer masitas')) {
          withoutLayer.push(`${cat}/${name}`);
        }
        if (/@keyframes\b/.test(css) && !css.includes('prefers-reduced-motion')) {
          withoutReducedMotion.push(`${cat}/${name}`);
        }
      }
    }

    expect(withoutLayer).toEqual([]);
    expect(withoutReducedMotion).toEqual([]);
  });

  it('todos los componentes con corners/borderStyle los documentan en su .meta.ts junto con a11y', () => {
    const missingDocs: string[] = [];
    let componentCount = 0;

    for (const cat of CATEGORIES) {
      const catDir = join(SRC_ROOT, cat);
      for (const name of readdirSync(catDir)) {
        const dir = join(catDir, name);
        if (!statSync(dir).isDirectory()) continue;
        componentCount++;
        const tsxPath = join(dir, `${name}.tsx`);
        const metaPath = join(dir, `${name}.meta.ts`);
        const tsx = existsSync(tsxPath) ? readFileSync(tsxPath, 'utf8') : '';
        const meta = existsSync(metaPath) ? readFileSync(metaPath, 'utf8') : '';

        if (!meta.includes('a11y:')) missingDocs.push(`${cat}/${name}:a11y`);
        if (/\bcorners\?:/.test(tsx) && !meta.includes("name: 'corners'")) {
          missingDocs.push(`${cat}/${name}:corners`);
        }
        if (/\bborderStyle\?:/.test(tsx) && !meta.includes("name: 'borderStyle'")) {
          missingDocs.push(`${cat}/${name}:borderStyle`);
        }
      }
    }

    expect(componentCount).toBe(103);
    expect(missingDocs).toEqual([]);
  });

  it('tokens.css declara soporte completo de High Contrast (@media (forced-colors: active)) con system colors', () => {
    const tokensCss = readFileSync(join(SRC_ROOT, 'styles', 'tokens.css'), 'utf8');
    expect(tokensCss).toContain('@media (forced-colors: active)');
    expect(tokensCss).toContain('CanvasText');
    expect(tokensCss).toContain('ButtonText');
    expect(tokensCss).toContain('Highlight');
    expect(tokensCss).toContain('clip-path: none');
  });

  it('los componentes corregidos en v0.8.0 (DitherGradient, Progress, Table, PixelFrame) renderizan en SSR sin errores', () => {
    const html = renderToString(
      <MasitasProvider defaultTheme="dark" defaultCorners="pixel-xl" defaultCornersScope="all">
        <DitherGradient>Fondo</DitherGradient>
        <Progress label="Auditoría" value={80} showValue />
        <Table caption="Resumen">
          <TableHead>
            <TableRow>
              <TableHeaderCell>Col</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell>OK</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <PixelFrame corners="circle" borderStyle="double" size={64}>
          <Button corners="pill" borderStyle="bevel">
            OK
          </Button>
        </PixelFrame>
        <Card corners="pixel-xl" borderStyle="double">
          <CardBody>Listo</CardBody>
        </Card>
      </MasitasProvider>,
    );

    expect(html).toContain('Auditoría');
    expect(html).toContain('Resumen');
    expect(html).toContain('ms-corners-circle');
  });
});
