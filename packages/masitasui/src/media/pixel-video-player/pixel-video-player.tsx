'use client';

import {
  forwardRef,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { composeRefs } from '../../lib/compose-refs';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './pixel-video-player.css';

export interface PixelVideoPlayerProps extends HTMLAttributes<HTMLDivElement> {
  /** URL del archivo de video (MP4/WebM). */
  src?: string;
  /** Imagen de portada antes de reproducir. */
  poster?: string;
  /** Etiqueta accesible del reproductor. */
  title?: string;
  /** Relación de aspecto del marco (`16/9`, `4/3`, etc.). */
  aspectRatio?: string;
  /** Usa controles nativos del navegador en lugar de la barra pixel art. */
  nativeControls?: boolean;
  loop?: boolean;
  muted?: boolean;
  playsInline?: boolean;
  /** Contenido adicional dentro de `<video>` (por ejemplo `<source>` o `<track kind="captions">`). */
  children?: ReactNode;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

const RATES = [1, 1.5, 2, 0.5] as const;

export const PixelVideoPlayer = forwardRef<HTMLDivElement, PixelVideoPlayerProps>(
  function PixelVideoPlayer(
    {
      src,
      poster,
      title = 'Reproductor de video',
      aspectRatio = '16/9',
      nativeControls = false,
      loop = false,
      muted: initialMuted = false,
      playsInline = true,
      children,
      corners,
      borderStyle,
      className,
      ...rest
    },
    forwardedRef,
  ) {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const [playing, setPlaying] = useState(false);
    const [muted, setMuted] = useState(initialMuted);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [rateIdx, setRateIdx] = useState(0);

    const togglePlay = () => {
      const video = videoRef.current;
      if (!video) return;
      if (video.paused) {
        void video.play().catch(() => {
          // Ignorar rechazo de autoplay si no hay fuente reproducible
        });
      } else {
        video.pause();
      }
    };

    const toggleMute = () => {
      const video = videoRef.current;
      if (!video) return;
      video.muted = !video.muted;
      setMuted(video.muted);
    };

    const cycleRate = () => {
      const next = (rateIdx + 1) % RATES.length;
      setRateIdx(next);
      if (videoRef.current) {
        videoRef.current.playbackRate = RATES[next]!;
      }
    };

    const toggleFullscreen = () => {
      const host = hostRef.current;
      if (!host || typeof document === 'undefined') return;
      if (document.fullscreenElement) {
        void document.exitFullscreen?.();
      } else {
        void host.requestFullscreen?.();
      }
    };

    const hasMedia = Boolean(src || children);

    return (
      <div
        ref={composeRefs(hostRef, forwardedRef)}
        className={cx('ms-pvideo', cornerClasses(corners, borderStyle), className)}
        role="region"
        aria-label={title}
        {...rest}
      >
        <div className="ms-pvideo__stage" style={{ aspectRatio }}>
          {hasMedia ? (
            <video
              ref={videoRef}
              src={src}
              poster={poster}
              controls={nativeControls}
              loop={loop}
              muted={muted}
              playsInline={playsInline}
              className="ms-pvideo__video"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
              onClick={!nativeControls ? togglePlay : undefined}
            >
              {children}
            </video>
          ) : (
            <div className="ms-pvideo__placeholder">
              {poster ? (
                <img src={poster} alt={title} className="ms-pvideo__poster" />
              ) : (
                <PixelIcon name="star" size={32} />
              )}
              <span className="ms-pvideo__placeholder-label">{title}</span>
            </div>
          )}
        </div>

        {!nativeControls && (
          <div className="ms-pvideo__bar">
            <button
              type="button"
              className="ms-pvideo__btn"
              aria-label={playing ? 'Pausar video' : 'Reproducir video'}
              onClick={togglePlay}
              disabled={!hasMedia}
            >
              {playing ? '❚❚' : '▶'}
            </button>

            <input
              type="range"
              className="ms-pvideo__seek"
              aria-label="Progreso del video"
              min={0}
              max={duration || 100}
              step={0.5}
              value={currentTime}
              disabled={!hasMedia || duration === 0}
              onChange={(e) => {
                const next = Number(e.target.value);
                setCurrentTime(next);
                if (videoRef.current) videoRef.current.currentTime = next;
              }}
            />

            <span className="ms-pvideo__time">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>

            <button
              type="button"
              className="ms-pvideo__btn"
              aria-label={muted ? 'Activar sonido' : 'Silenciar video'}
              onClick={toggleMute}
              disabled={!hasMedia}
            >
              {muted ? 'MUTE' : 'VOL'}
            </button>

            <button
              type="button"
              className="ms-pvideo__btn"
              aria-label={`Velocidad de reproducción ${RATES[rateIdx]}x`}
              onClick={cycleRate}
              disabled={!hasMedia}
            >
              {RATES[rateIdx]}x
            </button>

            <button
              type="button"
              className="ms-pvideo__btn"
              aria-label="Pantalla completa"
              onClick={toggleFullscreen}
            >
              [ ]
            </button>
          </div>
        )}
      </div>
    );
  },
);
