import { useState } from 'react';
import { FileUpload } from '../file-upload';

export default function FileUploadBasicExample() {
  const [files, setFiles] = useState<File[]>([]);

  return (
    <FileUpload
      files={files}
      onFilesChange={setFiles}
      accept="image/*,.json,.txt"
      maxFiles={3}
      maxSizeBytes={2 * 1024 * 1024}
      hint="PNG, JPG, JSON o TXT · Hasta 3 archivos (máx. 2 MB)"
    />
  );
}
