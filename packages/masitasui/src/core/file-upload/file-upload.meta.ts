import { defineItem } from '../../../meta';

export default defineItem({
  name: 'file-upload',
  title: 'FileUpload',
  category: 'core',
  description:
    'Zona de selección y drag & drop de archivos con validaciones estrictas (tipo, tamaño mínimo/máximo, duplicados y regla personalizada), vistas previas por tipo y estados externos de progreso, error, reintento y cancelación.',
  files: ['file-upload.tsx', 'file-upload.css'],
  api: [
    {
      name: 'FileUpload',
      extends: 'div',
      props: [
        { name: 'files', type: 'File[]', description: 'Lista controlada de archivos.' },
        { name: 'onFilesChange', type: '(files: File[]) => void', description: 'Callback al actualizar archivos.' },
        { name: 'onError', type: '(errors: string[]) => void', description: 'Callback con errores de validación.' },
        { name: 'accept', type: 'string', description: 'Tipos MIME o extensiones permitidas (ej. image/*,.pdf,.json).' },
        { name: 'multiple', type: 'boolean', default: 'true', description: 'Permite múltiples archivos.' },
        { name: 'maxFiles', type: 'number', description: 'Cantidad máxima de archivos.' },
        { name: 'minSizeBytes', type: 'number', description: 'Tamaño mínimo permitido por archivo en bytes.' },
        { name: 'maxSizeBytes', type: 'number', description: 'Tamaño máximo permitido por archivo en bytes.' },
        { name: 'preventDuplicates', type: 'boolean', default: 'true', description: 'Impide adjuntar dos veces el mismo archivo.' },
        { name: 'validateFile', type: '(file: File) => string | null', description: 'Validador personalizado por archivo.' },
        { name: 'showPreviews', type: 'boolean', default: 'true', description: 'Muestra miniaturas para imágenes o insignias de formato.' },
        { name: 'uploadStates', type: 'Readonly<Record<string, FileUploadItemState>>', description: 'Progreso y estado real controlado por tu cliente HTTP o API.' },
        { name: 'onCancelUpload', type: '(file: File, index: number) => void', description: 'Cancela una transferencia activa (ej. AbortController).' },
        { name: 'onRetryUpload', type: '(file: File, index: number) => void', description: 'Reintenta un archivo con estado error.' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Deshabilita la carga.' },
        {
          name: 'corners',
          type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'",
          description: 'Geometría pixel art de las esquinas.',
        },
        {
          name: 'borderStyle',
          type: "'solid' | 'bevel' | 'double' | 'dashed' | 'none'",
          description: 'Acabado visual del borde (sólido, bisel 3D, doble RPG, discontinuo o sin borde).',
        },
      ],
    },
  ],
  playground: {
    component: 'FileUpload',
    controls: {
      label: { type: 'text' },
      hint: { type: 'text' },
      multiple: { type: 'boolean' },
      showPreviews: { type: 'boolean' },
      disabled: { type: 'boolean' },
    },
    defaults: {
      label: 'Arrastrá tus sprites o assets aquí',
      hint: 'PNG, SVG o JSON · Máximo 2 MB por archivo',
      multiple: true,
      showPreviews: true,
      disabled: false,
    },
  },
  examples: [
    { name: 'basic', title: 'Zona drag & drop con validación' },
    { name: 'advanced', title: 'Integración con API externa, progreso y cancelación' },
  ],
  a11y: [
    'Mantiene un <input type="file"> real asociado mediante <label htmlFor> para lectores de pantalla y teclado.',
    'Anuncia errores de validación en un contenedor role="alert" con botón de recuperación.',
    'Expone progreso real mediante role="progressbar" con aria-valuenow, aria-valuemin y aria-valuemax.',
  ],
  keywords: ['dropzone', 'upload', 'files', 'drag-and-drop', 'preview', 'progress', 'form'],
});
