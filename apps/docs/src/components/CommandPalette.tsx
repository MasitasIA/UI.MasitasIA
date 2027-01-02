import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, CommandPalette as MasitasCommandPalette, type CommandPaletteItem } from 'masitasui';
import { CATEGORY_LABELS } from '@masitasui/meta';
import { CATALOG_ITEMS, CATALOG_VERSION } from '../generated/catalog';

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();

  const items = useMemo<CommandPaletteItem[]>(() => {
    const pages: CommandPaletteItem[] = [
      {
        id: 'page-home',
        group: 'Páginas y guías',
        title: 'Inicio',
        subtitle: 'Presentación y demostración principal de MasitasUI',
        badge: <Badge tone="neutral">Página</Badge>,
        keywords: ['home', 'inicio', 'principal', 'masitasui'],
        onSelect: () => navigate('/'),
      },
      {
        id: 'page-filosofia',
        group: 'Páginas y guías',
        title: 'Filosofía visual',
        subtitle: 'Principios pixel art, Silkscreen + Quicksand, @layer masitas y accesibilidad',
        badge: <Badge tone="neutral">Guía</Badge>,
        keywords: ['filosofia', 'diseño', 'pixel art', 'quicksand', 'silkscreen'],
        onSelect: () => navigate('/filosofia'),
      },
      {
        id: 'page-instalacion',
        group: 'Páginas y guías',
        title: 'Instalación, CLI y compatibilidad',
        subtitle: 'Comandos CLI, paquete npm, React 18/19, Next.js y Tailwind v4',
        badge: <Badge tone="neutral">Guía</Badge>,
        keywords: ['instalacion', 'cli', 'npm', 'nextjs', 'react', 'tailwind'],
        onSelect: () => navigate('/instalacion'),
      },
      {
        id: 'page-guia',
        group: 'Páginas y guías',
        title: 'Guía de uso y patrones',
        subtitle: 'Controlado vs no controlado, formularios, SSR y blocks',
        badge: <Badge tone="neutral">Guía</Badge>,
        keywords: ['guia', 'patrones', 'formularios', 'ssr', 'uso'],
        onSelect: () => navigate('/guia'),
      },
      {
        id: 'page-agentes',
        group: 'Páginas y guías',
        title: 'Agentes y Skill IA',
        subtitle: 'SKILL.md descargable, llms.txt y prompts para Antigravity, Claude Code y Cursor',
        badge: <Badge tone="accent">SKILL</Badge>,
        keywords: ['agentes', 'ia', 'ai', 'skill', 'llms', 'claude', 'cursor', 'codex', 'antigravity', 'copilot'],
        onSelect: () => navigate('/agentes'),
      },
      {
        id: 'page-temas',
        group: 'Páginas y guías',
        title: 'Personalizador Visual y Temas',
        subtitle: 'Colores semánticos, contraste WCAG, tipografía, espaciados y exportación',
        badge: <Badge tone="accent">Personalizar</Badge>,
        keywords: ['temas', 'colores', 'dark mode', 'wcag', 'customizer'],
        onSelect: () => navigate('/temas'),
      },
      {
        id: 'page-tokens',
        group: 'Páginas y guías',
        title: 'Design Tokens y Personalización CSS',
        subtitle: 'Referencia completa de --ms-*, clases .ms-* y @layer masitas',
        badge: <Badge tone="neutral">Referencia</Badge>,
        keywords: ['tokens', 'css', 'variables', 'ms-', 'layer'],
        onSelect: () => navigate('/tokens'),
      },
      {
        id: 'page-bordes',
        group: 'Páginas y guías',
        title: 'Bordes redondeados y círculos Pixel Art',
        subtitle: 'Probador interactivo de 6 formas (hasta circle/pill) y 5 estilos de borde',
        badge: <Badge tone="primary">Lab</Badge>,
        keywords: ['bordes', 'borders', 'corners', 'redondeados', 'rounded', 'pixel', 'circle', 'pill', 'bevel'],
        onSelect: () => navigate('/bordes'),
      },
      {
        id: 'page-recursos',
        group: 'Páginas y guías',
        title: 'Fuentes, Paletas e Íconos recomendados',
        subtitle: 'Pairings tipográficos, paletas --ms-color-*, PixelIcon nativos y packs recomendados',
        badge: <Badge tone="secondary">Recursos</Badge>,
        keywords: ['fuentes', 'fonts', 'tipografia', 'paletas', 'colores', 'iconos', 'icons', 'pixelarticons', 'lucide'],
        onSelect: () => navigate('/recursos'),
      },
      {
        id: 'page-responsive',
        group: 'Páginas y guías',
        title: 'Diseño Responsive',
        subtitle: 'Breakpoints, layouts fluidos y Responsive Preview',
        badge: <Badge tone="neutral">Guía</Badge>,
        keywords: ['responsive', 'mobile', 'tablet', 'viewport', 'grid'],
        onSelect: () => navigate('/responsive'),
      },
      {
        id: 'page-accesibilidad',
        group: 'Páginas y guías',
        title: 'Accesibilidad WCAG 2.2 AA',
        subtitle: 'Teclado, forced-colors, prefers-reduced-motion y vitest-axe',
        badge: <Badge tone="success">WCAG</Badge>,
        keywords: ['accesibilidad', 'a11y', 'wcag', 'teclado', 'forced-colors'],
        onSelect: () => navigate('/accesibilidad'),
      },
      {
        id: 'page-catalogo',
        group: 'Páginas y guías',
        title: 'Catálogo completo',
        subtitle: `Explorar los ${CATALOG_ITEMS.length} componentes por categoría`,
        badge: <Badge tone="primary">{CATALOG_ITEMS.length}</Badge>,
        keywords: ['catalogo', 'componentes', 'buscar'],
        onSelect: () => navigate('/componentes'),
      },
      {
        id: 'page-ejemplos',
        group: 'Páginas y guías',
        title: 'Ejemplos prácticos y 9 Blocks CLI',
        subtitle: 'Tienda E-Commerce con fotos reales, Checkout, SaaS, CRM, Configuración y RPG',
        badge: <Badge tone="accent">9 Blocks</Badge>,
        keywords: ['ejemplos', 'blocks', 'saas', 'ecommerce', 'storefront', 'checkout', 'crm', 'dashboard'],
        onSelect: () => navigate('/ejemplos'),
      },
      {
        id: 'page-hooks',
        group: 'Páginas y guías',
        title: 'Hooks y Utilidades',
        subtitle: 'useTheme, useToast, useControllableState, createTheme, Portal y más',
        badge: <Badge tone="neutral">API</Badge>,
        keywords: ['hooks', 'utilidades', 'useTheme', 'createTheme', 'portal'],
        onSelect: () => navigate('/hooks'),
      },
      {
        id: 'page-arquitectura',
        group: 'Páginas y guías',
        title: 'Arquitectura y Guía de Contribución',
        subtitle: 'Estructura del monorepo, convenciones y flujo de Pull Requests',
        badge: <Badge tone="neutral">Proyecto</Badge>,
        keywords: ['arquitectura', 'contribuir', 'contributing', 'monorepo'],
        onSelect: () => navigate('/arquitectura'),
      },
      {
        id: 'page-changelog',
        group: 'Páginas y guías',
        title: 'Changelog y Guía de Migración',
        subtitle: `Novedades desde v0.1.0 hasta v${CATALOG_VERSION}`,
        badge: <Badge tone="secondary">v{CATALOG_VERSION}</Badge>,
        keywords: ['changelog', 'versiones', 'release', 'novedades', 'migracion'],
        onSelect: () => navigate('/changelog'),
      },
      {
        id: 'page-roadmap',
        group: 'Páginas y guías',
        title: 'Roadmap y evolución',
        subtitle: `Serie estable 1.x y novedades entregadas en v${CATALOG_VERSION}`,
        badge: <Badge tone="info">v{CATALOG_VERSION}</Badge>,
        keywords: ['roadmap', 'pendientes', 'futuro', '1.1.0', '1.0.0'],
        onSelect: () => navigate('/roadmap'),
      },
      {
        id: 'page-licencia',
        group: 'Páginas y guías',
        title: 'Licencia MIT',
        subtitle: 'Condiciones de uso open source y licencias Silkscreen y Quicksand OFL',
        badge: <Badge tone="neutral">MIT</Badge>,
        keywords: ['licencia', 'license', 'mit', 'open source', 'ofl'],
        onSelect: () => navigate('/licencia'),
      },
    ];

    const comps: CommandPaletteItem[] = CATALOG_ITEMS.map((item) => ({
      id: `comp-${item.name}`,
      group: CATEGORY_LABELS[item.category],
      title: item.title,
      subtitle: item.description,
      badge: <Badge tone="neutral">{item.name}</Badge>,
      keywords: [item.name, ...item.keywords],
      onSelect: () => navigate(`/componentes/${item.name}`),
    }));

    return [...pages, ...comps];
  }, [navigate]);

  return (
    <MasitasCommandPalette
      open={open}
      onClose={onClose}
      items={items}
      enableRecent
      recentStorageKey="masitas-docs-recent-cmd"
      title="Búsqueda rápida (Ctrl+K)"
      placeholder="Escribí un componente o guía (ej. drawer, ecommerce, tokens, modal)…"
      emptyMessage="Sin coincidencias para tu búsqueda."
    />
  );
}
