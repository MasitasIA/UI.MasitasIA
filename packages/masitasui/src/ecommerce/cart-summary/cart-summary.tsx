'use client';

import { forwardRef, useState, type FormEvent, type HTMLAttributes, type ReactNode } from 'react';
import { Badge } from '../../core/badge/badge';
import { Button } from '../../core/button/button';
import { Input } from '../../core/input/input';
import { Progress } from '../../data-viz/progress/progress';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import './cart-summary.css';

export interface CartSummaryProps extends HTMLAttributes<HTMLDivElement> {
  subtotal: number;
  shipping?: number;
  discount?: number;
  tax?: number;
  currency?: string;
  locale?: string;
  /** Umbral para mostrar barra de progreso hacia envío gratis. */
  freeShippingThreshold?: number;
  /** Callback al aplicar código de cupón (si se omite, oculta el campo de cupón). */
  onApplyCoupon?: (code: string) => void;
  couponPlaceholder?: string;
  /** Etiqueta y callback del botón principal de pago. */
  checkoutLabel?: string;
  onCheckout?: () => void;
  checkoutDisabled?: boolean;
  /** Contenido adicional debajo del botón (ej. sellos de pago seguro). */
  footerNote?: ReactNode;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

function fmt(amount: number, currency: string, locale: string): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export const CartSummary = forwardRef<HTMLDivElement, CartSummaryProps>(function CartSummary(
  {
    subtotal,
    shipping = 0,
    discount = 0,
    tax = 0,
    currency = 'USD',
    locale = 'en-US',
    freeShippingThreshold,
    onApplyCoupon,
    couponPlaceholder = 'Código de cupón',
    checkoutLabel = 'Finalizar compra',
    onCheckout,
    checkoutDisabled = false,
    footerNote,
    corners,
    borderStyle,
    className,
    ...rest
  },
  ref,
) {
  const [coupon, setCoupon] = useState('');
  const effectiveShipping =
    freeShippingThreshold !== undefined && subtotal >= freeShippingThreshold ? 0 : shipping;
  const total = Math.max(0, subtotal - discount + effectiveShipping + tax);

  const remainingForFree =
    freeShippingThreshold !== undefined ? Math.max(0, freeShippingThreshold - subtotal) : 0;

  const handleCouponSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!coupon.trim()) return;
    onApplyCoupon?.(coupon.trim());
  };

  return (
    <div
      ref={ref}
      className={cx('ms-cart-summary', cornerClasses(corners, borderStyle), className)}
      {...rest}
    >
      <h3 className="ms-cart-summary__title">RESUMEN DEL PEDIDO</h3>

      {freeShippingThreshold !== undefined && freeShippingThreshold > 0 && (
        <div className="ms-cart-summary__shipping-bar">
          <Progress
            value={Math.min(subtotal, freeShippingThreshold)}
            max={freeShippingThreshold}
            tone={remainingForFree === 0 ? 'success' : 'primary'}
            label={
              remainingForFree === 0
                ? '¡Desbloqueaste envío gratis!'
                : `Te faltan ${fmt(remainingForFree, currency, locale)} para envío gratis`
            }
          />
        </div>
      )}

      <dl className="ms-cart-summary__rows">
        <div className="ms-cart-summary__row">
          <dt>Subtotal</dt>
          <dd>{fmt(subtotal, currency, locale)}</dd>
        </div>
        <div className="ms-cart-summary__row">
          <dt>Envío</dt>
          <dd>
            {effectiveShipping === 0 ? (
              <Badge tone="success">Gratis</Badge>
            ) : (
              fmt(effectiveShipping, currency, locale)
            )}
          </dd>
        </div>
        {discount > 0 && (
          <div className="ms-cart-summary__row ms-cart-summary__row--discount">
            <dt>Descuento</dt>
            <dd>−{fmt(discount, currency, locale)}</dd>
          </div>
        )}
        {tax > 0 && (
          <div className="ms-cart-summary__row">
            <dt>Impuestos</dt>
            <dd>{fmt(tax, currency, locale)}</dd>
          </div>
        )}
        <div className="ms-cart-summary__row ms-cart-summary__row--total">
          <dt>Total</dt>
          <dd>{fmt(total, currency, locale)}</dd>
        </div>
      </dl>

      {onApplyCoupon && (
        <form className="ms-cart-summary__coupon" onSubmit={handleCouponSubmit}>
          <Input
            size="sm"
            aria-label="Código de cupón"
            placeholder={couponPlaceholder}
            value={coupon}
            onChange={(e) => setCoupon(e.target.value)}
          />
          <Button type="submit" size="sm" variant="outline">
            Aplicar
          </Button>
        </form>
      )}

      {onCheckout && (
        <Button fullWidth disabled={checkoutDisabled} onClick={onCheckout}>
          {checkoutLabel} · {fmt(total, currency, locale)}
        </Button>
      )}

      {footerNote && <div className="ms-cart-summary__note">{footerNote}</div>}
    </div>
  );
});
