import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { describe, expect, it } from 'vitest';
import {
  Button,
  PixelCursorFollower,
  PixelCursorMagnet,
  PixelCursorRipple,
  PixelCursorSpotlight,
  PixelCursorTrail,
  PixelFloat,
  PixelGridPattern,
  PixelScrambleText,
  PixelWaves,
} from '../src/index';

describe('MasitasUI v1.2.0 — Cursor Effects, Animations y Backgrounds', () => {
  it('renderiza los 5 componentes de Cursor Effects sin violaciones axe', async () => {
    const { container } = render(
      <div>
        <PixelCursorTrail shape="heart" pixelSize={8}>
          <span>Zona trail</span>
        </PixelCursorTrail>
        <PixelCursorFollower variant="crosshair" size={24}>
          <Button size="sm">Hover aquí</Button>
        </PixelCursorFollower>
        <PixelCursorSpotlight pattern="dither" radius={120}>
          <span>Zona spotlight</span>
        </PixelCursorSpotlight>
        <PixelCursorRipple trigger="both" rings={2}>
          <span>Zona ripple</span>
        </PixelCursorRipple>
        <PixelCursorMagnet strength={0.4}>
          <Button size="sm">Magnético</Button>
        </PixelCursorMagnet>
      </div>,
    );

    expect(screen.getByText('Zona trail')).toBeTruthy();
    expect(screen.getByText('Zona spotlight')).toBeTruthy();
    expect(screen.getByText('Zona ripple')).toBeTruthy();
    expect(container.querySelectorAll('canvas[aria-hidden="true"]').length).toBe(3);

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('soporta scope="global" en Cursor Effects sin bloquear el contenido', () => {
    const { container } = render(
      <PixelCursorTrail scope="global">
        <p>Contenido global</p>
      </PixelCursorTrail>,
    );
    expect(screen.getByText('Contenido global')).toBeTruthy();
    expect(container.querySelector('.ms-cursor-trail__canvas--global')).not.toBeNull();
  });

  it('renderiza PixelScrambleText, PixelFloat, PixelGridPattern y PixelWaves sin violaciones axe', async () => {
    const { container } = render(
      <div>
        <PixelScrambleText text="MASITAS 1.2" trigger="hover" />
        <PixelFloat amplitude={6} duration={1.5}>
          <span>Flotante</span>
        </PixelFloat>
        <PixelGridPattern variant="isometric" cellSize={24}>
          <span>Fondo grilla</span>
        </PixelGridPattern>
        <PixelWaves layers={3} pixelSize={6}>
          <span>Fondo ondas</span>
        </PixelWaves>
      </div>,
    );

    expect(screen.getAllByText('MASITAS 1.2').length).toBeGreaterThan(0);
    expect(screen.getByText('Flotante')).toBeTruthy();
    expect(screen.getByText('Fondo grilla')).toBeTruthy();
    expect(screen.getByText('Fondo ondas')).toBeTruthy();

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('los 9 componentes nuevos soportan SSR (renderToString) sin errores', () => {
    const html = renderToString(
      <div>
        <PixelCursorTrail>Trail</PixelCursorTrail>
        <PixelCursorFollower>Follower</PixelCursorFollower>
        <PixelCursorSpotlight>Spotlight</PixelCursorSpotlight>
        <PixelCursorRipple>Ripple</PixelCursorRipple>
        <PixelCursorMagnet>
          <button type="button">Magnet</button>
        </PixelCursorMagnet>
        <PixelScrambleText text="SSR OK" />
        <PixelFloat>Float</PixelFloat>
        <PixelGridPattern variant="dots">Grid</PixelGridPattern>
        <PixelWaves>Waves</PixelWaves>
      </div>,
    );
    expect(html).toContain('SSR OK');
    expect(html).toContain('ms-pgrid-bg');
    expect(html).toContain('ms-pixel-waves');
  });
});
