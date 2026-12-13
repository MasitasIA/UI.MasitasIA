'use client';

import {
  useId,
  useRef,
  useState,
  type DragEvent,
  type HTMLAttributes,
} from 'react';
import { cx } from '../../lib/cx';
import { PixelIcon } from '../../pixel-art/pixel-icon/pixel-icon';
import './file-upload.css';

export interface FileUploadProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onError'> {
  /** Archivos seleccionados (modo controlado). */
  files?: File[];
  /** Callback al agregar o eliminar archivos. */
  onFilesChange?: (files: File[]) => void;
  /** Callback ante errores de validación (tipo, tamaño o cantidad). */
  onError?: (errors: string[]) => void;
  /** Lista de tipos MIME o extensiones aceptadas (ej. "image/*,.pdf"). */
  accept?: string;
  /** Permite seleccionar múltiples archivos. */
  multiple?: boolean;
  /** Cantidad máxima de archivos permitidos. */
  maxFiles?: number;
  /** Tamaño máximo por archivo en bytes. */
  maxSizeBytes?: number;
  label?: string;
  hint?: string;
  buttonLabel?: string;
  disabled?: boolean;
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

export function FileUpload({
  files: controlledFiles,
  onFilesChange,
  onError,
  accept,
  multiple = true,
  maxFiles,
  maxSizeBytes,
  label = 'Arrastrá archivos aquí o hacé clic para elegir',
  hint,
  buttonLabel = 'Elegir archivos',
  disabled = false,
  className,
  ...rest
}: FileUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [internalFiles, setInternalFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const activeFiles = controlledFiles ?? internalFiles;

  const commitFiles = (next: File[]) => {
    if (controlledFiles === undefined) setInternalFiles(next);
    onFilesChange?.(next);
  };

  const ingestFiles = (incomingList: FileList | File[]) => {
    if (disabled) return;
    const incoming = Array.from(incomingList);
    const nextErrors: string[] = [];
    const accepted: File[] = [];

    for (const file of incoming) {
      if (!matchesAccept(file, accept)) {
        nextErrors.push(`"${file.name}" no coincide con los formatos permitidos (${accept}).`);
        continue;
      }
      if (maxSizeBytes !== undefined && file.size > maxSizeBytes) {
        nextErrors.push(
          `"${file.name}" supera el tamaño máximo de ${formatBytes(maxSizeBytes)}.`,
        );
        continue;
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
    commitFiles(merged);
  };

  const removeAt = (idx: number) => {
    if (disabled) return;
    const next = activeFiles.filter((_, i) => i !== idx);
    setErrors([]);
    commitFiles(next);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      ingestFiles(e.dataTransfer.files);
    }
  };

  return (
    <div className={cx('ms-upload', disabled && 'ms-upload--disabled', className)} {...rest}>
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
        <ul className="ms-upload__errors" role="alert">
          {errors.map((err, i) => (
            <li key={i}>{err}</li>
          ))}
        </ul>
      )}

      {activeFiles.length > 0 && (
        <ul className="ms-upload__list" aria-label="Archivos seleccionados">
          {activeFiles.map((file, idx) => (
            <li key={`${file.name}-${file.size}-${idx}`} className="ms-upload__item">
              <div className="ms-upload__meta">
                <span className="ms-upload__name">{file.name}</span>
                <span className="ms-upload__size">{formatBytes(file.size)}</span>
              </div>
              <button
                type="button"
                className="ms-upload__remove"
                disabled={disabled}
                aria-label={`Quitar ${file.name}`}
                onClick={() => removeAt(idx)}
              >
                <PixelIcon name="trash" size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
