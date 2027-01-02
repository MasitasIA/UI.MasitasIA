'use client';

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { Badge } from '../../core/badge/badge';
import { Button } from '../../core/button/button';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import { PriceTag } from '../price-tag/price-tag';
import { RatingStars } from '../rating-stars/rating-stars';
import './product-card.css';

export interface ProductCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** URL de la foto del producto. */
  image: string;
  /** Texto alternativo de la foto. */
  alt?: string;
  /** Nombre del producto. */
  title: ReactNode;
  /** Categoría o marca superior. */
  category?: ReactNode;
  /** Precio actual. */
  price: number;
  /** Precio anterior para mostrar descuento automático. */
  compareAtPrice?: number;
  currency?: string;
  locale?: string;
  /** Valoración promedio (0–5). */
  rating?: number;
  /** Cantidad de reseñas. */
  reviewCount?: number;
  /** Insignia destacada sobre la foto (ej. `'NUEVO'`, `'TOP'`). */
  badge?: ReactNode;
  /** Indica si hay stock disponible. */
  inStock?: boolean;
  /** Etiqueta del botón principal. */
  addToCartLabel?: string;
  /** Callback al pulsar agregar al carrito. */
  onAddToCart?: () => void;
  /** Callback opcional de vista rápida. */
  onQuickView?: () => void;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export const ProductCard = forwardRef<HTMLElement, ProductCardProps>(function ProductCard(
  {
    image,
    alt = '',
    title,
    category,
    price,
    compareAtPrice,
    currency = 'USD',
    locale = 'en-US',
    rating,
    reviewCount,
    badge,
    inStock = true,
    addToCartLabel = 'Agregar al carrito',
    onAddToCart,
    onQuickView,
    corners,
    borderStyle,
    className,
    ...rest
  },
  ref,
) {
  return (
    <article
      ref={ref}
      className={cx(
        'ms-prod-card',
        !inStock && 'ms-prod-card--out',
        cornerClasses(corners, borderStyle),
        className,
      )}
      {...rest}
    >
      <div className="ms-prod-card__media">
        <img
          src={image}
          alt={alt || (typeof title === 'string' ? title : '')}
          loading="lazy"
          decoding="async"
          className="ms-prod-card__img"
        />
        {badge && (
          <div className="ms-prod-card__badge">
            <Badge tone="primary" variant="solid">
              {badge}
            </Badge>
          </div>
        )}
        {!inStock && (
          <div className="ms-prod-card__soldout">
            <Badge tone="neutral" variant="solid">
              SIN STOCK
            </Badge>
          </div>
        )}
      </div>

      <div className="ms-prod-card__body">
        {category && <span className="ms-prod-card__cat">{category}</span>}
        <h3 className="ms-prod-card__title">{title}</h3>

        {rating !== undefined && (
          <RatingStars value={rating} count={reviewCount} size="sm" showValue readOnly />
        )}

        <PriceTag
          price={price}
          compareAtPrice={compareAtPrice}
          currency={currency}
          locale={locale}
          size="md"
        />

        {(onAddToCart || onQuickView) && (
          <div className="ms-prod-card__actions">
            {onAddToCart && (
              <Button
                size="sm"
                fullWidth
                disabled={!inStock}
                leftIcon={<PixelIcon name="plus" size={13} />}
                onClick={onAddToCart}
              >
                {inStock ? addToCartLabel : 'Agotado'}
              </Button>
            )}
            {onQuickView && (
              <Button size="sm" variant="outline" onClick={onQuickView}>
                Ver detalle
              </Button>
            )}
          </div>
        )}
      </div>
    </article>
  );
});
