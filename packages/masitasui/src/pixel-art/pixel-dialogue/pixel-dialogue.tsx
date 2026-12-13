'use client';

import { useEffect, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import { PixelAvatar } from '../pixel-avatar/pixel-avatar';
import './pixel-dialogue.css';

export interface PixelDialogueChoice {
  id: string;
  label: string;
  disabled?: boolean;
  onSelect: () => void;
}

export interface PixelDialogueProps extends HTMLAttributes<HTMLDivElement> {
  /** Nombre del personaje o hablante. */
  speaker: string;
  /** Texto del diálogo actual. */
  text: string;
  /** Retrato personalizado o seed automático para PixelAvatar. */
  avatar?: ReactNode;
  avatarSeed?: string;
  /** Velocidad del texto en ms por carácter (0 desactiva animación). */
  speed?: number;
  /** Opciones de respuesta interactivas al finalizar el texto. */
  choices?: readonly PixelDialogueChoice[];
  /** Callback para avanzar cuando no hay opciones. */
  onNext?: () => void;
  nextLabel?: string;
}

export function PixelDialogue({
  speaker,
  text,
  avatar,
  avatarSeed,
  speed = 24,
  choices,
  onNext,
  nextLabel = 'Continuar ▶',
  className,
  ...rest
}: PixelDialogueProps) {
  const reduced = useReducedMotion();
  const instant = reduced || speed <= 0;
  const [typed, setTyped] = useState<{ source: string; count: number }>({
    source: text,
    count: instant ? text.length : 0,
  });

  const visibleCount = instant
    ? text.length
    : typed.source === text
      ? Math.min(typed.count, text.length)
      : 0;
  const isFinished = visibleCount >= text.length;

  useEffect(() => {
    if (instant || isFinished) return;
    const id = window.setTimeout(() => {
      setTyped({ source: text, count: visibleCount + 1 });
    }, speed);
    return () => window.clearTimeout(id);
  }, [instant, isFinished, speed, text, visibleCount]);

  const finishNow = () => {
    if (!isFinished) {
      setTyped({ source: text, count: text.length });
    }
  };

  return (
    <div className={cx('ms-dialogue', className)} {...rest}>
      <div className="ms-dialogue__portrait" aria-hidden="true">
        {avatar ?? <PixelAvatar seed={avatarSeed ?? speaker} size={52} />}
      </div>

      <div className="ms-dialogue__content">
        <div className="ms-dialogue__speaker">{speaker}</div>
        <div
          className="ms-dialogue__text"
          onClick={finishNow}
          role="region"
          aria-label={`Diálogo de ${speaker}`}
        >
          <span aria-hidden="true">{text.slice(0, visibleCount)}</span>
          {!isFinished && <span className="ms-dialogue__cursor" aria-hidden="true" />}
          <span className="ms-dialogue__sr">{text}</span>
        </div>

        {isFinished && choices && choices.length > 0 && (
          <div className="ms-dialogue__choices" role="group" aria-label="Opciones de respuesta">
            {choices.map((ch) => (
              <button
                key={ch.id}
                type="button"
                disabled={ch.disabled}
                className="ms-dialogue__choice"
                onClick={ch.onSelect}
              >
                <span aria-hidden="true">▸</span> {ch.label}
              </button>
            ))}
          </div>
        )}

        {(!isFinished || (onNext && (!choices || choices.length === 0))) && (
          <div className="ms-dialogue__footer">
            {!isFinished ? (
              <button type="button" className="ms-dialogue__next" onClick={finishNow}>
                Saltar ⏭
              </button>
            ) : (
              onNext && (
                <button type="button" className="ms-dialogue__next" onClick={onNext}>
                  {nextLabel}
                </button>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
