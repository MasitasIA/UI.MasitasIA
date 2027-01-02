import { defineItem } from '../../../meta';

export default defineItem({
  name: 'price-tag',
  title: 'PriceTag',
  category: 'ecommerce',
  description:
    'Etiqueta de precio localizada con Intl.NumberFormat, precio tachado de comparación, insignia automática de porcentaje de descuento y sufijo de período.',
  files: ['price-tag.tsx', 'price-tag.css'],
  api: [
    {
      name: 'PriceTag',
      extends: 'div',
      props: [
        { name: 'price', type: 'number', required: true, description: 'Precio vigente.' },
        { name: 'compareAtPrice', type: 'number', description: 'Precio anterior para tachar y calcular descuento.' },
        { name: 'currency', type: 'string', default: "'USD'", description: 'Moneda ISO 4217 (USD, ARS, EUR...).' },
        { name: 'locale', type: 'string', default: "'en-US'", description: 'Idioma regional de formato numérico.' },
        { name: 'period', type: 'string', description: 'Sufijo opcional (ej. "/mes").' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Escala visual del precio.' },
        { name: 'showDiscount', type: 'boolean', default: 'true', description: 'Muestra el badge de porcentaje de ahorro.' },
      ],
    },
  ],
  playground: {
    component: 'PriceTag',
    controls: {
      price: { type: 'number', min: 1, max: 999, step: 1 },
      compareAtPrice: { type: 'number', min: 0, max: 999, step: 1 },
      currency: { type: 'select', options: ['USD', 'EUR', 'ARS', 'MXN'] },
      size: { type: 'select', options: ['sm', 'md', 'lg'] },
      showDiscount: { type: 'boolean' },
    },
    defaults: {
      price: 48,
      compareAtPrice: 64,
      currency: 'USD',
      size: 'md',
      showDiscount: true,
    },
  },
  examples: [{ name: 'basic', title: 'Precios con descuento y recurrencia' }],
  a11y: [
    'El precio anterior usa la etiqueta semántica <s> con aria-label explícito para lectores de pantalla.',
  ],
  keywords: ['price', 'precio', 'discount', 'descuento', 'ecommerce', 'currency'],
});
