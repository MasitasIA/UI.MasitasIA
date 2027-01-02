import { render, screen, fireEvent } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import {
  CartItem,
  CartSummary,
  PriceTag,
  ProductCard,
  QuantityStepper,
  RatingStars,
} from '../src/index';

describe('MasitasUI v1.4.0 — E-Commerce (6 componentes)', () => {
  it('PriceTag calcula porcentaje de descuento automáticamente y respeta formato de moneda', () => {
    render(<PriceTag price={89} compareAtPrice={120} currency="USD" locale="en-US" />);
    expect(screen.getByText('$89')).toBeTruthy();
    expect(screen.getByText('$120')).toBeTruthy();
    expect(screen.getByText('-26%')).toBeTruthy();
  });

  it('RatingStars soporta modo interactivo por teclado y clic', () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <RatingStars value={3} readOnly={false} onValueChange={onValueChange} count={42} />,
    );
    const slider = screen.getByRole('slider', { name: /Valoración: 3 de 5/i });
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(onValueChange).toHaveBeenCalledWith(4);
    const buttons = container.querySelectorAll<HTMLButtonElement>('.ms-rating__star-btn');
    const fifthStar = buttons.item(4);
    expect(fifthStar).not.toBeNull();
    if (fifthStar) fireEvent.click(fifthStar);
    expect(onValueChange).toHaveBeenCalledWith(5);
    expect(screen.getByText('(42)')).toBeTruthy();
  });

  it('QuantityStepper incrementa, decrementa y respeta límites min y max', () => {
    const onValueChange = vi.fn();
    render(<QuantityStepper value={2} min={1} max={3} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: /Aumentar/i }));
    expect(onValueChange).toHaveBeenCalledWith(3);
    fireEvent.click(screen.getByRole('button', { name: /Disminuir/i }));
    expect(onValueChange).toHaveBeenCalledWith(1);
  });

  it('ProductCard dispara onAddToCart y onQuickView y bloquea compra si está sin stock', () => {
    const onAdd = vi.fn();
    const onQuickView = vi.fn();
    const { rerender } = render(
      <ProductCard
        title="Hoodie Pixel Crimson"
        category="Indumentaria"
        image="/demo/ecommerce/hoodie-crimson.jpg"
        alt="Hoodie Pixel Crimson"
        price={89}
        compareAtPrice={115}
        rating={4.8}
        reviewCount={128}
        onAddToCart={onAdd}
        onQuickView={onQuickView}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Agregar al carrito/i }));
    expect(onAdd).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Ver detalle/i }));
    expect(onQuickView).toHaveBeenCalledTimes(1);

    rerender(
      <ProductCard
        title="Hoodie Pixel Crimson"
        image="/demo/ecommerce/hoodie-crimson.jpg"
        alt="Hoodie Pixel Crimson"
        price={89}
        inStock={false}
        onAddToCart={onAdd}
      />,
    );
    const outBtn = screen.getByRole('button', { name: /Agotado/i }) as HTMLButtonElement;
    expect(outBtn.disabled).toBe(true);
  });

  it('CartItem actualiza cantidad y dispara onRemove', () => {
    const onQuantityChange = vi.fn();
    const onRemove = vi.fn();
    render(
      <CartItem
        title="Teclado Mecánico 65%"
        variant="Switch táctil · ES"
        image="/demo/ecommerce/keyboard-retro.jpg"
        alt="Teclado Mecánico 65%"
        unitPrice={149}
        quantity={2}
        onQuantityChange={onQuantityChange}
        onRemove={onRemove}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Aumentar/i }));
    expect(onQuantityChange).toHaveBeenCalledWith(3);

    fireEvent.click(screen.getByRole('button', { name: /Quitar/i }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('CartSummary aplica cupón y dispara onCheckout con cálculo de totales', () => {
    const onApplyCoupon = vi.fn();
    const onCheckout = vi.fn();
    render(
      <CartSummary
        subtotal={200}
        discount={20}
        shipping={0}
        tax={18}
        currency="USD"
        locale="en-US"
        onApplyCoupon={onApplyCoupon}
        onCheckout={onCheckout}
      />,
    );

    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'MASITA10' } });
    fireEvent.click(screen.getByRole('button', { name: /Aplicar/i }));
    expect(onApplyCoupon).toHaveBeenCalledWith('MASITA10');

    expect(screen.getByText('Gratis')).toBeTruthy();
    expect(screen.getByText('$198')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Finalizar compra/i }));
    expect(onCheckout).toHaveBeenCalledTimes(1);
  });

  it('los 6 componentes de E-Commerce cumplen accesibilidad (vitest-axe) y SSR (renderToString)', async () => {
    const ui = (
      <main>
        <PriceTag price={89} compareAtPrice={120} />
        <RatingStars value={4.5} count={84} />
        <QuantityStepper value={2} onValueChange={() => {}} />
        <ProductCard
          title="Auriculares Estudio"
          image="/demo/ecommerce/headphones-studio.jpg"
          alt="Auriculares Estudio"
          price={199}
          rating={4.9}
          reviewCount={56}
          onAddToCart={() => {}}
        />
        <CartItem
          title="Taza Cerámica Pixel"
          image="/demo/ecommerce/mug-ceramic.jpg"
          alt="Taza Cerámica Pixel"
          unitPrice={24}
          quantity={1}
          onQuantityChange={() => {}}
          onRemove={() => {}}
        />
        <CartSummary subtotal={223} shipping={0} onCheckout={() => {}} />
      </main>
    );

    const html = renderToString(ui);
    expect(html).toContain('Auriculares Estudio');
    expect(html).toContain('Taza Cerámica Pixel');

    const { container } = render(ui);
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });
});
