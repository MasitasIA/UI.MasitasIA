'use client';

import { useEffect, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { useControllableState } from '../../lib/use-controllable-state';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import { PixelAvatar } from '../pixel-avatar/pixel-avatar';
import './pixel-dialogue.css';

export interface PixelDialogueChoice {
  id: string;
  label: string;
  /** Identificador del siguiente nodo al usar árboles de diálogo (`nodes`). */
  nextId?: string | null;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface PixelDialogueNode {
  id: string;
  speaker: string;
  text: string;
  avatar?: ReactNode;
  avatarSeed?: string;
  /** Lado del retrato para conversaciones entre múltiples personajes. */
  portraitSide?: 'left' | 'right';
  /** Color de acento opcional para el nombre del personaje. */
  speakerColor?: string;
  speed?: number;
  /** Siguiente nodo lineal cuando no hay `choices` (`null` finaliza la conversación). */
  nextId?: string | null;
  choices?: readonly PixelDialogueChoice[];
}

export interface PixelDialogueProps extends HTMLAttributes<HTMLDivElement> {
  /** Nombre del personaje o hablante (modo mensaje único). */
  speaker?: string;
  /** Texto del diálogo actual (modo mensaje único). */
  text?: string;
  /** Retrato personalizado o seed automático para PixelAvatar. */
  avatar?: ReactNode;
  avatarSeed?: string;
  portraitSide?: 'left' | 'right';
  speakerColor?: string;
  /** Velocidad del texto en ms por carácter (0 desactiva animación). */
  speed?: number;
  /** Opciones de respuesta interactivas al finalizar el texto. */
  choices?: readonly PixelDialogueChoice[];
  /** Callback para avanzar cuando no hay opciones (modo mensaje único o nodo final). */
  onNext?: () => void;
  nextLabel?: string;
  /** Lista de nodos para árboles de diálogo y conversaciones encadenadas entre personajes. */
  nodes?: readonly PixelDialogueNode[];
  /** Nodo activo controlado cuando se usa `nodes`. */
  activeNodeId?: string;
  /** Nodo inicial no controlado cuando se usa `nodes`. */
  defaultNodeId?: string;
  /** Se dispara al cambiar de nodo en el árbol de diálogo. */
  onNodeChange?: (nextNodeId: string, previousNodeId: string) => void;
  /** Se dispara al elegir cualquier opción de respuesta. */
  onSelectChoice?: (choice: PixelDialogueChoice, node?: PixelDialogueNode) => void;
  /** Se dispara al finalizar una conversación encadenada sin siguiente nodo. */
  onComplete?: () => void;
  /** Avanza automáticamente al terminar la escritura si no hay opciones de respuesta. */
  autoAdvance?: boolean;
  /** Espera en milisegundos antes del avance automático una vez completado el texto. */
  autoAdvanceDelay?: number;
  /** Estado de pausa controlado de la escritura/avance automático. */
  paused?: boolean;
  /** Estado de pausa inicial no controlado. */
  defaultPaused?: boolean;
  /** Se dispara al pausar o reanudar el diálogo. */
  onPauseChange?: (paused: boolean) => void;
  /** Muestra un botón integrado para pausar y reanudar el diálogo. */
  showPauseButton?: boolean;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export function PixelDialogue({
  speaker: propSpeaker = 'NPC',
  text: propText = '',
  avatar: propAvatar,
  avatarSeed: propAvatarSeed,
  portraitSide: propPortraitSide = 'left',
  speakerColor: propSpeakerColor,
  speed: propSpeed = 24,
  choices: propChoices,
  onNext,
  nextLabel = 'Continuar ▶',
  nodes,
  activeNodeId,
  defaultNodeId,
  onNodeChange,
  onSelectChoice,
  onComplete,
  autoAdvance = false,
  autoAdvanceDelay = 1600,
  paused: controlledPaused,
  defaultPaused = false,
  onPauseChange,
  showPauseButton = false,
  corners,
  borderStyle,
  className,
  ...rest
}: PixelDialogueProps) {
  const reduced = useReducedMotion();

  const initialNodeId = defaultNodeId ?? nodes?.[0]?.id ?? '';
  const [currentNodeId, setCurrentNodeId] = useControllableState<string>({
    value: activeNodeId,
    defaultValue: initialNodeId,
  });

  const [isPaused, setIsPaused] = useControllableState<boolean>({
    value: controlledPaused,
    defaultValue: defaultPaused,
    onChange: onPauseChange,
  });

  const activeNode =
    nodes && nodes.length > 0
      ? (nodes.find((n) => n.id === currentNodeId) ?? nodes[0])
      : undefined;

  const speaker = activeNode?.speaker ?? propSpeaker;
  const text = activeNode?.text ?? propText;
  const avatar = activeNode?.avatar ?? propAvatar;
  const avatarSeed = activeNode?.avatarSeed ?? propAvatarSeed;
  const portraitSide = activeNode?.portraitSide ?? propPortraitSide;
  const speakerColor = activeNode?.speakerColor ?? propSpeakerColor;
  const speed = activeNode?.speed ?? propSpeed;
  const choices = activeNode?.choices ?? propChoices;

  const sourceKey = `${activeNode?.id ?? 'single'}::${text}`;
  const instant = reduced || speed <= 0;
  const [typed, setTyped] = useState<{ source: string; count: number }>({
    source: sourceKey,
    count: instant ? text.length : 0,
  });

  const visibleCount = instant
    ? text.length
    : typed.source === sourceKey
      ? Math.min(typed.count, text.length)
      : 0;
  const isFinished = visibleCount >= text.length;

  useEffect(() => {
    if (instant || isFinished || isPaused) return;
    const stepMs = Math.max(4, speed);
    const id = window.setTimeout(() => {
      setTyped({ source: sourceKey, count: visibleCount + 1 });
    }, stepMs);
    return () => window.clearTimeout(id);
  }, [instant, isFinished, isPaused, sourceKey, speed, visibleCount]);

  const goToNode = (nextId: string | null | undefined) => {
    if (!activeNode || !nodes) {
      onNext?.();
      return;
    }
    if (nextId) {
      const exists = nodes.some((n) => n.id === nextId);
      if (exists) {
        const prevId = activeNode.id;
        setCurrentNodeId(nextId);
        onNodeChange?.(nextId, prevId);
        return;
      }
    }
    if (nextId === undefined) {
      const idx = nodes.findIndex((n) => n.id === activeNode.id);
      const sequential = idx >= 0 ? nodes[idx + 1] : undefined;
      if (sequential) {
        setCurrentNodeId(sequential.id);
        onNodeChange?.(sequential.id, activeNode.id);
        return;
      }
    }
    onComplete?.();
    onNext?.();
  };

  const hasChoices = Boolean(choices && choices.length > 0);
  const canAdvanceLinear = Boolean(
    !hasChoices &&
      (onNext ||
        onComplete ||
        (activeNode &&
          nodes &&
          (activeNode.nextId ||
            (activeNode.nextId === undefined &&
              nodes.findIndex((n) => n.id === activeNode.id) < nodes.length - 1)))),
  );

  useEffect(() => {
    if (!autoAdvance || !isFinished || isPaused || hasChoices || !canAdvanceLinear) return;
    const delay = Math.max(150, autoAdvanceDelay);
    const id = window.setTimeout(() => {
      if (activeNode) {
        goToNode(activeNode.nextId);
      } else {
        onNext?.();
      }
    }, delay);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    autoAdvance,
    autoAdvanceDelay,
    canAdvanceLinear,
    hasChoices,
    isFinished,
    isPaused,
    sourceKey,
  ]);

  const finishNow = () => {
    if (!isFinished) {
      setTyped({ source: sourceKey, count: text.length });
    }
  };

  const handleChoiceClick = (ch: PixelDialogueChoice) => {
    if (ch.disabled) return;
    ch.onSelect?.();
    onSelectChoice?.(ch, activeNode);
    if (activeNode && ch.nextId !== undefined) {
      if (ch.nextId === null) {
        onComplete?.();
      } else {
        goToNode(ch.nextId);
      }
    }
  };

  const handleNextClick = () => {
    if (activeNode) {
      goToNode(activeNode.nextId);
    } else {
      onNext?.();
    }
  };

  return (
    <div
      className={cx(
        'ms-dialogue',
        portraitSide === 'right' && 'ms-dialogue--right',
        isPaused && 'ms-dialogue--paused',
        cornerClasses(corners, borderStyle),
        className,
      )}
      {...rest}
    >
      <div className="ms-dialogue__portrait" aria-hidden="true">
        {avatar ?? <PixelAvatar seed={avatarSeed ?? speaker} size={52} />}
      </div>

      <div className="ms-dialogue__content">
        <div className="ms-dialogue__top">
          <div
            className="ms-dialogue__speaker"
            style={speakerColor ? { backgroundColor: speakerColor } : undefined}
          >
            {speaker}
          </div>

          <div className="ms-dialogue__badges">
            {autoAdvance && !hasChoices && (
              <span className="ms-dialogue__tag" aria-label="Avance automático activado">
                AUTO
              </span>
            )}
            {isPaused && (
              <span className="ms-dialogue__tag ms-dialogue__tag--paused" role="status">
                PAUSA
              </span>
            )}
            {showPauseButton && (
              <button
                type="button"
                className="ms-dialogue__pause-btn"
                aria-pressed={isPaused}
                aria-label={isPaused ? 'Reanudar diálogo' : 'Pausar diálogo'}
                onClick={() => setIsPaused(!isPaused)}
              >
                {isPaused ? '▶ Reanudar' : '❚❚ Pausar'}
              </button>
            )}
          </div>
        </div>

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
                onClick={() => handleChoiceClick(ch)}
              >
                <span aria-hidden="true">▸</span> {ch.label}
              </button>
            ))}
          </div>
        )}

        {(!isFinished || (canAdvanceLinear && !hasChoices)) && (
          <div className="ms-dialogue__footer">
            {!isFinished ? (
              <button type="button" className="ms-dialogue__next" onClick={finishNow}>
                Saltar ⏭
              </button>
            ) : (
              canAdvanceLinear && (
                <button type="button" className="ms-dialogue__next" onClick={handleNextClick}>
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
