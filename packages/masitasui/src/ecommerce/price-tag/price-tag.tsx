import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import './price-tag.css';

export interface PriceTagProps extends HTMLAttributes<HTMLDivElement> {
  /** Precio actual del producto o plan. */
  price: number;
  /** Precio anterior para mostrar tachado y calcular el porcentaje de descuento. */
  compareAtPrice?: number;
  /** Código de moneda ISO 4217 (`'USD'`, `'ARS'`, `'EUR'`, etc.). */
  currency?: string;
  /** Locale para formateo monetario (`'es-AR'`, `'en-US'`, `'es-ES'`). */
  locale?: string;
  /** Sufijo opcional de recurrencia (ej. `'/mes'`). */
  period?: string;
  /** Tamaño visual. */
  size?: 'sm' | 'md' | 'lg';
  /** Muestra automáticamente la insignia de descuento (`-20%`) si `compareAtPrice > price`. */
  showDiscount?: boolean;
}

function formatMoney(amount: number, currency: string, locale: string): string {
  if (!Number.isFinite(amount)) return '—';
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

export const PriceTag = forwardRef<HTMLDivElement, PriceTagProps>(function PriceTag(
  {
    price,
    compareAtPrice,
    currency = 'USD',
    locale = 'en-US',
    period,
    size = 'md',
    showDiscount = true,
    className,
    ...rest
  },
  ref,
) {
  const hasDiscount =
    compareAtPrice !== undefined &&
    Number.isFinite(compareAtPrice) &&
    Number.isFinite(price) &&
    compareAtPrice > price &&
    compareAtPrice > 0;

  const discountPct = hasDiscount
    ? Math.round(((compareAtPrice! - price) / compareAtPrice!) * 100)
    : 0;

  return (
    <div ref={ref} className={cx('ms-price', `ms-price--${size}`, className)} {...rest}>
      <span className="ms-price__current">
        {formatMoney(price, currency, locale)}
        {period && <span className="ms-price__period">{period}</span>}
      </span>
      {hasDiscount && (
        <s className="ms-price__compare" aria-label={`Precio anterior ${formatMoney(compareAtPrice!, currency, locale)}`}>
          {formatMoney(compareAtPrice!, currency, locale)}
        </s>
      )}
      {hasDiscount && showDiscount && discountPct > 0 && (
        <span className="ms-price__discount">-{discountPct}%</span>
      )}
    </div>
  );
});
