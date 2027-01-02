'use client';

import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ImgHTMLAttributes,
  type ReactNode,
} from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './pixel-image.css';

export interface PixelImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'loading'> {
  /** Relación de aspecto del contenedor (`'16/9'`, `'4/3'`, `'1/1'`, `'21/9'`, `'auto'`, etc.) para evitar CLS. */
  aspectRatio?: string;
  /** Ajuste de la imagen dentro del marco. */
  fit?: 'cover' | 'contain' | 'fill';
  /** Activa `image-rendering: pixelated` para sprites y arte pixel art nítido. */
  pixelated?: boolean;
  /** Prioriza la carga LCP (`fetchPriority="high"` + `loading="eager"`). */
  priority?: boolean;
  /** Estrategia de carga diferida (ignorada si `priority` es `true`). */
  loading?: 'lazy' | 'eager';
  /** Pie de foto opcional renderizado en `<figcaption>`. */
  caption?: ReactNode;
  /** Contenido alternativo si la imagen falla al cargar. */
  fallback?: ReactNode;
  /** Permite ampliar la imagen en un lightbox `<dialog>` nativo al hacer clic. */
  zoomable?: boolean;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export const PixelImage = forwardRef<HTMLImageElement, PixelImageProps>(function PixelImage(
  {
    src,
    alt = '',
    aspectRatio = '16/9',
    fit = 'cover',
    pixelated = false,
    priority = false,
    loading = 'lazy',
    decoding = 'async',
    caption,
    fallback,
    zoomable = false,
    corners,
    borderStyle,
    className,
    style,
    onError,
    ...rest
  },
  ref,
) {
  const [failed, setFailed] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (zoomOpen && !dialog.open) {
      dialog.showModal();
    } else if (!zoomOpen && dialog.open) {
      dialog.close();
    }
  }, [zoomOpen]);

  const frameStyle = {
    ...(aspectRatio !== 'auto' ? { aspectRatio } : {}),
    ...style,
  } as CSSProperties;

  const imgProps: ImgHTMLAttributes<HTMLImageElement> = {
    ...rest,
    src,
    alt,
    loading: priority ? 'eager' : loading,
    decoding,
    ...(priority ? { fetchPriority: 'high' as const } : {}),
  };

  return (
    <figure className={cx('ms-pimg', className)}>
      <div
        className={cx(
          'ms-pimg__frame',
          zoomable && !failed && 'ms-pimg__frame--zoomable',
          cornerClasses(corners, borderStyle),
        )}
        style={frameStyle}
      >
        {failed || !src ? (
          <div className="ms-pimg__fallback" role="img" aria-label={alt || 'Imagen no disponible'}>
            {fallback ?? (
              <>
                <PixelIcon name="warning" size={24} />
                <span>{alt || 'Imagen no disponible'}</span>
              </>
            )}
          </div>
        ) : (
          <img
            ref={ref}
            className={cx(
              'ms-pimg__img',
              `ms-pimg__img--${fit}`,
              pixelated && 'ms-pimg__img--pixelated',
            )}
            onError={(e) => {
              setFailed(true);
              onError?.(e);
            }}
            {...imgProps}
          />
        )}

        {zoomable && !failed && src && (
          <button
            type="button"
            className="ms-pimg__zoom-btn"
            aria-label={`Ampliar imagen${alt ? `: ${alt}` : ''}`}
            onClick={() => setZoomOpen(true)}
          >
            <PixelIcon name="search" size={14} />
          </button>
        )}
      </div>

      {caption && <figcaption className="ms-pimg__caption">{caption}</figcaption>}

      {zoomable && (
        <dialog
          ref={dialogRef}
          className="ms-pimg__lightbox"
          aria-label={alt || 'Vista ampliada'}
          onClose={() => setZoomOpen(false)}
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomOpen(false);
          }}
        >
          {zoomOpen && (
            <div className="ms-pimg__lightbox-inner">
              <button
                type="button"
                className="ms-pimg__lightbox-close"
                aria-label="Cerrar vista ampliada"
                onClick={() => setZoomOpen(false)}
              >
                <PixelIcon name="close" size={14} />
              </button>
              {src && (
                <img
                  src={src}
                  alt={alt}
                  className={cx('ms-pimg__lightbox-img', pixelated && 'ms-pimg__img--pixelated')}
                />
              )}
              {caption && <div className="ms-pimg__lightbox-cap">{caption}</div>}
            </div>
          )}
        </dialog>
      )}
    </figure>
  );
});
