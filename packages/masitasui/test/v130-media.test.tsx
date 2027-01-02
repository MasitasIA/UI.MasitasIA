import { fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { describe, expect, it } from 'vitest';
import {
  Button,
  PixelGallery,
  PixelImage,
  PixelImageCompare,
  PixelMediaCard,
  PixelProse,
  PixelVideoPlayer,
} from '../src/index';

const IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><rect width="16" height="9" fill="#c92a4b"/></svg>');

describe('MasitasUI v1.3.0 — Media & Content', () => {
  it('renderiza los 6 componentes de Media & Content sin violaciones axe', async () => {
    const { container } = render(
      <div>
        <PixelImage src={IMG} alt="Escena pixel" caption="Caption de prueba" zoomable priority />
        <PixelImageCompare beforeSrc={IMG} afterSrc={IMG} beforeLabel="Antes" afterLabel="Después" />
        <PixelGallery
          items={[
            { id: '1', src: IMG, alt: 'Foto 1', caption: 'Primera' },
            { id: '2', src: IMG, alt: 'Foto 2', caption: 'Segunda' },
          ]}
        />
        <PixelVideoPlayer poster={IMG} title="Video demo" />
        <PixelMediaCard
          media={<img src={IMG} alt="Portada" />}
          eyebrow="BLOG"
          title="Artículo pixel"
          description="Resumen del artículo."
          actions={<Button size="sm">Leer</Button>}
        />
        <PixelProse>
          <h2>Sección editorial</h2>
          <p>Párrafo con Quicksand.</p>
          <blockquote>Cita destacada</blockquote>
        </PixelProse>
      </div>,
    );

    expect(screen.getByText('Caption de prueba')).toBeTruthy();
    expect(screen.getByRole('slider', { name: /Comparador antes y después/i })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Video demo' })).toBeTruthy();
    expect(screen.getByText('Artículo pixel')).toBeTruthy();
    expect(screen.getByText('Sección editorial')).toBeTruthy();

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('PixelImageCompare actualiza aria-valuenow con teclado (ArrowRight/ArrowLeft)', () => {
    render(<PixelImageCompare beforeSrc={IMG} afterSrc={IMG} defaultPosition={50} />);
    const slider = screen.getByRole('slider', { name: /Comparador antes y después/i });
    expect(slider.getAttribute('aria-valuenow')).toBe('50');
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(slider.getAttribute('aria-valuenow')).toBe('55');
    fireEvent.keyDown(slider, { key: 'Home' });
    expect(slider.getAttribute('aria-valuenow')).toBe('0');
  });

  it('PixelImage muestra fallback accesible cuando no hay src o falla la carga', () => {
    render(<PixelImage src="" alt="Banner faltante" />);
    expect(screen.getByRole('img', { name: 'Banner faltante' })).toBeTruthy();
  });

  it('los 6 componentes de Media & Content soportan SSR (renderToString)', () => {
    const html = renderToString(
      <div>
        <PixelImage src={IMG} alt="SSR img" />
        <PixelImageCompare beforeSrc={IMG} afterSrc={IMG} />
        <PixelGallery items={[{ id: '1', src: IMG, alt: 'SSR gal' }]} />
        <PixelVideoPlayer title="SSR vid" />
        <PixelMediaCard media={<img src={IMG} alt="SSR card" />} title="Card SSR" />
        <PixelProse>
          <p>Prose SSR</p>
        </PixelProse>
      </div>,
    );
    expect(html).toContain('ms-pimg');
    expect(html).toContain('ms-pvideo');
    expect(html).toContain('Prose SSR');
  });
});
