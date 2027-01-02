---
name: masitasui
description: Guía oficial para construir interfaces React/TypeScript con MasitasUI (@masitasia/ui v1.4.1). Activar cuando el proyecto use MasitasUI, @masitasia/ui, tokens --ms-* o clases .ms-*.
---

# MasitasUI (`@masitasia/ui` v1.4.1) — Skill para Agentes de IA

MasitasUI es una biblioteca de **103 componentes React + TypeScript** en **11 categorías** y **9 blocks CLI** con estética SaaS moderna e identidad Pixel Art, **cero dependencias visuales de runtime** (solo `react >= 18` y `react-dom >= 18`), soporte SSR/Next.js App Router y accesibilidad WCAG 2.2 AA.

- Sitio y documentación: https://ui.masitasia.com.ar/
- Registry JSON: https://ui.masitasia.com.ar/r/latest/index.json
- Guía rápida para LLMs: https://ui.masitasia.com.ar/llms.txt

## 1. Instalación y configuración rápida

### Opción A — CLI + Registry (recomendada, código propio en el repo)
```bash
npx @masitasia/ui init
npx @masitasia/ui add button card modal product-card
npx @masitasia/ui block ecommerce-storefront
```

### Opción B — Paquete npm completo
```bash
npm install @masitasia/ui
```
```tsx
import '@masitasia/ui/tokens.css';
import { MasitasProvider, ToastProvider, Button } from '@masitasia/ui';

export function App({ children }: { children: React.ReactNode }) {
  return (
    <MasitasProvider defaultTheme="system" defaultCorners="pixel">
      <ToastProvider>{children}</ToastProvider>
    </MasitasProvider>
  );
}
```

## 2. Reglas de arquitectura y estilos (obligatorias)

- **Capas CSS (`@layer masitas`)**: todos los estilos de la librería viven en `@layer masitas`. Si el proyecto usa **Tailwind CSS v4**, declarar al inicio del CSS global:
  ```css
  @layer theme, base, masitas, components, utilities;
  ```
- **Design Tokens (`--ms-*`)**: personalizar siempre mediante variables CSS (`--ms-color-primary`, `--ms-color-bg`, `--ms-color-surface`, `--ms-color-text`, `--ms-color-border`, `--ms-px`, `--ms-font-display`, `--ms-font-sans`, `--ms-font-mono`) o con `createTheme()` + `<MasitasProvider customTheme={...}>`.
- **Tipografías**: `Silkscreen` (`--ms-font-display`) para títulos, badges, botones y métricas; `Quicksand` (`--ms-font-sans`) para párrafos, formularios y lectura prolongada.
- **Bordes Pixel Art**: usar las props `corners="sharp" | "pixel" | "pixel-lg" | "pixel-xl" | "pill" | "circle"` y `borderStyle="solid" | "bevel" | "double" | "dashed" | "none"`, o envolver cualquier bloque con `<PixelFrame>`.
- **Contención responsive por defecto**: los componentes evitan desbordes horizontales automáticamente. Para desactivar la regla en un elemento o subárbol puntual, agregar `.ms-no-fit`, `data-ms-fit="off"` o `responsive={false}` en `Grid`/`BentoGrid`.
- **Next.js App Router / SSR**: todo archivo que use hooks o componentes interactivos de MasitasUI debe declarar `'use client';` al principio.
- **Accesibilidad**: preservar elementos nativos (`<dialog>`, `<details>`), `aria-label` en botones de solo ícono (`IconButton`) y respetar `prefers-reduced-motion`.

## 3. Comandos del CLI

- `npx @masitasia/ui init` — Inicializa `masitas.json`, `tokens.css` y fuentes locales.
- `npx @masitasia/ui add <componentes...>` — Instala componentes y sus dependencias internas automáticamente.
- `npx @masitasia/ui block <nombre>` — Instala una pantalla completa lista para editar.
- `npx @masitasia/ui theme <preset>` — Aplica un preset de color oficial.
- `npx @masitasia/ui list` / `diff` / `update` / `remove` / `doctor` — Gestión del proyecto.

## 4. Catálogo completo (103 componentes en 11 categorías)

- **Core UI** (39): `Accordion` (`accordion`), `Alert` (`alert`), `Avatar` (`avatar`), `Badge` (`badge`), `Breadcrumb` (`breadcrumb`), `Button` (`button`), `Card` (`card`), `Checkbox` (`checkbox`), `Combobox` (`combobox`), `CommandPalette` (`command-palette`), `ContextMenu` (`context-menu`), `DatePicker` (`date-picker`), `Dialog` (`dialog`), `Divider` (`divider`), `Drawer` (`drawer`), `DropdownMenu` (`dropdown-menu`), `EmptyState` (`empty-state`), `FileUpload` (`file-upload`), `FormField` (`form-field`), `IconButton` (`icon-button`), `Input` (`input`), `Modal` (`modal`), `Navbar` (`navbar`), `Pagination` (`pagination`), `Popover` (`popover`), `Radio` (`radio`), `Select` (`select`), `Sidebar` (`sidebar`), `Skeleton` (`skeleton`), `Slider` (`slider`), `Spinner` (`spinner`), `Stepper` (`stepper`), `Switch` (`switch`), `Tabs` (`tabs`), `Textarea` (`textarea`), `MasitasProvider` (`theme-provider`), `Toast` (`toast`), `Tooltip` (`tooltip`), `TreeView` (`tree-view`)
- **Layouts** (7): `BentoGrid` (`bento-grid`), `Container` (`container`), `Flex` (`flex`), `Grid` (`grid`), `PixelPanel` (`pixel-panel`), `PixelWindow` (`pixel-window`), `Stack` (`stack`)
- **Pixel Art** (10): `HealthBar` (`health-bar`), `PixelAvatar` (`pixel-avatar`), `PixelCard` (`pixel-card`), `PixelCraftingGrid` (`pixel-crafting-grid`), `PixelDialogue` (`pixel-dialogue`), `PixelFrame` (`pixel-frame`), `PixelIcon` (`pixel-icon`), `PixelInventory` (`pixel-inventory`), `PixelQuestLog` (`pixel-quest-log`), `PixelSprite` (`pixel-sprite`)
- **Backgrounds** (5): `DitherGradient` (`dither-gradient`), `PixelBackground` (`pixel-background`), `PixelGridPattern` (`pixel-grid-pattern`), `PixelWaves` (`pixel-waves`), `Starfield` (`starfield`)
- **Animations** (5): `CountUp` (`count-up`), `PixelFloat` (`pixel-float`), `PixelReveal` (`pixel-reveal`), `PixelScrambleText` (`pixel-scramble-text`), `Typewriter` (`typewriter`)
- **Transitions** (4): `PixelDissolve` (`pixel-dissolve`), `PixelGlitchTransition` (`pixel-glitch-transition`), `PixelShatter` (`pixel-shatter`), `PixelWipe` (`pixel-wipe`)
- **Effects** (4): `ClickParticles` (`click-particles`), `CRTScanlines` (`crt-scanlines`), `GlitchText` (`glitch-text`), `Sparkles` (`sparkles`)
- **Cursor Effects** (5): `PixelCursorFollower` (`pixel-cursor-follower`), `PixelCursorMagnet` (`pixel-cursor-magnet`), `PixelCursorRipple` (`pixel-cursor-ripple`), `PixelCursorSpotlight` (`pixel-cursor-spotlight`), `PixelCursorTrail` (`pixel-cursor-trail`)
- **Media & Content** (6): `PixelGallery` (`pixel-gallery`), `PixelImage` (`pixel-image`), `PixelImageCompare` (`pixel-image-compare`), `PixelMediaCard` (`pixel-media-card`), `PixelProse` (`pixel-prose`), `PixelVideoPlayer` (`pixel-video-player`)
- **E-Commerce** (6): `CartItem` (`cart-item`), `CartSummary` (`cart-summary`), `PriceTag` (`price-tag`), `ProductCard` (`product-card`), `QuantityStepper` (`quantity-stepper`), `RatingStars` (`rating-stars`)
- **Data Visualization** (12): `AreaChart` (`area-chart`), `ChartsContainer` (`charts-container`), `DataTable` (`data-table`), `DonutChart` (`donut-chart`), `FunnelChart` (`funnel-chart`), `GaugeChart` (`gauge-chart`), `HeatmapGrid` (`heatmap-grid`), `PieChart` (`pie-chart`), `Progress` (`progress`), `RadarChart` (`radar-chart`), `StatCard` (`stat-card`), `Table` (`table`)

## 5. Blocks CLI disponibles (9)

- `dashboard-saas` — **Dashboard SaaS**: Panel de métricas con StatCards, gráfico AreaChart multi-serie y tarjeta de actividad. (`npx @masitasia/ui block dashboard-saas`)
- `login-retro` — **Login Retro**: Formulario de inicio de sesión accesible con validación, FormField, Input, Checkbox y Alert. (`npx @masitasia/ui block login-retro`)
- `pricing-table` — **Tabla de Precios**: Comparativa de 3 planes con badges, divisores pixelados y llamadas a la acción. (`npx @masitasia/ui block pricing-table`)
- `rpg-profile` — **Perfil RPG**: Ficha completa de personaje combinando PixelCard, PixelAvatar, HealthBar, RadarChart y PixelInventory. (`npx @masitasia/ui block rpg-profile`)
- `ecommerce-product` — **Ficha de Producto E-commerce**: Página de detalle de producto con variantes de color/talla, control de cantidad, carrito y pestañas de especificaciones. (`npx @masitasia/ui block ecommerce-product`)
- `ecommerce-checkout` — **Checkout y Carrito E-commerce**: Flujo de compra con Stepper, resumen de pedido, validación de cupón de descuento y formulario de envío. (`npx @masitasia/ui block ecommerce-checkout`)
- `saas-settings` — **Panel de Configuración SaaS**: Pantalla de preferencias SaaS con Tabs, Switches, Select, FormField y Dialog de confirmación para zona de peligro. (`npx @masitasia/ui block saas-settings`)
- `saas-crm-table` — **Panel CRM / Pedidos SaaS**: Gestión de clientes y suscripciones con KPIs StatCard, filtros combinados, DataTable ordenable y Drawer de detalle. (`npx @masitasia/ui block saas-crm-table`)
- `ecommerce-storefront` — **Tienda E-Commerce Completa**: Catálogo filtrable con ProductCards de fotos reales, buscador, carrito lateral interactivo (Drawer + CartItem + CartSummary) y cupón de descuento. (`npx @masitasia/ui block ecommerce-storefront`)

## 6. Buenas prácticas al generar UI con MasitasUI

1. Usar `Stack`, `Flex`, `Grid`, `BentoGrid` y `Container` para maquetar en lugar de escribir layouts ad-hoc que rompan en móvil.
2. Envolvé formularios con `FormField` para conectar `label`, `hint` y `error` de forma accesible.
3. Para E-Commerce, combinar `ProductCard`, `PriceTag`, `RatingStars`, `QuantityStepper`, `CartItem` y `CartSummary` dentro de un `Drawer`.
4. Para imágenes, preferir `PixelImage` (evita CLS con `aspectRatio` y trae lightbox nativo con `zoomable`).
5. Consultar el esquema JSON exacto de props de cualquier componente en `https://ui.masitasia.com.ar/r/latest/<kebab-name>.json`.
