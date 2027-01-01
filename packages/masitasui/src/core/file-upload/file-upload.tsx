'use client';

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type HTMLAttributes,
} from 'react';
import { cornerClasses, type CornerStyle, type PixelBorderStyle } from '../../lib/corners';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './file-upload.css';

export type FileUploadStatus = 'idle' | 'uploading' | 'success' | 'error';

export interface FileUploadItemState {
  /** Progreso controlado externamente (0..100). */
  progress?: number;
  status?: FileUploadStatus;
  error?: string;
}

export interface FileUploadProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onError'> {
  /** Archivos seleccionados (modo controlado). */
  files?: File[];
  /** Callback al agregar o eliminar archivos. */
  onFilesChange?: (files: File[]) => void;
  /** Callback ante errores de validación (tipo, tamaño, cantidad o regla personalizada). */
  onError?: (errors: string[]) => void;
  /** Lista de tipos MIME o extensiones aceptadas (ej. "image/*,.pdf"). */
  accept?: string;
  /** Permite seleccionar múltiples archivos. */
  multiple?: boolean;
  /** Cantidad máxima de archivos permitidos. */
  maxFiles?: number;
  /** Tamaño mínimo por archivo en bytes. */
  minSizeBytes?: number;
  /** Tamaño máximo por archivo en bytes. */
  maxSizeBytes?: number;
  /** Evita agregar archivos duplicados con el mismo nombre y tamaño. */
  preventDuplicates?: boolean;
  /** Validador personalizado por archivo (devolver mensaje de error o `null` si es válido). */
  validateFile?: (file: File) => string | null;
  /** Muestra miniaturas o etiquetas de tipo para los archivos seleccionados. */
  showPreviews?: boolean;
  /**
   * Estado externo de carga indexado por clave de archivo (`getFileUploadKey(file)` o `file.name`).
   * El componente nunca simula una carga de red por sí solo.
   */
  uploadStates?: Readonly<Record<string, FileUploadItemState>>;
  /** Callback para cancelar una carga activa controlada externamente. */
  onCancelUpload?: (file: File, index: number) => void;
  /** Callback opcional para reintentar un archivo con estado `'error'`. */
  onRetryUpload?: (file: File, index: number) => void;
  label?: string;
  hint?: string;
  buttonLabel?: string;
  disabled?: boolean;
  corners?: CornerStyle;
  borderStyle?: PixelBorderStyle;
}

export function getFileUploadKey(file: File): string {
  return `${file.name}::${file.size}::${file.lastModified || 0}`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function matchesAccept(file: File, accept?: string): boolean {
  if (!accept || !accept.trim()) return true;
  const rules = accept
    .split(',')
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();

  return rules.some((rule) => {
    if (rule === '*/*') return true;
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

function classifyFileKind(file: File): { badge: string; isImage: boolean } {
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();
  if (type.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg|bmp|ico)$/.test(name)) {
    return { badge: 'IMG', isImage: true };
  }
  if (type === 'application/pdf' || name.endsWith('.pdf')) return { badge: 'PDF', isImage: false };
  if (type.includes('json') || name.endsWith('.json')) return { badge: 'JSON', isImage: false };
  if (type.startsWith('text/') || /\.(txt|md|csv|ts|tsx|js|css)$/.test(name)) {
    return { badge: 'TXT', isImage: false };
  }
  if (type.startsWith('audio/')) return { badge: 'AUD', isImage: false };
  if (type.startsWith('video/')) return { badge: 'VID', isImage: false };
  if (/\.(zip|tar|gz|7z|rar)$/.test(name)) return { badge: 'ZIP', isImage: false };
  return { badge: 'FILE', isImage: false };
}

export function FileUpload({
  files: controlledFiles,
  onFilesChange,
  onError,
  accept,
  multiple = true,
  maxFiles,
  minSizeBytes,
  maxSizeBytes,
  preventDuplicates = true,
  validateFile,
  showPreviews = true,
  uploadStates,
  onCancelUpload,
  onRetryUpload,
  label = 'Arrastrá archivos aquí o hacé clic para elegir',
  hint,
  buttonLabel = 'Elegir archivos',
  disabled = false,
  corners,
  borderStyle,
  className,
  ...rest
}: FileUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [internalFiles, setInternalFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const activeFiles = controlledFiles ?? internalFiles;

  const imagePreviewUrls = useMemo(() => {
    const map = new Map<string, string>();
    if (!showPreviews || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
      return map;
    }
    for (const file of activeFiles) {
      const info = classifyFileKind(file);
      if (info.isImage) {
        const key = getFileUploadKey(file);
        if (!map.has(key)) {
          try {
            map.set(key, URL.createObjectURL(file));
          } catch {
            // Ignorar entornos de test donde createObjectURL no soporte instancias sintéticas.
          }
        }
      }
    }
    return map;
  }, [activeFiles, showPreviews]);

  useEffect(() => {
    return () => {
      if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        for (const url of imagePreviewUrls.values()) {
          try {
            URL.revokeObjectURL(url);
          } catch {
            // sin acción
          }
        }
      }
    };
  }, [imagePreviewUrls]);

  const commitFiles = (next: File[]) => {
    if (controlledFiles === undefined) setInternalFiles(next);
    onFilesChange?.(next);
  };

  const ingestFiles = (incomingList: FileList | File[]) => {
    if (disabled) return;
    const incoming = Array.from(incomingList);
    const nextErrors: string[] = [];
    const accepted: File[] = [];
    const existingKeys = new Set(activeFiles.map((f) => `${f.name}::${f.size}`));

    for (const file of incoming) {
      if (!file.name || !file.name.trim()) {
        nextErrors.push('Se descartó un archivo sin nombre válido.');
        continue;
      }
      if (!matchesAccept(file, accept)) {
        nextErrors.push(`"${file.name}" no coincide con los formatos permitidos (${accept}).`);
        continue;
      }
      if (minSizeBytes !== undefined && file.size < minSizeBytes) {
        nextErrors.push(
          `"${file.name}" es menor al tamaño mínimo requerido (${formatBytes(minSizeBytes)}).`,
        );
        continue;
      }
      if (maxSizeBytes !== undefined && file.size > maxSizeBytes) {
        nextErrors.push(
          `"${file.name}" supera el tamaño máximo de ${formatBytes(maxSizeBytes)}.`,
        );
        continue;
      }
      if (preventDuplicates && multiple) {
        const dupKey = `${file.name}::${file.size}`;
        if (existingKeys.has(dupKey)) {
          nextErrors.push(`"${file.name}" ya se encuentra en la lista.`);
          continue;
        }
        existingKeys.add(dupKey);
      }
      if (validateFile) {
        const customError = validateFile(file);
        if (customError) {
          nextErrors.push(customError);
          continue;
        }
      }
      accepted.push(file);
    }

    let merged = multiple ? [...activeFiles, ...accepted] : accepted.slice(0, 1);
    if (maxFiles !== undefined && merged.length > maxFiles) {
      nextErrors.push(`Solo se permiten hasta ${maxFiles} archivo(s).`);
      merged = merged.slice(0, maxFiles);
    }

    setErrors(nextErrors);
    if (nextErrors.length > 0) onError?.(nextErrors);
    if (accepted.length > 0 || !multiple) {
      commitFiles(merged);
    }
  };

  const removeAt = (idx: number) => {
    if (disabled) return;
    const next = activeFiles.filter((_, i) => i !== idx);
    setErrors([]);
    commitFiles(next);
  };

  const clearErrors = () => setErrors([]);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      ingestFiles(e.dataTransfer.files);
    }
  };

  return (
    <div
      className={cx(
        'ms-upload',
        disabled && 'ms-upload--disabled',
        cornerClasses(corners, borderStyle),
        className,
      )}
      {...rest}
    >
      <div
        className={cx('ms-upload__zone', dragging && 'ms-upload__zone--dragging')}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="ms-upload__input"
          onChange={(e) => {
            if (e.target.files) ingestFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <div className="ms-upload__icon" aria-hidden="true">
          <PixelIcon name="arrow-up" size={20} />
        </div>
        <label htmlFor={inputId} className="ms-upload__label">
          {label}
        </label>
        {hint && <p className="ms-upload__hint">{hint}</p>}
        <button
          type="button"
          className="ms-upload__trigger"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          {buttonLabel}
        </button>
      </div>

      {errors.length > 0 && (
        <div className="ms-upload__error-box" role="alert">
          <ul className="ms-upload__errors">
            {errors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
          <button
            type="button"
            className="ms-upload__dismiss-errors"
            onClick={clearErrors}
            aria-label="Descartar avisos de validación"
          >
            Entendido
          </button>
        </div>
      )}

      {activeFiles.length > 0 && (
        <ul className="ms-upload__list" aria-label="Archivos seleccionados">
          {activeFiles.map((file, idx) => {
            const key = getFileUploadKey(file);
            const state = uploadStates?.[key] ?? uploadStates?.[file.name];
            const status = state?.status ?? 'idle';
            const rawProgress = state?.progress;
            const hasProgress =
              typeof rawProgress === 'number' && Number.isFinite(rawProgress);
            const clampedProgress = hasProgress
              ? Math.max(0, Math.min(100, Math.round(rawProgress)))
              : undefined;
            const kind = classifyFileKind(file);
            const previewUrl = imagePreviewUrls.get(key);

            return (
              <li
                key={`${key}-${idx}`}
                className={cx('ms-upload__item', `ms-upload__item--${status}`)}
              >
                <div className="ms-upload__item-main">
                  {showPreviews && (
                    <div className="ms-upload__preview" aria-hidden="true">
                      {previewUrl ? (
                        <img
                          src={previewUrl}
                          alt=""
                          className="ms-upload__thumb"
                        />
                      ) : (
                        <span className="ms-upload__type-badge">{kind.badge}</span>
                      )}
                    </div>
                  )}

                  <div className="ms-upload__meta">
                    <span className="ms-upload__name">{file.name}</span>
                    <div className="ms-upload__submeta">
                      <span className="ms-upload__size">{formatBytes(file.size)}</span>
                      {status === 'uploading' && (
                        <span className="ms-upload__status-tag">
                          Subiendo{clampedProgress !== undefined ? ` ${clampedProgress}%` : '…'}
                        </span>
                      )}
                      {status === 'success' && (
                        <span className="ms-upload__status-tag ms-upload__status-tag--success">
                          Completado
                        </span>
                      )}
                      {status === 'error' && (
                        <span className="ms-upload__status-tag ms-upload__status-tag--error">
                          {state?.error ?? 'Error al subir'}
                        </span>
                      )}
                    </div>

                    {clampedProgress !== undefined && status === 'uploading' && (
                      <div
                        className="ms-upload__progress"
                        role="progressbar"
                        aria-label={`Progreso de ${file.name}`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={clampedProgress}
                      >
                        <div
                          className="ms-upload__progress-bar"
                          style={{ width: `${clampedProgress}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="ms-upload__actions">
                  {status === 'uploading' && onCancelUpload && (
                    <button
                      type="button"
                      className="ms-upload__action-btn"
                      disabled={disabled}
                      aria-label={`Cancelar carga de ${file.name}`}
                      onClick={() => onCancelUpload(file, idx)}
                    >
                      Cancelar
                    </button>
                  )}

                  {status === 'error' && onRetryUpload && (
                    <button
                      type="button"
                      className="ms-upload__action-btn"
                      disabled={disabled}
                      aria-label={`Reintentar carga de ${file.name}`}
                      onClick={() => onRetryUpload(file, idx)}
                    >
                      Reintentar
                    </button>
                  )}

                  <button
                    type="button"
                    className="ms-upload__remove"
                    disabled={disabled}
                    aria-label={`Quitar ${file.name}`}
                    onClick={() => removeAt(idx)}
                  >
                    <PixelIcon name="trash" size={14} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
