import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import {
  PixelDissolve,
  PixelGlitchTransition,
  PixelShatter,
  PixelWipe,
} from '../src';

describe('v0.9.0 — Categoría Transitions (PixelShatter, PixelDissolve, PixelWipe, PixelGlitchTransition)', () => {
  it('PixelShatter alterna escenas A → B con triggerOnClick, dispara callbacks y pasa vitest-axe', async () => {
    const user = userEvent.setup();
    const onStart = vi.fn();
    const onEnd = vi.fn();

    const { container } = render(
      <PixelShatter
        triggerOnClick
        blockSize="mixed"
        physics="explode"
        duration={60}
        onTransitionStart={onStart}
        onTransitionEnd={onEnd}
        corners="pixel"
        front={<div>Escena Frontal</div>}
        back={<div>Escena Trasera</div>}
      />,
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute('data-state')).toBe('idle');

    await user.click(root);
    expect(onStart).toHaveBeenCalledWith(true);
    await waitFor(() => expect(onEnd).toHaveBeenCalledWith(true));
    expect(root.getAttribute('data-state')).toBe('shattered');

    expect(await axe(container)).toHaveNoViolations();
  });

  it('PixelShatter modo scroll recorta Sección 1 progresivamente, revela Sección 2 y pasa vitest-axe', async () => {
    const { container } = render(
      <PixelShatter
        mode="scroll"
        progress={0.5}
        scrollHeight={700}
        stageHeight={300}
        fromColor="#ffffff"
        toColor="#140d26"
        front={<div>Sección Superior</div>}
        back={<div>Sección Inferior</div>}
      />,
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute('data-mode')).toBe('scroll');
    expect(root.getAttribute('data-progress')).toBe('0.50');
    const frontLayer = container.querySelector('.ms-shatter-scroll__front') as HTMLElement;
    expect(frontLayer.style.clipPath).toContain('50.00%');

    expect(await axe(container)).toHaveNoViolations();
  });

  it('PixelDissolve soporta Bayer 4x4 / 8x8, transiciona entre escenas y pasa vitest-axe', async () => {
    const onEnd = vi.fn();
    const { container, rerender } = render(
      <PixelDissolve
        active={false}
        matrix="8x8"
        duration={40}
        onTransitionEnd={onEnd}
        front={<div>Vista A</div>}
        back={<div>Vista B</div>}
      />,
    );

    rerender(
      <PixelDissolve
        active={true}
        matrix="8x8"
        duration={40}
        onTransitionEnd={onEnd}
        front={<div>Vista A</div>}
        back={<div>Vista B</div>}
      />,
    );

    await waitFor(() => expect(onEnd).toHaveBeenCalledWith(true));
    expect(screen.getByText('Vista B')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('PixelWipe y PixelGlitchTransition transicionan escenas, disparan callbacks y pasan vitest-axe', async () => {
    const onWipeEnd = vi.fn();
    const onGlitchEnd = vi.fn();

    const { container, rerender } = render(
      <div>
        <PixelWipe
          active={false}
          direction="iris"
          duration={40}
          onTransitionEnd={onWipeEnd}
          front={<span>Wipe A</span>}
          back={<span>Wipe B</span>}
        />
        <PixelGlitchTransition
          active={false}
          intensity="high"
          slices={14}
          chromatic
          duration={40}
          onTransitionEnd={onGlitchEnd}
          front={<span>Canal 1</span>}
          back={<span>Canal 2</span>}
        />
      </div>,
    );

    rerender(
      <div>
        <PixelWipe
          active={true}
          direction="iris"
          duration={40}
          onTransitionEnd={onWipeEnd}
          front={<span>Wipe A</span>}
          back={<span>Wipe B</span>}
        />
        <PixelGlitchTransition
          active={true}
          intensity="high"
          slices={14}
          chromatic
          duration={40}
          onTransitionEnd={onGlitchEnd}
          front={<span>Canal 1</span>}
          back={<span>Canal 2</span>}
        />
      </div>,
    );

    await waitFor(() => expect(onWipeEnd).toHaveBeenCalledWith(true));
    await waitFor(() => expect(onGlitchEnd).toHaveBeenCalledWith(true));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('todos los componentes de transición soportan mode="scroll" con progress controlado y SSR', async () => {
    const { container } = render(
      <div>
        <PixelDissolve mode="scroll" progress={0.65} front={<span>D1</span>} back={<span>D2</span>} />
        <PixelWipe mode="scroll" progress={0.65} direction="iris" front={<span>W1</span>} back={<span>W2</span>} />
        <PixelGlitchTransition mode="scroll" progress={0.65} front={<span>G1</span>} back={<span>G2</span>} />
      </div>,
    );

    expect(container.querySelector('.ms-dissolve-scroll')?.getAttribute('data-progress')).toBe('0.65');
    expect(container.querySelector('.ms-wipe-scroll')?.getAttribute('data-progress')).toBe('0.65');
    expect(container.querySelector('.ms-glitch-tr-scroll')?.getAttribute('data-progress')).toBe('0.65');
    expect(await axe(container)).toHaveNoViolations();

    const html = renderToString(
      <div>
        <PixelShatter front={<span>Shatter A</span>} back={<span>Shatter B</span>} />
        <PixelShatter mode="scroll" progress={0.4} front={<span>Top</span>} back={<span>Bottom</span>} />
        <PixelDissolve mode="scroll" progress={0.4} front={<span>Dissolve A</span>} back={<span>Dissolve B</span>} />
        <PixelWipe mode="scroll" progress={0.4} front={<span>Wipe A</span>} back={<span>Wipe B</span>} />
        <PixelGlitchTransition mode="scroll" progress={0.4} front={<span>Glitch A</span>} back={<span>Glitch B</span>} />
      </div>,
    );

    expect(html).toContain('ms-shatter');
    expect(html).toContain('ms-shatter-scroll');
    expect(html).toContain('ms-dissolve-scroll');
    expect(html).toContain('ms-wipe-scroll');
    expect(html).toContain('ms-glitch-tr-scroll');
  });

  it('las 4 transiciones soportan mode="divider" con pixelSize y borderWidth configurables', async () => {
    const { container } = render(
      <div>
        <PixelShatter mode="divider" height={80} pixelSize={16} borderWidth={3} progress={0.4} />
        <PixelDissolve mode="divider" height={80} pixelSize={12} borderWidth={2} progress={0.4} />
        <PixelWipe mode="divider" height={80} pixelSize={14} borderWidth={2} progress={0.4} />
        <PixelGlitchTransition mode="divider" height={80} pixelSize={12} borderWidth={2} progress={0.4} />
      </div>,
    );

    expect(container.querySelector('.ms-shatter-divider')?.getAttribute('data-mode')).toBe('divider');
    expect(container.querySelector('.ms-dissolve-divider')?.getAttribute('data-mode')).toBe('divider');
    expect(container.querySelector('.ms-wipe-divider')?.getAttribute('data-mode')).toBe('divider');
    expect(container.querySelector('.ms-glitch-tr-divider')?.getAttribute('data-mode')).toBe('divider');
    expect(await axe(container)).toHaveNoViolations();
  });
});
