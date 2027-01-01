'use client';

import { useMemo, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { useControllableState } from '../../lib/use-controllable-state';
import { PixelIcon } from '../pixel-icon/pixel-icon';
import './pixel-quest-log.css';

export type QuestStatus = 'active' | 'completed' | 'locked' | 'failed';

export interface PixelQuestObjective {
  id: string;
  label: string;
  completed: boolean;
  /** Progreso numérico opcional (ej. `3` de `5`). */
  current?: number;
  target?: number;
}

export interface PixelQuest {
  id: string;
  title: string;
  description?: string;
  status: QuestStatus;
  category?: string;
  reward?: ReactNode;
  objectives: readonly PixelQuestObjective[];
}

export interface PixelQuestLogProps extends HTMLAttributes<HTMLDivElement> {
  quests: readonly PixelQuest[];
  title?: string;
  /** ID de la misión seleccionada (modo controlado). */
  activeQuestId?: string;
  /** ID inicial de misión seleccionada (modo no controlado). */
  defaultActiveQuestId?: string;
  onSelectQuest?: (quest: PixelQuest) => void;
  /** Permite marcar o desmarcar objetivos interactivamente cuando la misión está activa. */
  onToggleObjective?: (questId: string, objectiveId: string, nextCompleted: boolean) => void;
  /** Muestra barra de filtros por estado de misión. */
  showFilters?: boolean;
  emptyMessage?: string;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

const STATUS_LABELS: Record<QuestStatus, string> = {
  active: 'Activa',
  completed: 'Completada',
  locked: 'Bloqueada',
  failed: 'Fallida',
};

const FILTER_OPTIONS: Array<{ id: 'all' | QuestStatus; label: string }> = [
  { id: 'all', label: 'Todas' },
  { id: 'active', label: 'Activas' },
  { id: 'completed', label: 'Completadas' },
  { id: 'locked', label: 'Bloqueadas' },
  { id: 'failed', label: 'Fallidas' },
];

function questProgress(quest: PixelQuest): { done: number; total: number; pct: number } {
  const total = quest.objectives.length;
  if (total === 0) {
    return { done: quest.status === 'completed' ? 1 : 0, total: 1, pct: quest.status === 'completed' ? 100 : 0 };
  }
  const done = quest.objectives.filter((o) => o.completed).length;
  return { done, total, pct: Math.round((done / total) * 100) };
}

export function PixelQuestLog({
  quests,
  title = 'REGISTRO DE MISIONES',
  activeQuestId,
  defaultActiveQuestId,
  onSelectQuest,
  onToggleObjective,
  showFilters = true,
  emptyMessage = 'No hay misiones en esta categoría.',
  corners,
  borderStyle,
  className,
  ...rest
}: PixelQuestLogProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | QuestStatus>('all');
  const [selectedId, setSelectedId] = useControllableState<string>({
    value: activeQuestId,
    defaultValue: defaultActiveQuestId ?? quests[0]?.id ?? '',
  });

  const filteredQuests = useMemo(
    () =>
      statusFilter === 'all'
        ? quests
        : quests.filter((q) => q.status === statusFilter),
    [quests, statusFilter],
  );

  const selectedQuest = useMemo(
    () =>
      filteredQuests.find((q) => q.id === selectedId) ??
      filteredQuests[0] ??
      null,
    [filteredQuests, selectedId],
  );

  const completedCount = quests.filter((q) => q.status === 'completed').length;

  return (
    <div className={cx('ms-quest', cornerClasses(corners, borderStyle), className)} {...rest}>
      <div className="ms-quest__header">
        <span className="ms-quest__title">{title}</span>
        <span className="ms-quest__summary">
          {completedCount}/{quests.length} completadas
        </span>
      </div>

      {showFilters && (
        <div className="ms-quest__filters" role="group" aria-label="Filtrar misiones por estado">
          {FILTER_OPTIONS.map((opt) => {
            const count =
              opt.id === 'all'
                ? quests.length
                : quests.filter((q) => q.status === opt.id).length;
            if (opt.id !== 'all' && count === 0) return null;
            const active = statusFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                className={cx('ms-quest__filter-btn', active && 'ms-quest__filter-btn--active')}
                onClick={() => setStatusFilter(opt.id)}
              >
                {opt.label} ({count})
              </button>
            );
          })}
        </div>
      )}

      {filteredQuests.length === 0 ? (
        <div className="ms-quest__empty" role="status">
          {emptyMessage}
        </div>
      ) : (
        <div className="ms-quest__body">
          <ul className="ms-quest__list" aria-label="Lista de misiones">
            {filteredQuests.map((quest) => {
              const isSelected = selectedQuest?.id === quest.id;
              const prog = questProgress(quest);
              return (
                <li key={quest.id}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    className={cx(
                      'ms-quest__item',
                      `ms-quest__item--${quest.status}`,
                      isSelected && 'ms-quest__item--selected',
                    )}
                    onClick={() => {
                      setSelectedId(quest.id);
                      onSelectQuest?.(quest);
                    }}
                  >
                    <div className="ms-quest__item-top">
                      <span className="ms-quest__item-name">{quest.title}</span>
                      <span className={cx('ms-quest__pill', `ms-quest__pill--${quest.status}`)}>
                        {STATUS_LABELS[quest.status]}
                      </span>
                    </div>
                    <div className="ms-quest__item-meta">
                      {quest.category && <span>{quest.category}</span>}
                      <span>
                        {prog.done}/{prog.total} obj. ({prog.pct}%)
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          {selectedQuest && (
            <section
              className="ms-quest__detail"
              aria-label={`Detalle de misión: ${selectedQuest.title}`}
            >
              <div className="ms-quest__detail-head">
                <h3 className="ms-quest__detail-title">{selectedQuest.title}</h3>
                <span className={cx('ms-quest__pill', `ms-quest__pill--${selectedQuest.status}`)}>
                  {STATUS_LABELS[selectedQuest.status]}
                </span>
              </div>

              {selectedQuest.description && (
                <p className="ms-quest__detail-desc">{selectedQuest.description}</p>
              )}

              {(() => {
                const prog = questProgress(selectedQuest);
                return (
                  <div
                    className="ms-quest__progress"
                    role="progressbar"
                    aria-label={`Progreso de ${selectedQuest.title}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={prog.pct}
                  >
                    <div className="ms-quest__progress-fill" style={{ width: `${prog.pct}%` }} />
                  </div>
                );
              })()}

              <ul className="ms-quest__objectives" aria-label="Objetivos de la misión">
                {selectedQuest.objectives.map((obj) => {
                  const canToggle = Boolean(onToggleObjective && selectedQuest.status === 'active');
                  return (
                    <li
                      key={obj.id}
                      className={cx(
                        'ms-quest__objective',
                        obj.completed && 'ms-quest__objective--done',
                      )}
                    >
                      {canToggle ? (
                        <button
                          type="button"
                          className="ms-quest__obj-btn"
                          aria-pressed={obj.completed}
                          onClick={() =>
                            onToggleObjective?.(selectedQuest.id, obj.id, !obj.completed)
                          }
                        >
                          <span className="ms-quest__check" aria-hidden="true">
                            {obj.completed ? <PixelIcon name="check" size={11} /> : null}
                          </span>
                          <span className="ms-quest__obj-label">{obj.label}</span>
                          {obj.current !== undefined && obj.target !== undefined && (
                            <span className="ms-quest__obj-count">
                              {obj.current}/{obj.target}
                            </span>
                          )}
                        </button>
                      ) : (
                        <div className="ms-quest__obj-static">
                          <span className="ms-quest__check" aria-hidden="true">
                            {obj.completed ? <PixelIcon name="check" size={11} /> : null}
                          </span>
                          <span className="ms-quest__obj-label">{obj.label}</span>
                          {obj.current !== undefined && obj.target !== undefined && (
                            <span className="ms-quest__obj-count">
                              {obj.current}/{obj.target}
                            </span>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>

              {selectedQuest.reward && (
                <div className="ms-quest__reward">
                  <span className="ms-quest__reward-label">RECOMPENSA:</span>
                  <span>{selectedQuest.reward}</span>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
