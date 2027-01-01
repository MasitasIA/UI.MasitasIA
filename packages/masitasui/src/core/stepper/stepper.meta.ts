import { defineItem } from '../../../meta';

export default defineItem({
  name: 'stepper',
  title: 'Stepper',
  category: 'core',
  description:
    'Flujo multipaso pixel art en orientación horizontal o vertical con estados pendiente, activo, completado, error y bloqueado, soporte de modo lineal estricto y navegación clickeable.',
  files: ['stepper.tsx', 'stepper.css'],
  api: [
    {
      name: 'Stepper',
      extends: 'nav',
      props: [
        { name: 'steps', type: 'readonly StepItem[]', required: true, description: 'Lista ordenada de pasos.' },
        { name: 'activeStep', type: 'number', description: 'Índice activo (0-based, modo controlado).' },
        { name: 'defaultActiveStep', type: 'number', default: '0', description: 'Índice inicial (modo no controlado).' },
        { name: 'onStepChange', type: '(index: number, step: StepItem) => void', description: 'Callback al cambiar de paso.' },
        { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Disposición visual de los pasos.' },
        { name: 'linear', type: 'boolean', default: 'false', description: 'Impide saltar hacia adelante más allá del paso inmediato siguiente.' },
        { name: 'clickable', type: 'boolean', default: 'true', description: 'Permite hacer clic en los pasos habilitados.' },
        { name: 'label', type: 'string', default: "'Progreso de pasos'", description: 'Etiqueta accesible del contenedor nav.' },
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
  examples: [
    { name: 'basic', title: 'Asistente multipaso horizontal' },
    { name: 'advanced', title: 'Modo lineal vertical con error y paso bloqueado' },
  ],
  a11y: [
    'Envuelve los pasos en <nav> y <ol> semánticos para reflejar la secuencia exacta en lectores de pantalla.',
    'Marca el paso en curso mediante aria-current="step" y anuncia el estado de cada paso en su aria-label.',
    'Deshabilita los botones de pasos bloqueados o restringidos en modo linear para prevenir saltos accidentales.',
  ],
  keywords: ['stepper', 'wizard', 'steps', 'progress', 'checkout', 'onboarding', 'form'],
});
