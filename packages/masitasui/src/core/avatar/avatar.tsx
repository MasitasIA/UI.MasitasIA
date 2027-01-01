'use client';

import { forwardRef, useState, type HTMLAttributes } from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import './avatar.css';

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';
export type AvatarStatus = 'online' | 'busy' | 'away' | 'offline';

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** Nombre completo o alias del usuario; se usa para generar iniciales y color determinista. */
  name: string;
  /** Imagen opcional del usuario; si falla o se omite se muestran iniciales. */
  src?: string;
  size?: AvatarSize;
  status?: AvatarStatus;
  /** Geometría Pixel Art (incluye `'circle'` para avatares circulares pixel art). */
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

const TONES = ['primary', 'secondary', 'accent', 'info'] as const;

function hashName(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { name, src, size = 'md', status, corners, borderStyle, className, ...rest },
  ref,
) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const tone = TONES[hashName(name) % TONES.length];
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <span
      ref={ref}
      role="img"
      aria-label={status ? `${name} (${status})` : name}
      className={cx(
        'ms-avatar',
        `ms-avatar--${size}`,
        `ms-avatar--${tone}`,
        cornerClasses(corners, borderStyle),
        className,
      )}
      {...rest}
    >
      {showImage ? (
        <img
          src={src}
          alt=""
          className="ms-avatar__img"
          onError={() => setFailedSrc(src ?? null)}
        />
      ) : (
        <span className="ms-avatar__initials" aria-hidden="true">
          {getInitials(name)}
        </span>
      )}
      {status && (
        <span
          className={cx('ms-avatar__status', `ms-avatar__status--${status}`)}
          aria-hidden="true"
        />
      )}
    </span>
  );
});
