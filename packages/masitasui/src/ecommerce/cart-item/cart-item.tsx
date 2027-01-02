'use client';

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { IconButton } from '../../core/icon-button/icon-button';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import { PriceTag } from '../price-tag/price-tag';
import { QuantityStepper } from '../quantity-stepper/quantity-stepper';
import './cart-item.css';

export interface CartItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  image: string;
  alt?: string;
  title: ReactNode;
  /** Variante seleccionada (ej. `'Talle M · Carmesí'`). */
  variant?: ReactNode;
  /** Precio unitario. */
  unitPrice: number;
  quantity: number;
  onQuantityChange?: (next: number) => void;
  onRemove?: () => void;
  currency?: string;
  locale?: string;
  maxQuantity?: number;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export const CartItem = forwardRef<HTMLDivElement, CartItemProps>(function CartItem(
  {
    image,
    alt = '',
    title,
    variant,
    unitPrice,
    quantity,
    onQuantityChange,
    onRemove,
    currency = 'USD',
    locale = 'en-US',
    maxQuantity = 20,
    corners,
    borderStyle,
    className,
    ...rest
  },
  ref,
) {
  const lineTotal = unitPrice * Math.max(1, quantity);

  return (
    <div
      ref={ref}
      className={cx('ms-cart-item', cornerClasses(corners, borderStyle), className)}
      {...rest}
    >
      <div className="ms-cart-item__thumb">
        <img
          src={image}
          alt={alt || (typeof title === 'string' ? title : '')}
          loading="lazy"
          decoding="async"
          className="ms-cart-item__img"
        />
      </div>

      <div className="ms-cart-item__info">
        <div className="ms-cart-item__top">
          <div className="ms-cart-item__titles">
            <strong className="ms-cart-item__title">{title}</strong>
            {variant && <span className="ms-cart-item__variant">{variant}</span>}
          </div>
          {onRemove && (
            <IconButton
              size="sm"
              variant="ghost"
              label={`Quitar ${typeof title === 'string' ? title : 'producto'} del carrito`}
              icon={<PixelIcon name="close" size={13} />}
              onClick={onRemove}
            />
          )}
        </div>

        <div className="ms-cart-item__bottom">
          <QuantityStepper
            size="sm"
            value={quantity}
            min={1}
            max={maxQuantity}
            onValueChange={onQuantityChange}
          />
          <PriceTag price={lineTotal} currency={currency} locale={locale} size="sm" />
        </div>
      </div>
    </div>
  );
});
