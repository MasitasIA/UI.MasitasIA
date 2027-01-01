import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, CommandPalette as MasitasCommandPalette, type CommandPaletteItem } from 'masitasui';
import { CATEGORY_LABELS } from '@masitasui/meta';
import { CATALOG_ITEMS } from '../generated/catalog';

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
        subtitle: 'Principios pixel art, @layer masitas y accesibilidad',
        badge: <Badge tone="neutral">Guía</Badge>,
        keywords: ['filosofia', 'diseño', 'pixel art'],
        onSelect: () => navigate('/filosofia'),
      },
      {
        id: 'page-instalacion',
        group: 'Páginas y guías',
        title: 'Instalación, CLI y compatibilidad',
        subtitle: 'Comandos CLI, paquete npm, React 18/19 y Next.js',
        badge: <Badge tone="neutral">Guía</Badge>,
        keywords: ['instalacion', 'cli', 'npm', 'nextjs', 'react'],
        onSelect: () => navigate('/instalacion'),
      },
      {
        id: 'page-temas',
        group: 'Páginas y guías',
        title: 'Sistema de Temas',
        subtitle: 'Presets, variables --ms-*, modo claro y oscuro',
        badge: <Badge tone="neutral">Guía</Badge>,
        keywords: ['temas', 'colores', 'dark mode', 'tokens'],
        onSelect: () => navigate('/temas'),
      },
      {
        id: 'page-bordes',
        group: 'Páginas y guías',
        title: 'Bordes redondeados y círculos Pixel Art',
        subtitle: 'Probador interactivo de 6 formas (hasta circle/pill) y 5 estilos de borde',
        badge: <Badge tone="primary">v0.7.0</Badge>,
        keywords: ['bordes', 'borders', 'corners', 'redondeados', 'rounded', 'pixel', 'circle', 'pill', 'bevel'],
        onSelect: () => navigate('/bordes'),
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
        id: 'page-changelog',
        group: 'Páginas y guías',
        title: 'Changelog por versiones',
        subtitle: 'Novedades desde v0.1.0 hasta v0.7.0',
        badge: <Badge tone="secondary">Versiones</Badge>,
        keywords: ['changelog', 'versiones', 'release', 'novedades', 'historial'],
        onSelect: () => navigate('/changelog'),
      },
      {
        id: 'page-roadmap',
        group: 'Páginas y guías',
        title: 'Roadmap y pendientes',
        subtitle: 'Foco v0.8.0 (Gran Auditoría Integral) rumbo a v1.0.0',
        badge: <Badge tone="info">v0.8.0</Badge>,
        keywords: ['roadmap', 'pendientes', 'futuro', '0.8.0', 'auditoria', '1.0.0'],
        onSelect: () => navigate('/roadmap'),
      },
      {
        id: 'page-licencia',
        group: 'Páginas y guías',
        title: 'Licencia MIT',
        subtitle: 'Condiciones de uso open source y licencia Silkscreen OFL',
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
      placeholder="Escribí un componente o guía (ej. drawer, date, botón, modal)…"
      emptyMessage="No encontramos coincidencias para tu búsqueda."
    />
  );
}
