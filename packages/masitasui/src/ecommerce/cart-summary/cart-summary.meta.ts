import { defineItem } from '../../../meta';

export default defineItem({
  name: 'cart-summary',
  title: 'CartSummary',
  category: 'ecommerce',
  description:
    'Panel de resumen de compra con cálculo de total, barra de progreso para envío gratis, formulario de cupón de descuento y botón de checkout.',
  files: ['cart-summary.tsx', 'cart-summary.css'],
  api: [
    {
      name: 'CartSummary',
      extends: 'div',
      props: [
        { name: 'subtotal', type: 'number', required: true, description: 'Subtotal de productos.' },
        { name: 'shipping', type: 'number', default: '0', description: 'Costo de envío.' },
        { name: 'discount', type: 'number', default: '0', description: 'Descuento aplicado.' },
        { name: 'tax', type: 'number', default: '0', description: 'Impuestos opcionales.' },
        { name: 'freeShippingThreshold', type: 'number', description: 'Monto mínimo para desbloquear envío gratis.' },
        { name: 'onApplyCoupon', type: '(code: string) => void', description: 'Callback al enviar un código de cupón.' },
        { name: 'onCheckout', type: '() => void', description: 'Callback del botón principal de compra.' },
        { name: 'corners', type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'", description: 'Geometría pixel art de las esquinas.' },
        { name: 'borderStyle', type: "'solid' | 'bevel' | 'double' | 'dashed' | 'none'", description: 'Estilo de contorno pixel art.' },
      ],
    },
  ],
  playground: {
    component: 'CartSummary',
    controls: {
      subtotal: { type: 'number', min: 10, max: 300, step: 10 },
      shipping: { type: 'number', min: 0, max: 30, step: 2 },
      discount: { type: 'number', min: 0, max: 50, step: 5 },
      freeShippingThreshold: { type: 'number', min: 0, max: 250, step: 25 },
      corners: { type: 'select', options: ['sharp', 'pixel', 'pixel-lg'] },
    },
    defaults: {
      subtotal: 110,
      shipping: 12,
      discount: 10,
      freeShippingThreshold: 150,
      corners: 'pixel',
    },
  },
  examples: [{ name: 'basic', title: 'Resumen de pedido con cupón y envío gratis' }],
  a11y: [
    'Estructura los montos en una lista de definición semántica <dl>/<dt>/<dd> y expone progreso accesible en la barra de envío gratis.',
  ],
  keywords: ['cart', 'summary', 'checkout', 'coupon', 'total', 'ecommerce'],
});
