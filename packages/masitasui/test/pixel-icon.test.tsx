import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, expect, it } from 'vitest';
import { createPixelIcon, PixelIcon } from '../src/pixel-art/pixel-icon/pixel-icon';

describe('PixelIcon', () => {
  it('hides decorative icons from assistive technology by default', () => {
    const { container } = render(<PixelIcon name="heart" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });

  it('exposes role="img" and passes axe when label is provided', async () => {
    const { container } = render(<PixelIcon name="star" label="Favorito" size={24} />);
    expect(screen.getByRole('img', { name: 'Favorito' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('creates reusable custom icons from matrices', () => {
    const Sword = createPixelIcon(['..#', '.#.', '#..'], 'SwordIcon');
    render(<Sword label="Espada" />);
    expect(screen.getByRole('img', { name: 'Espada' })).toBeInTheDocument();
  });
});
