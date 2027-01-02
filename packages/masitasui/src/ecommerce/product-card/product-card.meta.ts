import { defineItem } from '../../../meta';

export default defineItem({
  name: 'product-card',
  title: 'ProductCard',
  category: 'ecommerce',
  description:
    'Tarjeta de producto e-commerce completa con fotografía 1:1, insignia promocional, estado de stock, calificación con estrellas, precio con descuento y botón de carrito.',
  files: ['product-card.tsx', 'product-card.css'],
  api: [
    {
      name: 'ProductCard',
      extends: 'article',
      props: [
        { name: 'image', type: 'string', required: true, description: 'URL de la fotografía del producto.' },
        { name: 'title', type: 'ReactNode', required: true, description: 'Nombre del producto.' },
        { name: 'category', type: 'ReactNode', description: 'Categoría o marca.' },
        { name: 'price', type: 'number', required: true, description: 'Precio vigente.' },
        { name: 'compareAtPrice', type: 'number', description: 'Precio anterior para tachar y mostrar descuento.' },
        { name: 'currency', type: 'string', default: "'USD'", description: 'Moneda ISO 4217.' },
        { name: 'rating', type: 'number', description: 'Puntaje promedio (0–5).' },
        { name: 'reviewCount', type: 'number', description: 'Cantidad de reseñas.' },
        { name: 'badge', type: 'ReactNode', description: 'Etiqueta destacada sobre la foto.' },
        { name: 'inStock', type: 'boolean', default: 'true', description: 'Controla disponibilidad y estado agotado.' },
        { name: 'onAddToCart', type: '() => void', description: 'Callback al agregar al carrito.' },
        { name: 'onQuickView', type: '() => void', description: 'Callback opcional de vista rápida.' },
        { name: 'corners', type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'", description: 'Geometría pixel art de las esquinas.' },
        { name: 'borderStyle', type: "'solid' | 'bevel' | 'double' | 'dashed' | 'none'", description: 'Estilo de contorno pixel art.' },
      ],
    },
  ],
  playground: {
    component: 'ProductCard',
    controls: {
      title: { type: 'text' },
      category: { type: 'text' },
      price: { type: 'number', min: 5, max: 500, step: 5 },
      compareAtPrice: { type: 'number', min: 0, max: 500, step: 5 },
      rating: { type: 'number', min: 1, max: 5, step: 0.5 },
      badge: { type: 'text' },
      inStock: { type: 'boolean' },
      corners: { type: 'select', options: ['sharp', 'pixel', 'pixel-lg'] },
    },
    defaults: {
      title: 'Buzo Streetwear Carmesí',
      category: 'Indumentaria',
      price: 54,
      compareAtPrice: 72,
      rating: 4.9,
      badge: 'NUEVO',
      inStock: true,
      corners: 'pixel',
    },
  },
  examples: [{ name: 'basic', title: 'Tarjeta de producto con fotografía real' }],
  a11y: [
    'Usa <article> semántico, lazy loading en fotografías y deshabilita correctamente el botón cuando inStock es false.',
  ],
  keywords: ['product', 'card', 'ecommerce', 'shop', 'store', 'producto'],
});
