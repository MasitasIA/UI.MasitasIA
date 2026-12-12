import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as MasitasBarrel from 'masitasui';
import { CountUp } from '../src/animations/count-up/count-up';
import { Typewriter } from '../src/animations/typewriter/typewriter';
import { ClickParticles } from '../src/effects/click-particles/click-particles';
import { PixelAvatar } from '../src/pixel-art/pixel-avatar/pixel-avatar';
import { PixelCard } from '../src/pixel-art/pixel-card/pixel-card';
import { PixelSprite } from '../src/pixel-art/pixel-sprite/pixel-sprite';

describe('Creative & Pixel Art component behavior', () => {
  it('generates deterministic SVG output in PixelAvatar for identical seeds', () => {
    const a1 = render(<PixelAvatar seed="masita-1" />);
    const a2 = render(<PixelAvatar seed="masita-1" />);
    const b = render(<PixelAvatar seed="otra-semilla" />);

    expect(a1.container.innerHTML).toBe(a2.container.innerHTML);
    expect(a1.container.innerHTML).not.toBe(b.container.innerHTML);
  });

  it('animates PixelSprite frames over time and stops when playing=false', () => {
    vi.useFakeTimers();
    const frames = [['#..'], ['..#']];
    const colors = { '#': '#ff0000' };

    try {
      const { container, rerender } = render(
        <PixelSprite frames={frames} colors={colors} fps={2} playing />,
      );
      const pathBefore = container.querySelector('path')?.getAttribute('d');

      act(() => {
        vi.advanceTimersByTime(550);
      });
      const pathAfter = container.querySelector('path')?.getAttribute('d');
      expect(pathAfter).not.toBe(pathBefore);

      rerender(<PixelSprite frames={frames} colors={colors} fps={2} playing={false} />);
      const frozen = container.querySelector('path')?.getAttribute('d');
      act(() => {
        vi.advanceTimersByTime(1500);
      });
      expect(container.querySelector('path')?.getAttribute('d')).toBe(frozen);
    } finally {
      vi.useRealTimers();
    }
  });

  it('reveals Typewriter progressively, skips on click, and calls onComplete', () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();

    try {
      const { container } = render(<Typewriter text="Hola" speed={50} onComplete={onComplete} />);
      const visible = () => container.querySelector('[aria-hidden="true"]')?.textContent;

      expect(visible()).toBe('');
      act(() => {
        vi.advanceTimersByTime(100);
      });
      expect(visible()).toBe('Ho');

      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(visible()).toBe('Hola');
      expect(onComplete).toHaveBeenCalled();

      // Clic completa inmediatamente
      const second = render(<Typewriter text="MasitasUI" speed={100} />);
      fireEvent.click(second.container.querySelector('.ms-typewriter')!);
      expect(second.container.querySelector('[aria-hidden="true"]')?.textContent).toBe('MasitasUI');
    } finally {
      vi.useRealTimers();
    }
  });

  it('steps CountUp to final value with prefix and suffix', () => {
    vi.useFakeTimers();
    try {
      const { container } = render(
        <CountUp from={0} to={100} duration={200} steps={4} prefix="$" suffix="+" />,
      );
      act(() => {
        vi.advanceTimersByTime(300);
      });
      expect(container.querySelector('[aria-hidden="true"]')?.textContent).toBe('$100+');
    } finally {
      vi.useRealTimers();
    }
  });

  it('spawns and cleans up square particles in ClickParticles', () => {
    vi.useFakeTimers();
    try {
      const { container } = render(
        <ClickParticles count={6}>
          <button type="button">Pulsar</button>
        </ClickParticles>,
      );

      fireEvent.click(screen.getByRole('button', { name: 'Pulsar' }));
      expect(container.querySelectorAll('.ms-particles__dot')).toHaveLength(6);

      act(() => {
        vi.advanceTimersByTime(500);
      });
      expect(container.querySelectorAll('.ms-particles__dot')).toHaveLength(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it('updates spotlight CSS variables in PixelCard on pointer move', () => {
    const { container } = render(<PixelCard title="Carta" spotlight />);
    const card = container.querySelector('.ms-pcard') as HTMLElement;
    vi.spyOn(card, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 100,
      right: 200,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => {},
    });

    fireEvent.pointerMove(card, { clientX: 50, clientY: 25 });
    expect(card.style.getPropertyValue('--ms-pcard-x')).toBe('25%');
    expect(card.style.getPropertyValue('--ms-pcard-y')).toBe('25%');
  });

  it('exports public components and utilities from the main package barrel', () => {
    expect(MasitasBarrel.Button).toBeDefined();
    expect(MasitasBarrel.PixelCard).toBeDefined();
    expect(MasitasBarrel.PixelBackground).toBeDefined();
    expect(MasitasBarrel.DataTable).toBeDefined();
    expect(MasitasBarrel.MasitasProvider).toBeDefined();
    expect(MasitasBarrel.createTheme).toBeTypeOf('function');
    expect(MasitasBarrel.createPixelIcon).toBeTypeOf('function');
  });
});
