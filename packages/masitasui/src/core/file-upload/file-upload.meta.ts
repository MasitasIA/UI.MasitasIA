import { defineItem } from '../../../meta';

export default defineItem({
  name: 'file-upload',
  title: 'FileUpload',
  category: 'core',
  description:
    'Zona de carga de archivos con drag & drop, validación de extensión, tamaño máximo y lista editable de archivos.',
  files: ['file-upload.tsx', 'file-upload.css'],
  api: [
    {
      name: 'FileUpload',
      extends: 'div',
      props: [
        { name: 'files', type: 'File[]', description: 'Lista controlada de archivos.' },
        { name: 'onFilesChange', type: '(files: File[]) => void', description: 'Callback al actualizar archivos.' },
        { name: 'onError', type: '(errors: string[]) => void', description: 'Callback con errores de validación.' },
        { name: 'accept', type: 'string', description: 'Tipos MIME o extensiones permitidas (ej. image/*,.pdf).' },
        { name: 'multiple', type: 'boolean', default: 'true', description: 'Permite múltiples archivos.' },
        { name: 'maxFiles', type: 'number', description: 'Cantidad máxima de archivos.' },
        { name: 'maxSizeBytes', type: 'number', description: 'Tamaño máximo por archivo en bytes.' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Deshabilita la carga.' },
      ],
    },
  ],
  playground: {
    component: 'FileUpload',
    controls: {
      label: { type: 'text' },
      hint: { type: 'text' },
      multiple: { type: 'boolean' },
      disabled: { type: 'boolean' },
    },
    defaults: {
      label: 'Arrastrá tus sprites o assets aquí',
      hint: 'PNG, SVG o JSON · Máximo 2 MB por archivo',
      multiple: true,
      disabled: false,
    },
  },
  examples: [{ name: 'basic', title: 'Zona drag & drop con validación' }],
  a11y: [
    'Mantiene un <input type="file"> real asociado mediante <label htmlFor> para lectores de pantalla y teclado.',
    'Anuncia errores de validación en un contenedor role="alert".',
  ],
  keywords: ['dropzone', 'upload', 'files', 'drag-and-drop', 'form'],
});
