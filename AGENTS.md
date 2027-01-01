# AGENTS.md — Guía de ingeniería y traspaso para MasitasUI (`@masitasia/ui`)

Este documento concentra las reglas de arquitectura, convenciones, hallazgos técnicos críticos, estado actual y hoja de ruta que cualquier agente o colaborador debe seguir al trabajar en **UI.MasitasIA**.

- **Estado actual**: **`v1.0.0`** (versión estable pública, garantía SemVer 1.x).
- **Catálogo**: **82 componentes** en **8 categorías** + **4 blocks CLI** (**96 ítems** totales en el registry, **91 rutas SEO** prerenderizadas).
- **Verificación en verde**: `build`, `validate`, `typecheck`, `lint`, `117/117` Vitest (30 suites), `test:e2e`, `verify:pack` (382 archivos, 362.9 kB gzip) y `5/5` Playwright Chromium (escritorio + móvil `390×844` + CSS en vivo).

---

## 1. Identidad del proyecto y voz editorial

- **Proyecto**: **MasitasUI** (`@masitasia/ui`), biblioteca de componentes React/TypeScript con estética **SaaS moderna y formal con identidad Pixel Art** (evitar estética "cyberpunk/neón futurista" o recargada). Distribución dual: **CLI + Registry** como canal principal y **paquete npm** como canal secundario.
- **Autoría**: Proyecto desarrollado de forma individual por **MasitasIA**.
  - En toda la documentación, textos de la web y README hablar en **primera persona singular** o tono técnico directo (nunca en plural corporativo como *"nosotros"* ni *"el equipo"*).
  - Nunca incluir nombres personales reales en código, comentarios, commits ni documentación; referenciar siempre a **MasitasIA**.
- **Configuración centralizada**: [masitas.config.ts](masitas.config.ts) concentra nombre, paquete npm, comando CLI, dominio (`ui.masitasia.com.ar`), URLs del registry, presets de temas y opciones globales. Tras editarlo, ejecutar `npm run generate` para sincronizar `packages/masitasui/package.json`, `packages/masitasui/cli/defaults.ts`, `README.md`, `packages/masitasui/README.md` y `apps/docs/index.html`.

---

## 2. Estructura del monorepo (v0.9.0 — 82 componentes en 8 categorías + 4 blocks CLI)

```text
masitasui/
├─ masitas.config.ts              # Configuración única centralizada
├─ playwright.config.ts           # Pruebas E2E en navegador real (Chromium por defecto)
├─ wrangler.jsonc                 # Deploy en Cloudflare Workers (Static Assets)
├─ registry-snapshots/<ver>/      # Snapshots históricos inmutables del registry (0.1.0 – 0.9.0)
├─ e2e/                           # Suite Playwright E2E sobre la web de docs (escritorio + móvil)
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
│  │  ├─ lib/                     # Utilidades compartidas (cx, corners, tokens, hooks, polar-chart, use-scroll-progress)
│  │  └─ styles/                  # tokens.css y fuentes Silkscreen (.woff2)
│  ├─ cli/                        # CLI (init, add, block, theme, update, remove, doctor, list, diff)
│  ├─ meta.ts                     # Tipos y 8 categorías del catálogo
│  └─ test/                       # 30 suites Vitest + Testing Library + vitest-axe + SSR + guardias v0.8.0
├─ apps/docs/                     # Web de documentación interactiva (dogfooding 100% MasitasUI)
│  ├─ index.html                  # App principal (BrowserRouter + prerender SEO post-build)
│  ├─ sandbox.html                # Runtime aislado para LiveEditor (iframe sandbox)
│  ├─ src/sandbox/                # main.tsx + transform-live-css.ts (CSS en vivo)
│  └─ public/_headers             # Cabeceras CORS y caché para Cloudflare Workers
├─ examples/                      # Apps de integración fuera de workspaces (vite-app, nextjs-app)
└─ scripts/                       # generate-tokens, generate-index, build-registry, prerender-docs, validate, e2e, verify-pack
```

---

## 3. Restricciones técnicas obligatorias

- **Cero dependencias visuales ni de runtime** en `@masitasia/ui`: solo `react >= 18` y `react-dom >= 18` como `peerDependencies`.
- **Todo elemento visual se genera por código**: HTML semántico, CSS puro, React y SVG inline o Canvas programático. Prohibido usar icon packs externos, imágenes rasterizadas para construir componentes o librerías CSS de terceros.
- **TypeScript primero** (`strict: true`, `target: ES2022` en `tsconfig.base.json`). No introducir métodos ES2023+ como `Array.prototype.toSorted()` en `packages/masitasui/src/` mientras el target de la librería sea `ES2022`.
- **Compatibilidad SSR y Next.js App Router**:
  - Todo componente interactivo que use hooks de estado/efectos (`useState`, `useEffect`, `useId`, etc.) o APIs del DOM **debe** comenzar con `'use client';` (validado automáticamente en `packages/masitasui/test/v080-audit.test.tsx`).
  - Proteger cualquier acceso a `window`, `document` o `localStorage` para que `renderToString` e `hydrateRoot` funcionen sin errores ni *hydration mismatches*.
- **Validación estricta de datos**: `DatePicker`, `DonutChart`, `PieChart`, `GaugeChart`, `AreaChart`, `FunnelChart` y `RadarChart` deben validar entradas reales (`Number.isFinite()`, fechas de calendario reales y años bisiestos), mostrar estado accesible `role="alert"` y disparar `onInvalid`.
- **Modern Web Guidance**: consultar `modern-web-guidance` antes de implementar o refactorizar patrones de HTML, CSS o JS del navegador.
  - **Política de soporte**: *Baseline Widely Available* sin fallback; *Newly Available* o de soporte limitado con degradación progresiva liviana sin dependencias externas.

---

## 4. Sistema de diseño, CSS y aprendizajes críticos (no romper)

- **Aislamiento por capas**: todos los estilos de la librería viven dentro de `@layer masitas`. Los estilos propios de la documentación viven en `@layer docs` (`apps/docs/src/docs.css`). Compatible con **Tailwind CSS v4** declarando `@layer theme, base, masitas, components, utilities;` (documentado en `/instalacion`).
- **Tokens `--ms-*`**: usar exclusivamente variables de `packages/masitasui/src/styles/tokens.css` (generado por `npx tsx scripts/generate-tokens.ts` desde `src/lib/design-tokens.ts`). Nunca editar `tokens.css` a mano.
- **Bordes redondeados y círculos Pixel Art**:
  - Motor generado en `scripts/generate-tokens.ts` con 6 geometrías (`sharp | pixel | pixel-lg | pixel-xl | pill | circle`), 5 estilos (`solid | bevel | double | dashed | none`), props nativas `corners` + `borderStyle` en 31+ componentes + `<PixelFrame>`, y `cornersScope="buttons | all"` en `MasitasProvider`.
  - **Sin sangrado subpixel**: el `::after` cubre `0 0, 100% 0, 100% 100%, 0 100%` restando solo el hueco interior con `evenodd`; el `clip-path` del padre recorta ambos en una sola pasada.
  - **Paddings y altura reactivos a `--ms-px`**: cada forma expone `--ms-corner-pad-x`, `--ms-corner-pad-y` y `--ms-corner-min-h` con `max(...)` para evitar que `pixel-xl` o `pill` pisen texto en `3px`/`4px`.
  - **Estilos de borde**: `double` usa `--ms-corner-double-ring` (doble anillo RPG concéntrico en un único `polygon(evenodd)`); `bevel` usa `color-mix(in oklab, ...)` + `linear-gradient(135deg)` en `::after`. En `<PixelFrame>`, la sombra externa usa 3 `drop-shadow` encadenados en pasos de `--ms-px` para evitar huecos diagonales.
  - **Elementos reemplazados**: `<textarea>` y `<svg>` no renderizan `::after`; `Textarea` (`.ms-textarea-wrap`) y `PixelAvatar` (`.ms-pavatar-wrap`) los envuelven cuando se pasa `corners`/`borderStyle`.
- **Modo claro / oscuro (`data-theme`) y Alto Contraste (`forced-colors: active`)**:
  - `tokens.css` controla `color-scheme` sobre `[data-theme='light' | 'dark' | 'system']` usando `light-dark(...)`. **CRÍTICO**: nunca declarar `color-scheme` en `:root` dentro de `@layer docs` ni fuera de `@layer masitas`.
  - `tokens.css` incluye bloque completo `@media (forced-colors: active)` mapeando tokens a *System Colors*, restaurando `clip-path: none; border: var(--ms-border-width) solid ButtonText;`, ocultando `::after`, forzando `outline: 2px solid Highlight` en `:focus-visible` y `stroke: CanvasText` en gráficos SVG.
- **Canvas 2D y `light-dark(...)` (CRÍTICO)**:
  - En Chromium, `getComputedStyle(el).getPropertyValue('--ms-color-bg')` devuelve literalmente `"light-dark(...)"`, lo cual **Canvas 2D rechaza y cae a `#000000`**.
  - En cualquier componente Canvas 2D, resolver siempre los colores con `resolveCanvasColor()` de `packages/masitasui/src/lib/use-scroll-progress.ts` (que evalúa el color real `rgb(...)` mediante un nodo sonda).
- **Transiciones (`src/transitions/`)**:
  - Los 4 componentes (`PixelShatter`, `PixelDissolve`, `PixelWipe`, `PixelGlitchTransition`) comparten la misma API formal: `mode="trigger" | "scroll" | "divider"`, `pixelSize`, `borderWidth`, `borderColor`, `scrollSpeed`, `fromColor`, `toColor`, `height`.
  - En `mode="divider"` auto-detectan el `backgroundColor` de las secciones anterior y siguiente mediante `detectSiblingBgColor()` y se re-dibujan al cambiar `data-theme`.
- **Accesibilidad (objetivo WCAG 2.2 AA)**:
  - Usar elementos nativos (`<dialog>.showModal()`, `<details>/<summary>`, `aria-sort`, WAI-ARIA `combobox`/`listbox`, `tree`/`treeitem`).
  - En `<svg>` con hijos enfocables (`role="button"`), usar `role="group"` (no `role="img"`) para cumplir `nested-interactive` de `axe`.
  - En grillas de botones directos (`PixelInventory`, `DatePicker`, `PixelCraftingGrid`), usar `role="group"` para `aria-required-children`.
  - Respetar `prefers-reduced-motion` en todo `@keyframes` y Canvas 2D, y documentar `a11y` en el `.meta.ts` de cada componente.

---

## 5. Convenciones para agregar o modificar componentes

1. **Fuente única de verdad**: cada componente vive en `packages/masitasui/src/<categoría>/<kebab-name>/` con `<name>.tsx`, `<name>.css` (`@layer masitas`), `<name>.meta.ts` (`defineItem`, `api`, `examples`, `a11y`) y `examples/basic.tsx` (+ `examples/advanced.tsx`).
2. **Prohibido importar desde el barrel** (`../../index`) dentro de `packages/masitasui/src/`. Usar siempre rutas relativas directas. `npm run validate` falla si detecta ciclos o barrels.
3. **Guardia de tests**: si se cambia la cantidad total de componentes, actualizar `expect(componentCount).toBe(82)` en `packages/masitasui/test/v080-audit.test.tsx`.
4. **Sincronización obligatoria**: tras editar componentes o `masitas.config.ts`, ejecutar `npm run generate`, `npm run registry` y `npm run validate` (o `npm run build && npm run validate`).
5. **Versionado histórico del registry**:
   - `apps/docs/public/r` está en `.gitignore` y se regenera en cada build.
   - Antes de subir `version` en `packages/masitasui/package.json`, archivar `apps/docs/public/r/<ver-anterior>/index.json` en `registry-snapshots/<ver-anterior>/index.json` y sincronizar `package-lock.json` con `npm install --package-lock-only`.

---

## 6. Reglas de la web de documentación (`apps/docs`)

- **Dogfooding**: construida 100% con MasitasUI. En `HomePage.tsx`, `<PixelShatter mode="divider" />` separa el Hero del contenido SaaS y debe quedar **fuera** de `.docs-below-fold` (no poner `position: sticky` ni divisores de scroll dentro de `content-visibility: auto`).
- **Ruteo y SEO**: `BrowserRouter` con redirección heredada `/#/ruta` → `/ruta`, metadatos dinámicos (`apps/docs/src/lib/seo.ts`), `RouteErrorBoundary`, `/bordes`, `/temas`, `/changelog`, `/roadmap`, `/licencia` y prerender estático post-build (`scripts/prerender-docs.ts` → 91 rutas HTML).
- **Menú móvil único**: `<Navbar className="docs-navbar">` oculta `.ms-navbar__burger` y `.ms-navbar__drawer` para que en móvil exista un único botón (`Abrir menú lateral`) que abre el `<Drawer>` unificado.
- **Sandbox de `LiveEditor.tsx`**:
  - Corre en `<iframe sandbox="allow-scripts">` **sin** `allow-same-origin` (origen opaco `null`), con `Access-Control-Allow-Origin: *` en `apps/docs/public/_headers` y `apps/docs/vite.config.ts`.
  - **CSS en vivo**: `apps/docs/src/sandbox/transform-live-css.ts` reescribe `.live-scope` → `#sandbox-root` y propaga custom properties (`--*`) declaradas en `.live-scope` sobre `:root`, `html[data-theme]`, `#sandbox-root`, `#sandbox-root [class*="ms-"]` y portales directos en `body` (fuera de `@layer masitas`). El `--ms-px` base va en `#masitas-sandbox-base` (nunca inline en `documentElement.style`) y los cambios de CSS se envían vía `postMessage({ type: 'css' })` sin re-montar React. Nunca usar comentarios CSS anidados en el texto inicial.

---

## 7. Reglas de seguridad del CLI (`packages/masitasui/cli`)

- Validar nombres, canales, rutas, fuentes, manifiestos y dependencias npm mediante `packages/masitasui/cli/security.ts`.
- Toda escritura/borrado debe pasar por `assertPathInsideProject(cwd, relPath)`.
- Descargas HTTP en `fetcher.ts` con timeout (`AbortController`) y límite de bytes en streaming.
- `invokedDirectly` en `cli/index.ts` usa `realpathSync` + `.toLowerCase()` en Windows para soportar symlinks `node_modules/.bin/masitasui`.
- `update` nunca sobrescribe archivos modificados localmente sin autorización; `remove` bloquea eliminación si otro ítem depende del componente salvo `--force`.

---

## 8. Entorno Windows y scripts

- **Rutas con acentos en Node 22 (Windows)**: evitar `fs.cpSync(srcDir, destDir, { recursive: true })` sobre rutas con caracteres no ASCII (como `Programación`). Copiar archivo por archivo con `copyFileSync` y `mkdirSync(..., { recursive: true })`.
- **PowerShell 5.1**: separar instrucciones con `;` y comprobar `$LASTEXITCODE` (no usar `&&`).

---

## 9. Verificación obligatoria y despliegue

Antes de dar por terminada cualquier tarea o release, ejecutar y confirmar que pasen con código `0`:

```bash
npm run build        # Compila @masitasia/ui + CLI + registry + docs + prerender SEO
npm run validate     # Verifica grafo del registry sin ciclos ni barrels
npm run typecheck    # Verifica los 4 tsconfig (lib, cli, docs, scripts)
npm run lint         # ESLint estricto (incluye reglas de React Hooks v7)
npm test             # Vitest: 30 suites / 117 tests (unitarios, CLI, seguridad, axe, teclado, SSR, auditoría)
npm run test:e2e     # Instalación real CLI (TS con tsc --noEmit + JS con CSS concentrado)
npm run verify:pack  # Smoke test del tarball real `npm pack` de @masitasia/ui + binario CLI
npm run test:browser # Playwright E2E en navegador real (Chromium escritorio + móvil 390x844 + CSS en vivo)
```

- **Producción**: desplegado en **Cloudflare Workers** (`ui-masitasia`, `https://ui.masitasia.com.ar/`), conectado a la rama `main` de `MasitasIA/UI.MasitasIA` (`npm run build:docs` → `npx wrangler deploy`).
- **CI (GitHub Actions)**: [.github/workflows/ci.yml](.github/workflows/ci.yml) valida Node `20` y `22`, React `18` y `19` en `examples/vite-app`, SSR real en `examples/nextjs-app` y `browser-e2e` con Playwright.

---

## 10. Checklist exacta para el lanzamiento oficial `v1.0.0`

1. **Publicar/comitear `v0.9.0` en `main`** y verificar en GitHub Actions que pasen todos los jobs (incluyendo Node 20/22, React 18/19, Next.js SSR y Playwright) y el deploy automático en `https://ui.masitasia.com.ar/`.
2. **Archivar snapshot `0.9.0`**: copiar `apps/docs/public/r/0.9.0/index.json` a `registry-snapshots/0.9.0/index.json`.
3. **Subir versión a `1.0.0`**: actualizar `packages/masitasui/package.json` a `"1.0.0"` y ejecutar `npm install --package-lock-only`.
4. **Actualizar notas de lanzamiento**:
   - `apps/docs/src/pages/ChangelogPage.tsx` (entrada `1.0.0` con promesa SemVer y resumen de los 82 componentes).
   - `apps/docs/src/pages/RoadmapPage.tsx` (marcar `v1.0.0` como lanzada y definir horizonte post-1.0 / `v1.1.0`).
   - Revisar `README.md` y `packages/masitasui/README.md` (badges de versión npm, ejemplos de instalación y enlace a `https://ui.masitasia.com.ar/`).
5. **Verificación final pre-publish**: correr los 8 comandos de la sección 9 + `npm publish --dry-run -w @masitasia/ui`.
6. **Publicar en npm y GitHub**:
   - `npm login` (con cuenta con permiso sobre el scope `@masitasia`).
   - `npm publish --access public -w @masitasia/ui` (opcionalmente probar antes `1.0.0-rc.1` con `--tag next`).
   - Crear git tag `v1.0.0` (`git tag -a v1.0.0 -m "MasitasUI v1.0.0" && git push origin v1.0.0`) y publicar GitHub Release.
   - Smoke test final en una carpeta externa vacía: `npx @masitasia/ui@1.0.0 init` y `npx @masitasia/ui@1.0.0 add button pixel-shatter` apuntando al registry público `https://ui.masitasia.com.ar/r`.
