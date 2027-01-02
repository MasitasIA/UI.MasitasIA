<p align="center">
  <img src="https://ui.masitasia.com.ar/Logo.png" alt="Logo de MasitasUI" width="128" />
</p>

# MasitasUI (`@masitasia/ui`)

Biblioteca de componentes React y Next.js en **TypeScript** con identidad **pixel art**, creada por **MasitasIA** para dashboards modernos, aplicaciones SaaS, portfolios y experiencias interactivas.

Web y documentación interactiva: https://ui.masitasia.com.ar/

<!-- AUTO-CATALOG-SUMMARY:START -->
- **103 componentes** en 11 categorías: *Core UI (39), Layouts (7), Pixel Art (10), Backgrounds (5), Animations (5), Transitions (4), Effects (4), Cursor Effects (5), Media & Content (6), E-Commerce (6) y Data Visualization (12)*.
<!-- AUTO-CATALOG-SUMMARY:END -->
- **Distribución dual desde una única fuente**:
  1. **CLI + Registry (principal)**: instalá componentes de a uno dentro de tu proyecto (TSX o JSX) y editá libremente su código.
  2. **Paquete npm (secundario)**: importá desde `@masitasia/ui` o por subruta (`@masitasia/ui/button`) con tree shaking ESM y tipos `.d.ts`.
- **Cero dependencias de runtime**, CSS puro encapsulado en `@layer masitas`, sin estilos globales intrusivos.
- **Accesible (WCAG 2.2 AA)**: HTML semántico (`<dialog>`, `<details>`, `aria-sort`, WAI-ARIA `combobox`), contraste verificado en modo claro/oscuro, navegación completa por teclado y respeto estricto de `prefers-reduced-motion`.

## Uso rápido — CLI + Registry

```bash
npx @masitasia/ui init
npx @masitasia/ui add button pixel-card area-chart
npx @masitasia/ui list
npx @masitasia/ui diff
npx @masitasia/ui update button
npx @masitasia/ui update --all
npx @masitasia/ui remove pixel-card
npx @masitasia/ui theme --preset arcade --px 3 --corners pixel
npx @masitasia/ui block list
npx @masitasia/ui block add dashboard-saas
npx @masitasia/ui doctor
```

Importá una sola vez las variables CSS en tu entrada principal:

```tsx
import './styles/masitas/tokens.css';
```

## Uso alternativo — Paquete npm

```bash
npm install @masitasia/ui
```

```tsx
import '@masitasia/ui/tokens.css';
import { Button, PixelCard, AreaChart, Starfield } from '@masitasia/ui';
```

## Catálogo generado automáticamente

<!-- AUTO-CATALOG-TABLE:START -->
| Categoría | Cantidad | Componentes |
| --- | :---: | --- |
| **Core UI** | 39 | `Accordion`, `Alert`, `Avatar`, `Badge`, `Breadcrumb`, `Button`, `Card`, `Checkbox`, `Combobox`, `CommandPalette`, `ContextMenu`, `DatePicker`, `Dialog`, `Divider`, `Drawer`, `DropdownMenu`, `EmptyState`, `FileUpload`, `FormField`, `IconButton`, `Input`, `Modal`, `Navbar`, `Pagination`, `Popover`, `Radio`, `Select`, `Sidebar`, `Skeleton`, `Slider`, `Spinner`, `Stepper`, `Switch`, `Tabs`, `Textarea`, `MasitasProvider`, `Toast`, `Tooltip`, `TreeView` |
| **Layouts** | 7 | `BentoGrid`, `Container`, `Flex`, `Grid`, `PixelPanel`, `PixelWindow`, `Stack` |
| **Pixel Art** | 10 | `HealthBar`, `PixelAvatar`, `PixelCard`, `PixelCraftingGrid`, `PixelDialogue`, `PixelFrame`, `PixelIcon`, `PixelInventory`, `PixelQuestLog`, `PixelSprite` |
| **Backgrounds** | 5 | `DitherGradient`, `PixelBackground`, `PixelGridPattern`, `PixelWaves`, `Starfield` |
| **Animations** | 5 | `CountUp`, `PixelFloat`, `PixelReveal`, `PixelScrambleText`, `Typewriter` |
| **Transitions** | 4 | `PixelDissolve`, `PixelGlitchTransition`, `PixelShatter`, `PixelWipe` |
| **Effects** | 4 | `ClickParticles`, `CRTScanlines`, `GlitchText`, `Sparkles` |
| **Cursor Effects** | 5 | `PixelCursorFollower`, `PixelCursorMagnet`, `PixelCursorRipple`, `PixelCursorSpotlight`, `PixelCursorTrail` |
| **Media & Content** | 6 | `PixelGallery`, `PixelImage`, `PixelImageCompare`, `PixelMediaCard`, `PixelProse`, `PixelVideoPlayer` |
| **E-Commerce** | 6 | `CartItem`, `CartSummary`, `PriceTag`, `ProductCard`, `QuantityStepper`, `RatingStars` |
| **Data Visualization** | 12 | `AreaChart`, `ChartsContainer`, `DataTable`, `DonutChart`, `FunnelChart`, `GaugeChart`, `HeatmapGrid`, `PieChart`, `Progress`, `RadarChart`, `StatCard`, `Table` |
<!-- AUTO-CATALOG-TABLE:END -->

## Desarrollo en el monorepo

```bash
npm install
npm run dev          # Genera el registry y levanta la web de docs + playground
npm run build        # Compila paquete npm + CLI + registry + docs + prerender SEO
npm run validate     # Verifica independencia, ausencia de ciclos/barrels y hashes
npm run typecheck    # Verifica los 4 tsconfig (lib, cli, docs, scripts)
npm run lint         # ESLint estricto + React Hooks v7
npm test             # Suites Vitest, seguridad CLI, teclado, SSR y vitest-axe
npm run test:e2e     # Instala todo vía CLI en proyectos TS y JS temporales y corre tsc
npm run test:browser # Pruebas E2E en navegador real (Playwright / Chromium)
```

## Compatibilidad

| Entorno | Soporte | Notas |
| --- | --- | --- |
| **React 18 / 19** (Vite, Parcel, etc.) | Completo | TypeScript prioritario (`.tsx`), JSX compatible (`--js`) |
| **Next.js (App Router)** | Completo | Incluye `'use client'`, SSR seguro y `tokens.css` en `app/layout.tsx` |
| **Next.js (Pages Router)** | Compatible | Usar `npx @masitasia/ui init --no-css-auto-import` e importar en `_app.tsx` |
| **React Router 7 / Remix / Astro** | Compatible | Islas/componentes React estándar con CSS `@layer masitas` |
| **React Native / Expo (Nativo)** | Parcial | Componentes UI requieren DOM/CSS web; `design-tokens.ts` y `pixel-matrix.ts` sí son reutilizables (y Expo Web / RN Web corre en navegador) |

## Licencia

MIT © MasitasIA. Tipografía display: Silkscreen (SIL Open Font License 1.1).
