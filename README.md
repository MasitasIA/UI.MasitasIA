<p align="center">
  <img src="./apps/docs/public/Logo.png" alt="Logo de MasitasUI" width="128" />
</p>

# MasitasUI (`@masitasia/ui`)

Biblioteca de componentes React y Next.js en **TypeScript** con identidad **pixel art**, creada por **MasitasIA** para dashboards modernos, aplicaciones SaaS, portfolios y experiencias interactivas.

Web y documentación interactiva: https://ui.masitasia.com.ar/

- **58 componentes** en 7 categorías: *Core UI, Layouts, Pixel Art, Backgrounds, Animations, Effects y Data Visualization*.
- **Distribución dual desde una única fuente**:
  1. **CLI + Registry (principal)**: instalá componentes de a uno dentro de tu proyecto (TSX o JSX) y editá libremente su código.
  2. **Paquete npm (secundario)**: importá desde `@masitasia/ui` o por subruta (`@masitasia/ui/button`) con tree shaking ESM y tipos `.d.ts`.
- **Cero dependencias de runtime**, CSS puro encapsulado en `@layer masitas`, sin estilos globales intrusivos.
- **Accesible**: HTML semántico (`<dialog>`, `<details>`, `aria-sort`), contraste WCAG AA en modo claro/oscuro y respeto estricto de `prefers-reduced-motion`.

## Uso rápido — CLI + Registry

```bash
npx @masitasia/ui init
npx @masitasia/ui add button pixel-card pixel-background
npx @masitasia/ui list
npx @masitasia/ui diff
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
import { Button, PixelCard, Starfield } from '@masitasia/ui';
```

## Desarrollo en el monorepo

```bash
npm install
npm run dev          # Genera el registry y levanta la web de docs + playground
npm run build        # Compila paquete npm + CLI + registry + docs
npm run validate     # Verifica independencia, ausencia de ciclos/barrels y hashes
npm test             # Pruebas unitarias y auditoría vitest-axe
npm run test:e2e     # Instala todo vía CLI en proyectos TS y JS temporales y corre tsc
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
