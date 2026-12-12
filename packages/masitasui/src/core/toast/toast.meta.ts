import { defineItem } from '../../../meta';

export default defineItem({
  name: 'toast',
  title: 'Toast',
  category: 'core',
  description: 'Cola de notificaciones efímeras con región aria-live, autocierre configurable y reutilización visual de Alert.',
  files: ['toast.tsx', 'toast.css'],
  api: [
    {
      name: 'ToastProvider',
      props: [
        { name: 'position', type: "'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'", default: "'bottom-right'", description: 'Esquina de apilamiento.' },
        { name: 'maxVisible', type: 'number', default: '4', description: 'Máximo de notificaciones simultáneas.' },
      ],
    },
  ],
  examples: [{ name: 'basic', title: 'Disparar notificaciones interactivas' }],
  keywords: ['notification', 'snackbar', 'live-region'],
});
