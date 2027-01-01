'use client';

import { useRef, useState } from 'react';
import { Button } from '../../button/button';
import {
  FileUpload,
  getFileUploadKey,
  type FileUploadItemState,
} from '../file-upload';

/**
 * Ejemplo de integración con cliente HTTP externo usando AbortController.
 * FileUpload nunca simula una subida por sí mismo: solo refleja `uploadStates`
 * cuando el consumidor inicia una transferencia real.
 */
export default function FileUploadAdvancedExample() {
  const [files, setFiles] = useState<File[]>([]);
  const [states, setStates] = useState<Record<string, FileUploadItemState>>({});
  const controllersRef = useRef<Map<string, AbortController>>(new Map());

  const uploadSingleFile = async (file: File, endpoint = '/api/assets/upload') => {
    const key = getFileUploadKey(file);
    const controller = new AbortController();
    controllersRef.current.set(key, controller);

    setStates((prev) => ({
      ...prev,
      [key]: { status: 'uploading', progress: 15 },
    }));

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} (${endpoint})`);
      }

      setStates((prev) => ({
        ...prev,
        [key]: { status: 'success', progress: 100 },
      }));
    } catch (err) {
      const aborted = err instanceof DOMException && err.name === 'AbortError';
      setStates((prev) => ({
        ...prev,
        [key]: {
          status: 'error',
          error: aborted
            ? 'Carga cancelada por el usuario'
            : 'Endpoint /api/assets/upload no disponible en esta demo estática',
        },
      }));
    } finally {
      controllersRef.current.delete(key);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
      <FileUpload
        files={files}
        onFilesChange={setFiles}
        accept="image/*,.json,.pdf,.txt"
        maxFiles={4}
        maxSizeBytes={2 * 1024 * 1024}
        showPreviews
        uploadStates={states}
        hint="Imágenes, JSON, PDF o TXT · Hasta 4 archivos (máx. 2 MB c/u)"
        validateFile={(f) =>
          f.name.includes(' ')
            ? `"${f.name}": usá guiones en lugar de espacios para nombres de assets.`
            : null
        }
        onCancelUpload={(file) => {
          const key = getFileUploadKey(file);
          controllersRef.current.get(key)?.abort();
        }}
        onRetryUpload={(file) => {
          void uploadSingleFile(file);
        }}
      />

      {files.length > 0 && (
        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            size="sm"
            onClick={() => {
              files.forEach((f) => {
                void uploadSingleFile(f);
              });
            }}
          >
            Enviar a /api/assets/upload ({files.length})
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              controllersRef.current.forEach((c) => c.abort());
              setFiles([]);
              setStates({});
            }}
          >
            Limpiar lista
          </Button>
        </div>
      )}
    </div>
  );
}
