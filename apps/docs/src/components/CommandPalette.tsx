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
        id: 'page-catalogo',
        group: 'Páginas y guías',
        title: 'Catálogo completo',
        subtitle: `Explorar los ${CATALOG_ITEMS.length} componentes por categoría`,
        badge: <Badge tone="primary">{CATALOG_ITEMS.length}</Badge>,
        keywords: ['catalogo', 'componentes', 'buscar'],
        onSelect: () => navigate('/componentes'),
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
      title="Búsqueda rápida (Ctrl+K)"
      placeholder="Escribí un componente o guía (ej. drawer, date, botón, modal)…"
      emptyMessage="No encontramos coincidencias para tu búsqueda."
    />
  );
}
