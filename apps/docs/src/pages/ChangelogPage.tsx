import { Link } from 'react-router-dom';
import { Badge, Card, CardBody, CardHeader, Divider, Flex, Stack } from 'masitasui';
import { CATALOG_VERSION } from '../generated/catalog';

interface ReleaseEntry {
  version: string;
  date: string;
  tag: 'Actual' | 'Estable' | 'Inicial';
  tone: 'primary' | 'secondary' | 'neutral';
  summary: string;
  highlights: string[];
  newComponents?: Array<{ name: string; label: string }>;
}

const RELEASES: ReleaseEntry[] = [
  {
    version: '1.4.1',
    date: '2027-01',
    tag: 'Actual',
    tone: 'primary',
    summary:
      'Nueva sección Agentes y Skill IA (/agentes) con SKILL.md y llms.txt públicos generados automáticamente, más nueva sección Fuentes, Paletas e Íconos recomendados (/recursos).',
    highlights: [
      'Skill pública para agentes de IA (/SKILL.md y /llms.txt) generada automáticamente desde el catálogo real en cada build, con cabeceras CORS abiertas para lectura directa por agentes.',
      'Nueva página /agentes con prompts listos para copiar, descarga de SKILL.md e instrucciones paso a paso para Antigravity, Claude Code, Cursor, Codex y GitHub Copilot.',
      'Nueva página /recursos con 6 combinaciones tipográficas gratuitas (OFL) listas para --ms-font-display / --ms-font-sans, 6 paletas de color con swatches copiables y vista previa en vivo.',
      'Galería interactiva de los 32 <PixelIcon /> nativos integrados (con búsqueda y copia directa de JSX) + guía de 5 librerías externas de íconos recomendadas (Pixelarticons, Lucide, Tabler, Phosphor y HackerNoon).',
    ],
  },
  {
    version: '1.4.0',
    date: '2027-01',
    tag: 'Estable',
    tone: 'secondary',
    summary:
      'Nueva categoría E-Commerce (6 componentes esenciales para tiendas online — 103 componentes totales en 11 categorías), 9.º block CLI ecommerce-storefront y ejemplos prácticos interactivos con fotografías de producto reales.',
    highlights: [
      'PriceTag: formato monetario Intl.NumberFormat, precio tachado compareAtPrice, cálculo automático del porcentaje de descuento y soporte de cuotas o sufijo por período.',
      'RatingStars: calificación de 5 estrellas pixel art en modo solo lectura (con medias estrellas) o selector interactivo por puntero y teclado accesible (role="slider").',
      'QuantityStepper: selector numérico compacto de unidades con límites min/max, paso configurable, soporte de teclado y estado deshabilitado.',
      'ProductCard: tarjeta de producto completa con fotografía 1:1, badges de oferta/estado, vista rápida, rating, PriceTag, botón de compra y soporte de stock agotado.',
      'CartItem y CartSummary: fila de carrito con miniatura, variante, stepper y eliminación + resumen financiero con subtotal, descuentos, envío gratis, cupón promocional y barra de progreso hacia envío gratuito.',
      'Nuevo block CLI ecommerce-storefront y galería /ejemplos actualizada con 4 fotografías de estudio reales y carrito interactivo con Drawer y cupón MASITA10.',
    ],
    newComponents: [
      { name: 'price-tag', label: 'PriceTag' },
      { name: 'rating-stars', label: 'RatingStars' },
      { name: 'quantity-stepper', label: 'QuantityStepper' },
      { name: 'product-card', label: 'ProductCard' },
      { name: 'cart-item', label: 'CartItem' },
      { name: 'cart-summary', label: 'CartSummary' },
    ],
  },
  {
    version: '1.3.0',
    date: '2027-01',
    tag: 'Estable',
    tone: 'secondary',
    summary:
      'Nueva categoría Media & Content (6 componentes para imágenes, video y contenido editorial — 97 componentes totales en 10 categorías) y categorías del sidebar colapsadas por defecto para ahorrar espacio.',
    highlights: [
      'PixelImage: contenedor responsive con aspect-ratio fijo (cero CLS), soporte LCP priority (fetchPriority="high" + loading="eager"), modo pixelated, fallback automático, caption y lightbox nativo <dialog>.',
      'PixelImageCompare: comparador interactivo Antes / Después deslizable por puntero y teclado accesible (role="slider").',
      'PixelGallery: galería responsive con lightbox nativo navegable con ArrowLeft, ArrowRight y Escape.',
      'PixelVideoPlayer: reproductor HTML5 <video> con controles pixel art (play/pausa, progreso, silencio, velocidad 0.5x–2x, pantalla completa) o controles nativos.',
      'PixelMediaCard y PixelProse: tarjeta multimedia vertical/horizontal y contenedor tipográfico editorial Silkscreen + Quicksand.',
      'Sidebar de documentación optimizado: todas las categorías de componentes arrancan colapsadas por defecto con contador y se despliegan al hacer clic o al filtrar.',
    ],
    newComponents: [
      { name: 'pixel-image', label: 'PixelImage' },
      { name: 'pixel-image-compare', label: 'PixelImageCompare' },
      { name: 'pixel-gallery', label: 'PixelGallery' },
      { name: 'pixel-video-player', label: 'PixelVideoPlayer' },
      { name: 'pixel-media-card', label: 'PixelMediaCard' },
      { name: 'pixel-prose', label: 'PixelProse' },
    ],
  },
  {
    version: '1.2.0',
    date: '2027-01',
    tag: 'Estable',
    tone: 'secondary',
    summary:
      'Nueva categoría Cursor Effects (5 componentes que siguen al cursor totalmente configurables) + 2 nuevas Animations + 2 nuevos Backgrounds (91 componentes totales en 9 categorías) y toggle interactivo de estela de píxeles en la Home.',
    highlights: [
      'Nueva categoría pública Cursor Effects con 5 componentes: PixelCursorTrail (estela de píxeles/corazones/diamantes/cruces), PixelCursorFollower (anillo/crosshair/sprite con inercia y escala en hover), PixelCursorSpotlight (foco Bayer 4×4 dithered), PixelCursorRipple (ondas escalonadas) y PixelCursorMagnet (atracción magnética cuantizada).',
      'Todos los efectos de cursor admiten scope="container" | "global", desactivación automática en dispositivos táctiles (enableOnTouch opt-in), cursor nativo preservado por defecto (hideNativeCursor opt-in) y respeto a prefers-reduced-motion.',
      'Nuevos componentes en Animations: PixelScrambleText (decodificación paso a paso) y PixelFloat (flotación escalonada estilo sprite).',
      'Nuevos componentes en Backgrounds: PixelGridPattern (trama SVG dots/grid/cross/isometric con resplandor interactivo) y PixelWaves (capas de ondas parallax 8-bit en Canvas 2D).',
      'Toggle opcional en la Home para probar PixelCursorTrail en modo global al instante.',
    ],
    newComponents: [
      { name: 'pixel-cursor-trail', label: 'PixelCursorTrail' },
      { name: 'pixel-cursor-follower', label: 'PixelCursorFollower' },
      { name: 'pixel-cursor-spotlight', label: 'PixelCursorSpotlight' },
      { name: 'pixel-cursor-ripple', label: 'PixelCursorRipple' },
      { name: 'pixel-cursor-magnet', label: 'PixelCursorMagnet' },
      { name: 'pixel-scramble-text', label: 'PixelScrambleText' },
      { name: 'pixel-float', label: 'PixelFloat' },
      { name: 'pixel-grid-pattern', label: 'PixelGridPattern' },
      { name: 'pixel-waves', label: 'PixelWaves' },
    ],
  },
  {
    version: '1.1.1',
    date: '2027-01',
    tag: 'Estable',
    tone: 'secondary',
    summary:
      'Auditoría y endurecimiento responsive integral: contención por defecto para evitar que cualquier contenido se escape de su contenedor al achicar pantalla, con opt-out explícito (.ms-no-fit, data-ms-fit="off" y responsive={false}).',
    highlights: [
      'Contención responsive global por defecto en tokens.css (@layer masitas): box-sizing, min-width: 0, max-width: 100%, overflow-wrap y escalado SVG automático, desactivable en cualquier componente o subárbol con .ms-no-fit o data-ms-fit="off".',
      'Grid y BentoGrid ahora ajustan sus columnas al ancho real del contenedor (no solo al viewport) mediante fórmula intrínseca de CSS Grid, con opt-out responsive={false}.',
      'Corrección de desbordes en 19 puntos: HeatmapGrid, DatePicker popover, DonutChart, PieChart, GaugeChart, RadarChart, PixelQuestLog, PixelInventory, PixelCraftingGrid, HealthBar, Navbar, Modal/Drawer footers, DropdownMenu, ContextMenu, Sidebar, Switch, Divider, PixelCard y contenedores de documentación.',
      'Nueva verificación automatizada en Playwright que comprueba 0px de overflow horizontal en 9 rutas clave tanto en 360px (móvil compacto) como en 768px (tablet).',
    ],
  },
  {
    version: '1.1.0',
    date: '2027-01',
    tag: 'Estable',
    tone: 'secondary',
    summary:
      'Evolución integral de MasitasUI: tipografía Quicksand autoalojada, Responsive Preview, Comparador visual 2D, Personalizador Visual Centralizado con contraste WCAG, 4 nuevos blocks SaaS/E-commerce (8 blocks totales) y documentación profesional ampliada.',
    highlights: [
      'Tipografía Quicksand autoalojada (.woff2 latin + latin-ext, SIL OFL 1.1) integrada como fuente secundaria de texto (--ms-font-body) junto a Silkscreen (--ms-font-display).',
      'LiveEditor renovado con Responsive Preview (Móvil 375px / Tablet 768px / Escritorio 1280px / personalizado), editor con resaltado de sintaxis + números de línea + Tab, validación de sintaxis CSS en vivo, debounce y sincronización reactiva de --ms-px.',
      'Comparador visual 2D (variante × tamaño × estado × modo claro/oscuro × --ms-px) y cobertura de Playground/Comparador en los 82/82 componentes.',
      'Personalizador Visual Centralizado en /temas con color pickers claro/oscuro, verificador de contraste WCAG 2.2, espaciado, grosor de borde, sombras, aplicación global en localStorage y createTheme() ampliado.',
      '4 nuevos blocks CLI enfocados en SaaS y E-commerce (ecommerce-product, ecommerce-checkout, saas-settings, saas-crm-table) + galería interactiva /ejemplos.',
      'Documentación profesional completa: nuevas guías /guia, /tokens, /responsive, /accesibilidad, /hooks, /arquitectura, CONTRIBUTING.md, CHANGELOG.md y correcciones P0 en Toast, Textarea, Sidebar, Navbar, Input, Select, Tabs, Modal y forced-colors.',
    ],
  },
  {
    version: '1.0.0',
    date: '2027-01',
    tag: 'Estable',
    tone: 'secondary',
    summary:
      'Lanzamiento oficial estable de MasitasUI (@masitasia/ui v1.0.0): 82 componentes en 8 categorías, 4 blocks CLI, garantía de estabilidad SemVer 1.x, cero dependencias de runtime y documentación interactiva en producción.',
    highlights: [
      'API estable congelada (SemVer 1.x) sobre 82 componentes en 8 categorías (Core UI, Layouts, Pixel Art, Backgrounds, Animations, Transitions, Effects y Data Visualization) + 4 blocks CLI.',
      'Distribución dual verificada: CLI `npx @masitasia/ui` (init, add, block, theme, update, remove, doctor, list, diff) apuntando al registry público inmutable + paquete npm `@masitasia/ui` con exports individuales y tree-shaking.',
      'Sistema de diseño 100% CSS puro en `@layer masitas` (compatible con Tailwind CSS v4), modo claro/oscuro automático, soporte completo `@media (forced-colors: active)`, 6 geometrías pixel art (incluyendo cápsulas y círculos) y 5 estilos de borde.',
      'Accesibilidad WCAG 2.2 AA verificada con vitest-axe, navegación por teclado WAI-ARIA, SSR/Next.js App Router (`"use client"` en todos los componentes interactivos), 117 tests Vitest y E2E en Chromium (escritorio + móvil).',
    ],
  },
  {
    version: '0.9.0',
    date: '2027-01',
    tag: 'Estable',
    tone: 'secondary',
    summary:
      'Nueva categoría dedicada Transitions (82 componentes en 8 categorías): 4 componentes de transición Pixel Art en modo dual (revelar/ocultar o escena A → escena B) con física de bloques, tramado Bayer, barrido/iris y glitch.',
    highlights: [
      'PixelShatter: simulación de agrietamiento escalonado seguido de ruptura física en bloques cuadrangulares de 2×2, 4×4 y 8×8 (o mezcla progresiva desde el epicentro) con gravedad, dispersión radial y explosión en Canvas 2D.',
      'PixelDissolve: transición retro mediante matrices ordenadas de Bayer (4×4 y 8×8) en pasos discretos sin desenfoque.',
      'PixelWipe: barrido escalonado Pixel Art en 6 patrones (izquierda, derecha, arriba, abajo, diagonal escalonada e iris circular Bresenham).',
      'PixelGlitchTransition: cambio de escena con cortes de scanlines horizontales, jitter escalonado y desplazamiento cromático RGB pixelado.',
      'Todos los componentes soportan modo dual (front/back o children), callbacks onTransitionStart/onTransitionEnd, prefers-reduced-motion, props nativas corners/borderStyle y controles interactivos en vivo.',
    ],
    newComponents: [
      { name: 'pixel-shatter', label: 'PixelShatter' },
      { name: 'pixel-dissolve', label: 'PixelDissolve' },
      { name: 'pixel-wipe', label: 'PixelWipe' },
      { name: 'pixel-glitch-transition', label: 'PixelGlitchTransition' },
    ],
  },
  {
    version: '0.8.0',
    date: '2027-01',
    tag: 'Estable',
    tone: 'secondary',
    summary:
      'Gran Auditoría Integral pre-1.0 sobre los 78 componentes: directivas SSR/App Router al 100%, API Freeze en .meta.ts, soporte completo de Alto Contraste (forced-colors), limpieza de warnings act(), verificación real de npm pack, guía Tailwind CSS v4 y E2E móvil.',
    highlights: [
      'Auditoría estática y SSR de los 78 componentes: se agregó directiva "use client" faltante en DitherGradient, Progress y Table, se añadió prefers-reduced-motion en ClickParticles y se eliminaron warnings act() en las suites Vitest.',
      'Congelamiento de API (API Freeze): se sincronizaron las props corners y borderStyle en los 25 archivos .meta.ts restantes y se incorporó la suite v080-audit.test.tsx como guardia anti-regresión.',
      'Accesibilidad WCAG 2.2 AA + modo Alto Contraste completo (@media (forced-colors: active)) en tokens.css con system colors (Canvas, CanvasText, ButtonText, Highlight), fallback de bordes nativos sobre clip-path, contornos SVG visibles y color-mix(in oklab, ...) en bevel.',
      'Empaquetado npm y ecosistema: LICENSE incluido en la raíz del paquete, nuevo script `npm run verify:pack` (valida el tarball .tgz real y el binario CLI), guía de convivencia con Tailwind CSS v4 en /instalacion y nueva prueba Playwright E2E móvil (390×844).',
    ],
  },
  {
    version: '0.7.1',
    date: '2027-01',
    tag: 'Estable',
    tone: 'secondary',
    summary:
      'Corrección integral del editor CSS en vivo del sandbox en todos los componentes + ajustes visuales de círculos pixel art, paddings reactivos en --ms-px altos, sombra continua en <PixelFrame> y estilos bevel/double.',
    highlights: [
      'Editor CSS en vivo reparado para los 78 componentes: transformLiveCss propaga automáticamente las custom properties declaradas en .live-scope (--ms-btn-bg, --ms-badge-bg, --ms-px, --ms-color-*, etc.) sobre :root, los componentes .ms-* internos y portales sin que @layer masitas ni el estilo inline de --ms-px las pisen.',
      'Actualización instantánea de CSS en vivo mediante mensaje postMessage { type: "css" } sin re-montar React ni perder el estado interactivo del preview.',
      'Círculos pixel art sin franja subpixel de color interno (el borde ::after cubre 100% del bounding box y el clip-path del padre recorta ambos en una sola pasada) y padding/altura mínima reactivos a --ms-px para evitar que pixel-xl o pill muerdan el texto en 3px/4px.',
      'Sombra continua de 3 pasos en <PixelFrame> (sin separación diagonal) y estilos bevel 3D + doble anillo RPG concéntrico (--ms-corner-double-ring) visibles en todas las geometrías.',
    ],
  },
  {
    version: '0.7.0',
    date: '2027-01',
    tag: 'Estable',
    tone: 'secondary',
    summary:
      'Expansión integral del sistema de bordes redondeados Pixel Art (6 geometrías incluyendo cápsulas y círculos Bresenham 16×16, 5 estilos de borde, 27 componentes con props nativas y nuevo componente <PixelFrame>, llegando a 78 componentes).',
    highlights: [
      'Motor CSS matemático en tokens.css con polygon(evenodd, ...) para 6 formas pixel art: sharp, pixel (1 paso), pixel-lg (2 pasos), pixel-xl (curva Bresenham 3 pasos), pill (cápsula) y circle (círculo pixel art 16×16 con aspect-ratio: 1).',
      '5 estilos de contorno compatibles con todas las formas: solid, bevel (bisel 3D 16-bit), double (doble marco RPG), dashed (punteado pixelado) y none (silueta pura), con outline-offset interno para preservar el foco accesible.',
      'Nuevo componente utilitario <PixelFrame> con sombra dura exterior vía filter: drop-shadow (funciona incluso en círculos y píldoras) + nueva utilidad lib/corners.ts.',
      'Props nativas corners y borderStyle incorporadas en 27 componentes clave (Button, IconButton, Badge, Avatar, PixelAvatar, Card, PixelPanel, PixelCard, Alert, EmptyState, Modal, Drawer, BentoItem, Input, Textarea, Select, Combobox, DatePicker, FileUpload, Stepper, TreeView, PixelDialogue, PixelInventory, PixelQuestLog, PixelCraftingGrid, StatCard y ChartsContainer/PixelBarChart).',
      'MasitasProvider suma cornersScope="buttons | all" para aplicar el redondeado pixel art globalmente a botones o a toda la app; CLI `theme` y laboratorio `/bordes` renovados; Roadmap actualizado marcando v0.8.0 como la Gran Auditoría Integral rumbo a 1.0.0.',
    ],
    newComponents: [{ name: 'pixel-frame', label: 'PixelFrame' }],
  },
  {
    version: '0.6.0',
    date: '2027-01',
    tag: 'Estable',
    tone: 'secondary',
    summary:
      'Salto en experiencia de desarrollo (CLI `theme` y `block`), exportador interactivo en /temas, optimización de code-splitting en la documentación y pruebas E2E en navegador real con Playwright.',
    highlights: [
      'Nuevo comando CLI `npx @masitasia/ui theme`: genera `tokens.override.css` junto a `tokens.css` (sin pisar actualizaciones futuras) con soporte interactivo y flags `--preset`, `--px`, `--corners` y `--list`.',
      'Nuevos comandos CLI `block list` y `block add <nombre>` (y alias `add --block`): 4 templates completos listos para producción (`dashboard-saas`, `login-retro`, `pricing-table`, `rpg-profile`) que instalan automáticamente todos sus componentes dependientes.',
      'Exportador de temas renovado en `/temas` con preview simultánea en modo claro y oscuro, descarga directa de `tokens.override.css`, snippet `createTheme()` y comando CLI equivalente.',
      'Optimización de bundle en `apps/docs` separando `react-vendor`, `router-vendor`, `sucrase-compiler` (lazy) y chunks modulares de MasitasUI (`core`, `dataviz`, `pixel-art`, `creative`).',
      'Suite Playwright E2E (`e2e/docs.spec.ts`, script `npm run test:browser`) integrada como job `browser-e2e` en GitHub Actions, snapshot histórico `0.5.0` archivado y Roadmap actualizado con foco `v0.7.0` en ampliación de bordes redondeados Pixel Art.',
    ],
  },
  {
    version: '0.5.0',
    date: '2027-01',
    tag: 'Estable',
    tone: 'secondary',
    summary:
      'Expansión del catálogo a 77 componentes (Bloque A del Roadmap) con foco en jerarquías, flujos multipaso, mecánicas RPG interactivas y visualización radar multi-serie.',
    highlights: [
      'Nuevos Core UI: TreeView (patrón WAI-ARIA tree, selección simple/múltiple, carga lazy y teclado completo) y Stepper (orientación horizontal/vertical, estados completed/error/locked y modo linear estricto).',
      'Nuevos Pixel Art: PixelQuestLog (misiones y checklists de onboarding con filtros, objetivos marcables y recompensas) y PixelCraftingGrid (mesa 2×2/3×3 autónoma con recetas shaped/shapeless, drag & drop y ejemplo conectado a PixelInventory).',
      'Nuevo Data Visualization: RadarChart (grilla poligonal pixelada SVG multi-serie con nodos cuadrados enfocables por teclado, leyenda interactiva y validación estricta Number.isFinite).',
      'Snapshot histórico de 0.4.0 archivado, Roadmap (/roadmap) actualizado con el foco combinado de v0.6.0 y guía AGENTS.md sincronizada con el estado actual del monorepo.',
    ],
    newComponents: [
      { name: 'tree-view', label: 'TreeView' },
      { name: 'stepper', label: 'Stepper' },
      { name: 'pixel-quest-log', label: 'PixelQuestLog' },
      { name: 'pixel-crafting-grid', label: 'PixelCraftingGrid' },
      { name: 'radar-chart', label: 'RadarChart' },
    ],
  },
  {
    version: '0.4.0',
    date: '2026-12',
    tag: 'Estable',
    tone: 'secondary',
    summary:
      'Madurez funcional, validaciones estrictas, expansión de Data Visualization (72 componentes), sincronización centralizada de documentación y prerenderizado SEO estático por ruta.',
    highlights: [
      'Nuevos componentes de Data Visualization: AreaChart (multi-serie, áreas apiladas y manejo de datos faltantes), PieChart (motor polar compartido con porcentajes) y FunnelChart (embudo vertical/horizontal con tasas de conversión).',
      'Correcciones críticas de validación: DatePicker (fechas reales de calendario, años bisiestos, locales Intl, selección de rangos y fechas deshabilitadas), DonutChart y GaugeChart (validación Number.isFinite, rangos negativos, alertas role="alert" y callbacks onInvalid sin enmascarar errores).',
      'Mejoras profundas en PixelInventory (drag & drop, movimiento por teclado, apilamiento maxStack, slots de equipamiento y bloqueos), PixelDialogue (árboles multi-personaje, pausa y auto-avance), Combobox (selección múltiple con chips, creación de opciones y búsqueda asíncrona), FileUpload (vistas previas, progreso externo y cancelación) y CommandPalette (historial reciente, grupos ordenables y registro dinámico con CommandPaletteProvider / useRegisterCommands).',
      'Sincronización automática de conteos, categorías y tablas en README.md, paquete npm y web de docs, documentación completa de comandos CLI (update, remove, doctor) y recomendaciones WCAG 2.2 AA en los 72 componentes.',
      'Prerenderizado post-build de HTML estático por ruta con metadatos reales (title, description, canonical, Open Graph y Twitter Cards) para indexación inmediata y vistas previas sociales.',
    ],
    newComponents: [
      { name: 'area-chart', label: 'AreaChart' },
      { name: 'pie-chart', label: 'PieChart' },
      { name: 'funnel-chart', label: 'FunnelChart' },
    ],
  },
  {
    version: '0.3.0',
    date: '2026-12',
    tag: 'Estable',
    tone: 'secondary',
    summary:
      'Segunda tanda de expansión del catálogo (69 componentes totales) con foco en Pixel Art RPG, Data Visualization y menú contextual nativo.',
    highlights: [
      'Nuevos componentes: PixelInventory, PixelDialogue, DonutChart, GaugeChart y ContextMenu.',
      'Sistema de bordes redondeados pixel art en CSS puro (sharp, pixel y pixel-lg): prop corners en Button y PixelBarChart, soporte global en MasitasProvider (data-corners), clases utilitarias .ms-corners-pixel / .ms-corners-pixel-lg y laboratorio interactivo en /bordes.',
      'Snapshot histórico de 0.2.0 archivado para preservar compatibilidad y calcular la última versión modificada de cada componente en el sidebar.',
      'Secciones dedicadas de Changelog (/changelog), Licencia MIT (/licencia) y enlaces al portafolio y repositorio desde el pie de página.',
      'Correcciones de roles ARIA en PixelInventory y DatePicker verificadas con vitest-axe, y contexto estable en ThemeProvider.',
    ],
    newComponents: [
      { name: 'pixel-inventory', label: 'PixelInventory' },
      { name: 'pixel-dialogue', label: 'PixelDialogue' },
      { name: 'donut-chart', label: 'DonutChart' },
      { name: 'gauge-chart', label: 'GaugeChart' },
      { name: 'context-menu', label: 'ContextMenu' },
    ],
  },
  {
    version: '0.2.0',
    date: '2026-12',
    tag: 'Estable',
    tone: 'secondary',
    summary:
      'Salto de seguridad, arquitectura de documentación, CLI avanzado y primera tanda de 6 nuevos componentes Core UI (64 componentes).',
    highlights: [
      'LiveEditor aislado mediante <iframe sandbox="allow-scripts"> con comunicación autenticada vía postMessage, estados de ejecución y expansión automática para desplegables.',
      'CLI reforzado con validación estricta de manifiestos, protección contra path traversal, timeouts/límites de descarga y nuevos comandos: update, remove y doctor.',
      'Migración de HashRouter a BrowserRouter con redirección automática de enlaces heredados, SEO dinámico por ruta, sitemap.xml, robots.txt y búsqueda global Ctrl+K.',
      'Dogfooding completo en la web de docs con los nuevos Drawer, CommandPalette y EmptyState, más vista comparativa de variantes y estados.',
      'Matriz de CI ampliada a Node 20/22, React 18/19, apps de integración Vite y Next.js SSR, y pruebas de hidratación y teclado.',
    ],
    newComponents: [
      { name: 'date-picker', label: 'DatePicker' },
      { name: 'combobox', label: 'Combobox' },
      { name: 'command-palette', label: 'CommandPalette' },
      { name: 'file-upload', label: 'FileUpload' },
      { name: 'empty-state', label: 'EmptyState' },
      { name: 'drawer', label: 'Drawer' },
    ],
  },
  {
    version: '0.1.0',
    date: '2026-12',
    tag: 'Inicial',
    tone: 'neutral',
    summary:
      'Lanzamiento fundacional de MasitasUI (@masitasia/ui) con 58 componentes, sistema de tokens en @layer masitas, CLI + Registry y documentación interactiva.',
    highlights: [
      '58 componentes iniciales distribuidos en 7 categorías: Core UI, Layouts, Pixel Art, Fondos, Animaciones, Efectos y Data Visualization.',
      'Distribución dual desde una única fuente de verdad: instalación selectiva vía CLI + Registry y paquete npm con tree-shaking.',
      'Modo claro/oscuro basado en color-scheme + light-dark(), fuente Silkscreen autoalojada (SIL OFL 1.1) y cero dependencias visuales externas.',
      'Despliegue en Cloudflare Workers con dominio propio ui.masitasia.com.ar.',
    ],
  },
];

export function ChangelogPage() {
  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Flex gap={2} align="center" wrap="wrap">
          <Badge tone="primary">HISTORIAL DE VERSIONES</Badge>
          <Badge tone="secondary">v{CATALOG_VERSION}</Badge>
        </Flex>
        <h1 className="docs-h1">Changelog</h1>
        <p className="docs-lead">
          Registro cronológico de lanzamientos, nuevos componentes, mejoras de seguridad y cambios
          del CLI y la documentación de MasitasUI.
        </p>
      </Stack>

      <Stack gap={4}>
        {RELEASES.map((rel) => (
          <Card key={rel.version}>
            <CardHeader
              title={`v${rel.version}`}
              subtitle={rel.date}
              action={<Badge tone={rel.tone}>{rel.tag}</Badge>}
            />
            <CardBody>
              <Stack gap={3}>
                <p style={{ margin: 0 }}>{rel.summary}</p>
                <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 6, fontSize: 14 }}>
                  {rel.highlights.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                {rel.newComponents && rel.newComponents.length > 0 && (
                  <>
                    <Divider />
                    <Flex gap={2} wrap="wrap" align="center">
                      <span
                        style={{
                          fontFamily: 'var(--ms-font-display)',
                          fontSize: 11,
                          color: 'var(--ms-color-text-muted)',
                        }}
                      >
                        NUEVOS COMPONENTES:
                      </span>
                      {rel.newComponents.map((comp) => (
                        <Link
                          key={comp.name}
                          to={`/componentes/${comp.name}`}
                          style={{ textDecoration: 'none' }}
                        >
                          <Badge tone="info">{comp.label} →</Badge>
                        </Link>
                      ))}
                    </Flex>
                  </>
                )}
              </Stack>
            </CardBody>
          </Card>
        ))}
      </Stack>

      <Divider variant="pixel" label="GUÍA DE MIGRACIÓN" />

      <Card>
        <CardHeader
          title="Actualizar desde v0.x o v1.0.0 a v1.1.0"
          subtitle="100% retrocompatible bajo SemVer 1.x"
        />
        <CardBody>
          <Stack gap={2}>
            <p style={{ margin: 0, fontSize: 14 }}>
              <strong>Con npm:</strong> actualizá el paquete con{' '}
              <code>npm install @masitasia/ui@^1.1.0</code>. Todas las props y exports existentes
              siguen funcionando sin cambios de ruptura.
            </p>
            <p style={{ margin: 0, fontSize: 14 }}>
              <strong>Con CLI + Registry:</strong> ejecutá <code>npx @masitasia/ui diff</code> para
              inspeccionar diferencias sin perder tus ediciones locales y luego{' '}
              <code>npx @masitasia/ui update</code>. Para instalar la tipografía Quicksand en
              proyectos existentes, corré <code>npx @masitasia/ui init</code> o descargá{' '}
              <code>tokens.css</code> actualizado.
            </p>
          </Stack>
        </CardBody>
      </Card>
    </Stack>
  );
}
