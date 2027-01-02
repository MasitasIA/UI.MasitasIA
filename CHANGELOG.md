# Changelog — MasitasUI (`@masitasia/ui`)

Todas las modificaciones relevantes de **MasitasUI** siguen [Semantic Versioning](https://semver.org/).

## [1.4.1] — Skill IA para agentes (/agentes) y Fuentes, Paletas e Íconos (/recursos)

### Agregado
- **Skill pública para agentes de IA (`/SKILL.md` y `/llms.txt`)**: generada automáticamente por `scripts/generate-index.ts` con el catálogo completo (103 componentes, 11 categorías y 9 blocks), reglas de `@layer masitas`, tokens `--ms-*`, SSR y comandos CLI.
- **Nueva sección `/agentes` (`Agentes y Skill IA`)**: prompts listos para pegar a tu agente, copia/descarga directa de `SKILL.md` y guías de instalación para Antigravity, Claude Code, Cursor, Codex y GitHub Copilot.
- **Nueva sección `/recursos` (`Fuentes, Paletas e Íconos recomendados`)**:
  - 6 pairings tipográficos gratuitos (OFL) con vista previa y CSS copiable.
  - 6 paletas de color recomendadas con vista previa en vivo, swatches copiables y exportación `--ms-color-*`.
  - Galería interactiva de los 32 `<PixelIcon />` nativos (con filtro y copia JSX) + 5 librerías externas recomendadas (`pixelarticons`, `lucide-react`, `@tabler/icons-react`, `@phosphor-icons/react`, `@hackernoon/pixel-icon-library`).

## [1.4.0] — Nueva categoría E-Commerce (6) y Storefront con fotos reales

### Agregado
- **Nueva categoría `E-Commerce` (`ecommerce`)** con 6 componentes (103 componentes totales en 11 categorías):
  - `PriceTag`: formato de moneda `Intl.NumberFormat`, precio tachado `compareAtPrice`, badge de porcentaje automático y texto de cuotas/período.
  - `RatingStars`: estrellas pixel art en modo solo lectura (con medias estrellas) o selector interactivo accesible (`role="slider"`).
  - `QuantityStepper`: selector compacto de unidades con límites `min`/`max`, `step` y navegación por teclado.
  - `ProductCard`: tarjeta de catálogo con fotografía 1:1, badges, vista rápida, calificación, precio y acción de compra con control de stock.
  - `CartItem`: línea de producto en carrito con miniatura, variante, `QuantityStepper`, subtotal de línea y botón quitar.
  - `CartSummary`: resumen de compra con subtotal, descuentos, envío, impuestos, cupón promocional y barra de progreso hacia envío gratis.
- **9.º block CLI `ecommerce-storefront`** y demos interactivas en `/ejemplos` con 4 fotografías de producto reales (`hoodie-crimson.jpg`, `keyboard-retro.jpg`, `mug-ceramic.jpg`, `headphones-studio.jpg`), filtros, carrito en `Drawer` y cupón `MASITA10`.

## [1.3.0] — Nueva categoría Media & Content (6) y Sidebar colapsable

### Agregado
- **Nueva categoría `Media & Content` (`media`)** con 6 componentes (97 componentes totales en 10 categorías):
  - `PixelImage`: imágenes responsive con `aspectRatio` (cero CLS), `priority` LCP, `pixelated`, fallback automático, `caption` y lightbox `<dialog>`.
  - `PixelImageCompare`: comparador Antes / Después con puntero y teclado (`role="slider"`).
  - `PixelGallery`: galería responsive con lightbox nativo navegable por flechas y Escape.
  - `PixelVideoPlayer`: reproductor HTML5 `<video>` con barra pixel art (play/pausa, progreso, silencio, velocidad 0.5x–2x, pantalla completa) o controles nativos.
  - `PixelMediaCard`: tarjeta multimedia vertical/horizontal responsive.
  - `PixelProse`: contenedor tipográfico editorial Silkscreen + Quicksand para artículos y blogs.
- **Sidebar colapsable por defecto**: las categorías de componentes en la documentación arrancan colapsadas con contador y se expanden al hacer clic o automáticamente al filtrar.

## [1.2.0] — Nueva categoría Cursor Effects (5) + Animations (2) + Backgrounds (2)

### Agregado
- **Nueva categoría `Cursor Effects` (`cursor-effects`)** con 5 componentes que siguen al cursor totalmente configurables (`scope="container" | "global"`, `enableOnTouch`, `prefers-reduced-motion`, colores resueltos desde tokens `--ms-*`):
  - `PixelCursorTrail`: estela de píxeles con formas `square | plus | diamond | heart`, paleta, gravedad y dispersión.
  - `PixelCursorFollower`: seguidor pixel art (`ring | crosshair | sprite | dot`) con inercia, reacción en hover y `hideNativeCursor` opcional.
  - `PixelCursorSpotlight`: foco de luz escalonado con tramado Bayer 4×4 (`dither | grid | radial`).
  - `PixelCursorRipple`: ondas circulares escalonadas al mover o hacer clic (`click | move | both`).
  - `PixelCursorMagnet`: contenedor magnético con pasos cuantizados pixel art.
- **2 nuevas `Animations`**: `PixelScrambleText` y `PixelFloat`.
- **2 nuevos `Backgrounds`**: `PixelGridPattern` (SVG interactivo) y `PixelWaves` (capas parallax en Canvas 2D).
- **Toggle interactivo en la Home** para activar/desactivar `PixelCursorTrail` global en vivo.

## [1.1.1] — Auditoría y endurecimiento responsive con contención por defecto

### Agregado
- **Contención responsive por defecto** en `tokens.css` (`@layer masitas`): `box-sizing: border-box`, `min-width: 0`, `max-width: 100%`, `overflow-wrap: break-word` y escalado fluido de gráficos SVG/avatares.
- **Opt-out explícito** cuando el desarrollador necesita ignorar la regla: clase `.ms-no-fit`, atributo `data-ms-fit="off"` (en un elemento o contenedor ancestro) y prop `responsive={false}` en `Grid` y `BentoGrid`.
- **Verificación Playwright multi-viewport** (`360px` móvil compacto y `768px` tablet) asegurando `0px` de overflow horizontal en 9 rutas clave.

### Corregido
- `Grid` y `BentoGrid` colapsan columnas según el ancho real de su contenedor en lugar de depender solo de `@media (max-width: 768px)`.
- Corregidos desbordes en `HeatmapGrid`, `DatePicker`, `DonutChart`, `PieChart`, `GaugeChart`, `RadarChart`, `PixelQuestLog`, `PixelInventory`, `PixelCraftingGrid`, `HealthBar`, `Navbar`, `Modal`/`Drawer` footers, `DropdownMenu`, `ContextMenu`, `Sidebar`, `Switch`, `Divider`, `PixelCard` y contenedores de documentación.

## [1.1.0] — Evolución integral: Responsive Preview, Comparador 2D, Personalizador, Quicksand y 8 Blocks

### Agregado
- **Tipografía Quicksand autoalojada** (`quicksand-latin.woff2` + `quicksand-latin-ext.woff2`, SIL OFL 1.1) integrada como tipografía secundaria de texto (`--ms-font-body`) junto a Silkscreen (`--ms-font-display`).
- **Responsive Preview en LiveEditor**: vista previa en iframe con presets `Fluido`, `Móvil (375px)`, `Tablet (768px)`, `Escritorio (1280px)`, ancho personalizado (`280–1440px`) y modo apilado.
- **Editor de código liviano (`CodeEditor`)** con resaltado de sintaxis TSX/CSS, números de línea, soporte de `Tab`/`Shift+Tab` y validación de sintaxis CSS en vivo (`validateLiveCss`).
- **Comparador visual 2D** en `ComponentPlayground` (cruce configurable de variantes × tamaños × estados × modo claro/oscuro × `--ms-px`) y comparador de entorno Claro/Oscuro para el 100% del catálogo (82/82 componentes).
- **Personalizador Visual Centralizado** en `/temas`: color pickers claro/oscuro, verificador de contraste WCAG 2.2 AA/AAA, tipografía, espaciado, grosor de borde, sombras, aplicación global persistida en `localStorage` y exportación a CSS/TS/CLI.
- **`createTheme()` ampliado** (100% retrocompatible): soporta `borderWidth`, `spacing` (multiplicador o mapa), `shadows` y `focus`.
- **4 nuevos Blocks CLI enfocados en SaaS y E-commerce** (`ecommerce-product`, `ecommerce-checkout`, `saas-settings`, `saas-crm-table`), sumando **8 blocks** totales, todos con vista interactiva en la nueva galería `/ejemplos`.
- **Documentación profesional ampliada**: nuevas guías `/guia`, `/tokens`, `/responsive`, `/accesibilidad`, `/hooks`, `/arquitectura`, índice rápido (TOC) y separación de Eventos/Callbacks en fichas, `CONTRIBUTING.md`, `CHANGELOG.md` y metadatos SEO unificados.
- **Cabeceras de seguridad** en `apps/docs/public/_headers` (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).

### Corregido
- `ToastProvider`: corregido desalojo cuando `maxVisible={1}` y limpieza de timers de toasts desalojados.
- `Textarea`: ahora envuelve siempre en `.ms-textarea-wrap` para respetar `<MasitasProvider cornersScope="all">`.
- `SidebarItem`: conserva `...rest` (incluyendo `onClick`, `target`, `rel`) cuando usa `href` y elimina `aria-label` duplicado.
- `NavbarLinkProps`: tipado corregido con `AnchorHTMLAttributes<HTMLAnchorElement>`.
- `Input` y `Select`: `style` ahora se aplica al contenedor externo igual que `className`.
- `Tabs`: `defaultValue` ahora es opcional cuando se usa en modo controlado (`value`).
- `Modal`: título renderizado como `<h2>` para respetar la jerarquía de encabezados del documento.
- `tokens.css` (`forced-colors: active`): corregidos nombres de tokens (`--ms-color-surface-raised` y tokens de estado `success`/`warning`/`info`/`text-inverse`).
- `LiveEditor` y `sandbox`: sincronización reactiva de `--ms-px`, `<MasitasProvider>` dentro del sandbox, auto-resize que vuelve a encoger al cerrar popovers, debounce de compilación, `transform-live-css` seguro con strings y selectores `.live-scope-*`, y transferencia de código desde Playground sin destruir el iframe ni borrar CSS en vivo.
- `ComponentPlayground`: `serializeFullDemo()` ahora incluye `options`, `children` e imports completos para los 18+ componentes compuestos.
- Documentación y publicación: corregido solapamiento `"Borde: Pixelpx"` en tablet (`561–960px`), `aria-controls` del drawer móvil, contradicción de `clip-path` en `/filosofia`, logo roto en `packages/masitasui/README.md` para npmjs.com y textos obsoletos `v0.6–v0.8`.

## [1.0.0] — Lanzamiento estable público

- Versión estable con garantía SemVer 1.x, 82 componentes en 8 categorías, 4 blocks CLI, 91 rutas SEO prerenderizadas y verificación completa en React 18/19 y Next.js App Router.

## [0.1.0 – 0.9.0]

- Historial completo de hitos disponible en `/changelog` dentro de la web de documentación (`https://ui.masitasia.com.ar/changelog`).
