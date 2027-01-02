import { defineItem } from '../../../meta';

export default defineItem({
  name: 'quantity-stepper',
  title: 'QuantityStepper',
  category: 'ecommerce',
  description:
    'Control accesible de cantidad (− / valor / +) para productos y carritos con límites min/max, modo controlado o no controlado y bordes pixel art.',
  files: ['quantity-stepper.tsx', 'quantity-stepper.css'],
  api: [
    {
      name: 'QuantityStepper',
      extends: 'div',
      props: [
        { name: 'value', type: 'number', description: 'Cantidad controlada.' },
        { name: 'defaultValue', type: 'number', default: '1', description: 'Cantidad inicial no controlada.' },
        { name: 'onValueChange', type: '(next: number) => void', description: 'Callback al incrementar o decrementar.' },
        { name: 'min', type: 'number', default: '1', description: 'Valor mínimo permitido.' },
        { name: 'max', type: 'number', default: '99', description: 'Valor máximo permitido.' },
        { name: 'step', type: 'number', default: '1', description: 'Incremento por clic.' },
        { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Tamaño del control.' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Deshabilita el control.' },
        { name: 'corners', type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'", description: 'Geometría pixel art de las esquinas.' },
        { name: 'borderStyle', type: "'solid' | 'bevel' | 'double' | 'dashed' | 'none'", description: 'Estilo de contorno pixel art.' },
      ],
    },
  ],
  playground: {
    component: 'QuantityStepper',
    controls: {
      size: { type: 'select', options: ['sm', 'md'] },
      min: { type: 'number', min: 0, max: 5, step: 1 },
      max: { type: 'number', min: 5, max: 50, step: 5 },
      corners: { type: 'select', options: ['sharp', 'pixel', 'pixel-lg'] },
      disabled: { type: 'boolean' },
    },
    defaults: {
      size: 'md',
      min: 1,
      max: 10,
      corners: 'pixel',
      disabled: false,
    },
  },
  examples: [{ name: 'basic', title: 'Selector de cantidad para carrito' }],
  a11y: [
    'Usa role="group" y role="spinbutton" con aria-valuemin, aria-valuemax y aria-valuenow, más botones etiquetados.',
  ],
  keywords: ['quantity', 'stepper', 'counter', 'cantidad', 'cart', 'ecommerce'],
});
