import { defineItem } from '../../../meta';

export default defineItem({
  name: 'cart-item',
  title: 'CartItem',
  category: 'ecommerce',
  description:
    'Ítem de carrito de compras con miniatura, variante, selector de cantidad QuantityStepper integrado, subtotal en vivo y botón de eliminación accesible.',
  files: ['cart-item.tsx', 'cart-item.css'],
  api: [
    {
      name: 'CartItem',
      extends: 'div',
      props: [
        { name: 'image', type: 'string', required: true, description: 'Miniatura del producto.' },
        { name: 'title', type: 'ReactNode', required: true, description: 'Nombre del producto.' },
        { name: 'variant', type: 'ReactNode', description: 'Detalle de variante (talle, color, etc.).' },
        { name: 'unitPrice', type: 'number', required: true, description: 'Precio por unidad.' },
        { name: 'quantity', type: 'number', required: true, description: 'Cantidad actual.' },
        { name: 'onQuantityChange', type: '(next: number) => void', description: 'Callback al cambiar cantidad.' },
        { name: 'onRemove', type: '() => void', description: 'Callback al quitar el ítem del carrito.' },
        { name: 'currency', type: 'string', default: "'USD'", description: 'Moneda ISO 4217.' },
        { name: 'corners', type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'", description: 'Geometría pixel art de las esquinas.' },
        { name: 'borderStyle', type: "'solid' | 'bevel' | 'double' | 'dashed' | 'none'", description: 'Estilo de contorno pixel art.' },
      ],
    },
  ],
  playground: {
    component: 'CartItem',
    controls: {
      title: { type: 'text' },
      variant: { type: 'text' },
      unitPrice: { type: 'number', min: 5, max: 300, step: 5 },
      quantity: { type: 'number', min: 1, max: 10, step: 1 },
      corners: { type: 'select', options: ['sharp', 'pixel', 'pixel-lg'] },
    },
    defaults: {
      title: 'Teclado Mecánico 75% Retro',
      variant: 'Switches Tactile · Crema/Menta',
      unitPrice: 129,
      quantity: 1,
      corners: 'pixel',
    },
  },
  examples: [{ name: 'basic', title: 'Ítem de carrito interactivo' }],
  a11y: [
    'Incluye botón de eliminación con aria-label específico del producto y QuantityStepper accesible.',
  ],
  keywords: ['cart', 'item', 'carrito', 'checkout', 'ecommerce'],
});
