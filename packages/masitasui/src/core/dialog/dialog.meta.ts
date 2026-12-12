import { defineItem } from '../../../meta';

export default defineItem({
  name: 'dialog',
  title: 'Dialog',
  category: 'core',
  description: 'Diálogo de confirmación compuesto sobre Modal, con foco seguro automático en acciones destructivas.',
  files: ['dialog.tsx'],
  api: [
    {
      name: 'Dialog',
      extends: 'dialog',
      props: [
        { name: 'open', type: 'boolean', required: true, description: 'Visibilidad del diálogo.' },
        { name: 'onClose', type: '() => void', required: true, description: 'Acción al cancelar o pulsar Esc.' },
        { name: 'onConfirm', type: '() => void', required: true, description: 'Acción al confirmar.' },
        { name: 'tone', type: "'primary' | 'danger'", default: "'primary'", description: 'En modo danger enfoca Cancelar por seguridad.' },
        { name: 'confirmLabel', type: 'ReactNode', default: "'Confirmar'", description: 'Etiqueta del botón principal.' },
        { name: 'cancelLabel', type: 'ReactNode', default: "'Cancelar'", description: 'Etiqueta del botón secundario.' },
      ],
    },
  ],
  examples: [{ name: 'basic', title: 'Confirmación de acción destructiva' }],
  a11y: ['En acciones destructivas ubica autofocus en el botón Cancelar para prevenir borrados accidentales.'],
  keywords: ['confirm', 'alertdialog', 'delete'],
});
