# AGENTS.md — Guía de ingeniería para MasitasUI (`@masitasia/ui`)

Este documento define las reglas de arquitectura, convenciones, restricciones técnicas y flujo de verificación que todo agente o colaborador debe seguir al trabajar en **UI.MasitasIA** (estado actual: **v0.9.0**, **82 componentes** en **8 categorías** + **4 blocks CLI**).

---

## 1. Identidad del proyecto y voz editorial

- **Proyecto**: **MasitasUI** (`@masitasia/ui`), biblioteca de componentes React/TypeScript con identidad **Pixel Art moderna**, distribución dual (**CLI + Registry** como canal principal y **paquete npm** como canal secundario).
- **Autoría**: Proyecto desarrollado de forma individual por **MasitasIA**.
  - En toda la documentación, textos de la web y README se habla en **primera persona singular** o tono técnico directo (nunca en plural corporativo como *"nosotros"* ni *"el equipo"*).
  - Nunca incluir nombres personales reales en código, comentarios, commits ni documentación; referenciar siempre a **MasitasIA**.
- **Configuración centralizada**: [masitas.config.ts](masitas.config.ts) concentra nombre, paquete npm, comando CLI, dominio (`ui.masitasia.com.ar`), URLs del registry, presets de temas y opciones globales. Tras editarlo, ejecutar `npm run generate` para sincronizar `packages/masitasui/package.json`, `packages/masitasui/cli/defaults.ts`, `README.md`, `packages/masitasui/README.md` y `apps/docs/index.html`.

---

## 2. Estructura del monorepo (v0.7.0 — 78 componentes + 4 blocks CLI)

```text
masitasui/
├─ masitas.config.ts              # Configuración única centralizada
├─ playwright.config.ts           # Pruebas E2E en navegador real (Chromium por defecto)
├─ wrangler.jsonc                 # Deploy en Cloudflare Workers (Static Assets)
├─ registry-snapshots/<ver>/      # Snapshots históricos inmutables del registry (0.1.0 – 0.8.0)
├─ e2e/                           # Suite Playwright E2E sobre la web de docs
├─ packages/masitasui/
│  ├─ src/
│  │  ├─ core/                    # Componentes Core UI (39)
│  │  ├─ layouts/                 # Layouts (7)
│  │  ├─ pixel-art/               # Componentes Pixel Art (10, incluye PixelFrame)
│  │  ├─ backgrounds/             # Fondos (3)
│  │  ├─ animations/              # Animaciones (3)
│  │  ├─ transitions/             # Transiciones Pixel Art (4: PixelShatter, PixelDissolve, PixelWipe, PixelGlitchTransition)
│  │  ├─ effects/                 # Efectos visuales (4)
│  │  ├─ data-viz/                # Visualización de datos (12)
│  │  ├─ lib/                     # Utilidades compartidas (cx, corners, tokens, hooks, polar-chart)
│  │  └─ styles/                  # tokens.css y fuentes Silkscreen (.woff2)
│  ├─ cli/                        # CLI (init, add, block, theme, update, remove, doctor, list, diff)
│  ├─ meta.ts                     # Tipos y categorías del catálogo
│  └─ test/                       # Suites Vitest + Testing Library + vitest-axe + SSR
├─ apps/docs/                     # Web de documentación interactiva (dogfooding 100% MasitasUI)
│  ├─ index.html                  # App principal (BrowserRouter + prerender SEO post-build)
│  ├─ sandbox.html                # Runtime aislado para LiveEditor (iframe sandbox)
│  └─ public/_headers             # Cabeceras CORS y caché para Cloudflare Workers
├─ examples/                      # Apps de integración fuera de workspaces (vite-app, nextjs-app)
└─ scripts/                       # generate-index, build-registry, prerender-docs, validate, e2e
```

---

## 3. Restricciones técnicas obligatorias

- **Cero dependencias visuales ni de runtime** en `@masitasia/ui`: solo `react >= 18` y `react-dom >= 18` como `peerDependencies`.
- **Todo elemento visual se genera por código**: HTML semántico, CSS puro, React y SVG inline o Canvas programático. Prohibido usar icon packs externos, imágenes rasterizadas para construir componentes o librerías CSS de terceros.
- **TypeScript primero** (`strict: true`, `target: ES2022` en `tsconfig.base.json`). No introducir métodos ES2023+ como `Array.prototype.toSorted()` en `packages/masitasui/src/` mientras el target de la librería sea `ES2022`.
- **Compatibilidad SSR y Next.js App Router**:
  - Todo componente interactivo que use hooks de estado/efectos o APIs del DOM debe comenzar con `'use client';`.
  - Proteger cualquier acceso a `window`, `document` o `localStorage` para que `renderToString` e `hydrateRoot` funcionen sin errores ni *hydration mismatches*.
- **Validación estricta de datos**: los componentes de entrada y gráficos (`DatePicker`, `DonutChart`, `PieChart`, `GaugeChart`, `AreaChart`, `FunnelChart`, `RadarChart`) deben validar entradas reales (`Number.isFinite()`, fechas de calendario reales y años bisiestos), mostrar estado accesible `role="alert"` y disparar `onInvalid` sin ocultar errores ni romper el render.
- **Modern Web Guidance**: consultar `modern-web-guidance` antes de implementar o refactorizar patrones de HTML, CSS o JS del navegador.
  - **Política de soporte de navegadores**: las funciones *Baseline Widely Available* se usan sin fallback; las *Newly Available* o de soporte limitado deben incluir degradación progresiva o fallback liviano sin dependencias externas.

---

## 4. Sistema de diseño y reglas de CSS

- **Aislamiento por capas**: todos los estilos de la librería viven dentro de `@layer masitas`. Los estilos propios de la documentación viven en `@layer docs` (`apps/docs/src/docs.css`).
- **Tokens `--ms-*`**: usar exclusivamente variables de `packages/masitasui/src/styles/tokens.css` (generado desde `src/lib/design-tokens.ts`).
- **Bordes redondeados y círculos Pixel Art (v0.7.0)**: motor CSS generado matemáticamente desde `scripts/generate-tokens.ts` usando `clip-path: polygon(evenodd, ...)` en `::after` con 6 geometrías (`sharp | pixel | pixel-lg | pixel-xl | pill | circle`), 5 estilos de contorno (`solid | bevel | double | dashed | none`), prop nativa `corners` + `borderStyle` en 27 componentes + `<PixelFrame>`, y `cornersScope="buttons | all"` en `MasitasProvider`.
- **Modo claro / oscuro (`data-theme`)**:
  - `tokens.css` controla `color-scheme` sobre `[data-theme='light']`, `[data-theme='dark']` y `[data-theme='system']` usando `light-dark(...)`.
  - **CRÍTICO**: nunca declarar `color-scheme` en `:root` dentro de `@layer docs` ni fuera de `@layer masitas`, ya que pisaría `[data-theme='light' | 'dark']` y rompería el cambio manual de tema.
- **Accesibilidad (objetivo WCAG 2.2 AA)**:
  - Usar elementos nativos siempre que existan (`<dialog>.showModal()` en `Modal`, `Dialog`, `Drawer` y `CommandPalette`; `<details>/<summary>` en `Accordion`; `aria-sort` en `DataTable`; WAI-ARIA `combobox`/`listbox` en `Combobox`; WAI-ARIA `tree`/`treeitem` en `TreeView`).
  - En gráficos SVG que contienen nodos o sectores enfocables por teclado (`role="button"`), usar `role="group"` (no `role="img"`) en el `<svg>` padre para cumplir la regla `nested-interactive` de `axe`.
  - En grillas de botones directos (`PixelInventory`, `DatePicker`, `PixelCraftingGrid`), usar `role="group"` para cumplir `aria-required-children`.
  - Respetar `prefers-reduced-motion` en animaciones y efectos, y documentar `a11y` en el `.meta.ts` de cada componente.

---

## 5. Convenciones para agregar o modificar componentes

1. **Fuente única de verdad**: cada componente vive en `packages/masitasui/src/<categoría>/<kebab-name>/` con:
   - `<name>.tsx`
   - `<name>.css` (encapsulado en `@layer masitas`)
   - `<name>.meta.ts` (usando `defineItem(...)` de `../../../meta`, incluyendo `api`, `examples` y `a11y`)
   - `examples/basic.tsx` (y `examples/advanced.tsx` para casos interactivos complejos)
2. **Prohibido importar desde el barrel** (`../../index`) dentro de los componentes del registry. Usar siempre rutas relativas directas (p. ej. `../../lib/cx`, `../../lib/polar-chart`, `../../pixel-art/pixel-icon/pixel-icon`, `../modal/modal`). `npm run validate` falla si detecta ciclos o imports de barrel.
3. **Sincronización obligatoria**: después de crear o editar componentes, ejecutar:
   - `npm run generate` (actualiza `src/index.ts`, `cli/defaults.ts`, `exports` de `packages/masitasui/package.json`, `README.md`, `packages/masitasui/README.md` y conteo en `apps/docs/index.html`)
   - `npm run registry` (genera `apps/docs/public/r/{v1,<version>}`, `apps/docs/src/generated/catalog.ts`, `sitemap.xml` y `robots.txt`)
   - `npm run validate` (verifica integridad del grafo del registry)
4. **Versionado histórico del registry**:
   - `apps/docs/public/r` está en `.gitignore` y se regenera en cada build.
   - Antes de subir la versión en `packages/masitasui/package.json`, archivar el índice anterior en `registry-snapshots/<versión>/index.json` para conservar la compatibilidad histórica y calcular automáticamente la última versión modificada en el sidebar.

---

## 6. Reglas de la web de documentación (`apps/docs`)

- **Dogfooding**: la web de documentación debe construirse con los propios componentes de MasitasUI (`Navbar`, `Sidebar`, `Drawer`, `CommandPalette`, `EmptyState`, `Modal`, `Tabs`, `Progress`, `StatCard`, `Table`, `CodeBlock`, etc.).
- **Ruteo y páginas**: usa `BrowserRouter` con redirección automática de URLs heredadas (`/#/ruta` → `/ruta`), metadatos SEO dinámicos (`apps/docs/src/lib/seo.ts`), `RouteErrorBoundary`, `/bordes`, `/changelog`, `/roadmap` y `/licencia`.
- **Prerender SEO estático**: `npm run build:docs` ejecuta `scripts/prerender-docs.ts` tras `vite build`, generando `apps/docs/dist/<ruta>/index.html` con `<title>`, `description`, `canonical`, Open Graph y Twitter Cards reales para todas las rutas estáticas y de componentes.
- **Menú móvil único**: `<Navbar className="docs-navbar">` oculta `.ms-navbar__burger` y `.ms-navbar__drawer` para que en móvil exista un único botón de menú que abre el `<Drawer>` unificado con guías, buscador y categorías.
- **Sandbox de `LiveEditor.tsx`**:
  - Corre en `<iframe sandbox="allow-scripts">` **sin** `allow-same-origin` (origen opaco `null`), comunicándose solo por `postMessage` con `channelId` y verificación de `event.source`.
  - Porque los módulos ES del sandbox se solicitan con `Origin: null`, `/assets/*` y `/sandbox.html` en `apps/docs/public/_headers` y `server.headers`/`preview.headers` en `apps/docs/vite.config.ts` **deben** conservar `Access-Control-Allow-Origin: *`.

---

## 7. Reglas de seguridad del CLI (`packages/masitasui/cli`)

- Validar siempre nombres de ítems, canales, rutas relativas, fuentes, manifiestos y dependencias npm mediante `packages/masitasui/cli/security.ts`.
- Toda escritura o borrado de archivos debe pasar por `assertPathInsideProject(cwd, relPath)` para bloquear *path traversal*.
- Todas las descargas HTTP en `fetcher.ts` deben mantener timeout (`AbortController`) y límite de bytes en streaming.
- Nunca invocar un shell genérico con argumentos sin validar al instalar dependencias externas, especialmente en Windows.
- `update` nunca debe sobrescribir archivos modificados localmente sin autorización explícita (interactiva en TTY o `--force`/`--strategy`). `remove` debe bloquear la eliminación si otro ítem instalado depende del componente salvo `--force`.

---

## 8. Entorno Windows y scripts

- **Rutas con acentos en Node 22 (Windows)**: evitar `fs.cpSync(srcDir, destDir, { recursive: true })` sobre rutas con caracteres no ASCII (como `Programación`), ya que puede fallar silenciosamente. Copiar archivo por archivo con `copyFileSync` y `mkdirSync(..., { recursive: true })`.
- **PowerShell 5.1**: en comandos locales en Windows, separar instrucciones con `;` y comprobar `$LASTEXITCODE` (no usar `&&`).

---

## 9. Verificación obligatoria y despliegue

Antes de dar por terminada cualquier tarea o fase, ejecutar y confirmar que pasen sin errores:

```bash
npm run build       # Compila @masitasia/ui + CLI + registry + docs + prerender SEO
npm run validate    # Verifica grafo del registry sin ciclos ni barrels
npm run typecheck   # Verifica los 4 tsconfig (lib, cli, docs, scripts)
npm run lint        # ESLint estricto (incluye reglas de React Hooks v7)
npm test            # Vitest: unitarios, integración CLI, seguridad, a11y axe, teclado y SSR
npm run test:e2e     # Instalación real CLI (TS con tsc --noEmit + JS con CSS concentrado)
npm run test:browser # Playwright E2E en navegador real (Chromium escritorio + móvil)
npm run verify:pack  # Smoke test del tarball real `npm pack` de @masitasia/ui + CLI
```

- **Producción**: desplegado en **Cloudflare Workers** (`ui-masitasia`, dominio `https://ui.masitasia.com.ar/`), conectado automáticamente a la rama `main` de `MasitasIA/UI.MasitasIA` (`npm run build:docs` → `npx wrangler deploy`).
- **CI (GitHub Actions)**: [.github/workflows/ci.yml](.github/workflows/ci.yml) valida Node `20` y `22`, compatibilidad real con React `18` y `19` en `examples/vite-app`, build SSR real en `examples/nextjs-app` y pruebas de navegador real (`browser-e2e` con Playwright).
