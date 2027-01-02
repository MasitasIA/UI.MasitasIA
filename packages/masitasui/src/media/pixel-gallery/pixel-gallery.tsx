'use client';

import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './pixel-gallery.css';

export interface PixelGalleryItem {
  id: string;
  src: string;
  alt: string;
  caption?: ReactNode;
}

export interface PixelGalleryProps extends HTMLAttributes<HTMLDivElement> {
  items: readonly PixelGalleryItem[];
  columns?: 2 | 3 | 4;
  aspectRatio?: string;
  pixelated?: boolean;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export const PixelGallery = forwardRef<HTMLDivElement, PixelGalleryProps>(function PixelGallery(
  {
    items,
    columns = 3,
    aspectRatio = '4/3',
    pixelated = false,
    corners,
    borderStyle,
    className,
    ...rest
  },
  ref,
) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeIndex !== null && !dialog.open) {
      dialog.showModal();
    } else if (activeIndex === null && dialog.open) {
      dialog.close();
    }
  }, [activeIndex]);

  const current = activeIndex !== null ? items[activeIndex] : undefined;

  const goPrev = () => {
    if (items.length === 0) return;
    setActiveIndex((idx) => (idx === null ? 0 : (idx - 1 + items.length) % items.length));
  };

  const goNext = () => {
    if (items.length === 0) return;
    setActiveIndex((idx) => (idx === null ? 0 : (idx + 1) % items.length));
  };

  return (
    <div ref={ref} className={cx('ms-gallery', className)} {...rest}>
      <div className={cx('ms-gallery__grid', `ms-gallery__grid--cols-${columns}`)}>
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={cx('ms-gallery__tile', cornerClasses(corners, borderStyle))}
            style={{ aspectRatio }}
            aria-label={`Abrir imagen ${idx + 1} de ${items.length}: ${item.alt}`}
            onClick={() => setActiveIndex(idx)}
          >
            <img
              src={item.src}
              alt={item.alt}
              loading="lazy"
              decoding="async"
              className={cx('ms-gallery__img', pixelated && 'ms-gallery__img--pixelated')}
            />
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="ms-gallery__lightbox"
        aria-label={current ? current.alt : 'Galería de imágenes'}
        onClose={() => setActiveIndex(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            goPrev();
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            goNext();
          }
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) setActiveIndex(null);
        }}
      >
        {current && (
          <div className="ms-gallery__lightbox-inner">
            <div className="ms-gallery__lightbox-bar">
              <span className="ms-gallery__counter">
                {(activeIndex ?? 0) + 1} / {items.length}
              </span>
              <div className="ms-gallery__lightbox-actions">
                <button
                  type="button"
                  className="ms-gallery__ctrl"
                  aria-label="Imagen anterior"
                  onClick={goPrev}
                >
                  <PixelIcon name="arrow-left" size={14} />
                </button>
                <button
                  type="button"
                  className="ms-gallery__ctrl"
                  aria-label="Imagen siguiente"
                  onClick={goNext}
                >
                  <PixelIcon name="arrow-right" size={14} />
                </button>
                <button
                  type="button"
                  className="ms-gallery__ctrl"
                  aria-label="Cerrar galería"
                  onClick={() => setActiveIndex(null)}
                >
                  <PixelIcon name="close" size={14} />
                </button>
              </div>
            </div>
            <img
              src={current.src}
              alt={current.alt}
              className={cx('ms-gallery__full', pixelated && 'ms-gallery__img--pixelated')}
            />
            {current.caption && <div className="ms-gallery__caption">{current.caption}</div>}
          </div>
        )}
      </dialog>
    </div>
  );
});
