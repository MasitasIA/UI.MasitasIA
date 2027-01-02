import { useEffect, useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Badge,
  Button,
  Container,
  Drawer,
  Flex,
  IconButton,
  Input,
  Navbar,
  PixelIcon,
  Select,
  Sidebar,
  SidebarItem,
  SidebarSection,
  Tooltip,
  useTheme,
} from 'masitasui';
import { CATEGORIES, CATEGORY_LABELS } from '@masitasui/meta';
import masitasConfig from '@masitasui/config';
import { CATALOG_ITEMS, CATALOG_VERSION } from '../generated/catalog';
import { useDocsSettings } from '../lib/docs-settings';
import { matchesCatalogItem, normalizeSearchText } from '../lib/search';
import { CommandPalette } from './CommandPalette';

export function DocsLayout() {
  const { resolvedTheme, toggleTheme, corners, setCorners } = useTheme();
  const { pxScale, setPxScale } = useDocsSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});

  const toggleCategory = (cat: string) => {
    setOpenCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const cycleCorners = () => {
    const order = ['sharp', 'pixel', 'pixel-lg', 'pixel-xl', 'pill'] as const;
    const idx = order.indexOf(corners as (typeof order)[number]);
    setCorners(order[(idx + 1) % order.length]!);
  };

  const cornersLabel =
    corners === 'sharp'
      ? 'Borde: Recto'
      : corners === 'pixel'
        ? 'Borde: Pixel'
        : corners === 'pixel-lg'
          ? 'Borde: Pixel+'
          : corners === 'pixel-xl'
            ? 'Borde: Pixel XL'
            : corners === 'pill'
              ? 'Borde: Pill'
              : 'Borde: Círculo';

  const isHome = location.pathname === '/';

  const grouped = useMemo(() => {
    const q = normalizeSearchText(filter);
    return CATEGORIES.map((cat) => ({
      category: cat,
      label: CATEGORY_LABELS[cat],
      items: CATALOG_ITEMS.filter(
        (item) => item.category === cat && matchesCatalogItem(item, q),
      ),
    })).filter((g) => g.items.length > 0);
  }, [filter]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((open) => !open);
        return;
      }
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const isNavActive = (prefix: string) =>
    prefix === '/' ? location.pathname === '/' : location.pathname.startsWith(prefix);

  const navLinkClass = (prefix: string) =>
    `ms-navbar__link${isNavActive(prefix) ? ' ms-navbar__link--active' : ''}`;

  const goTo = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  const renderSidebar = (idPrefix: string) => (
    <Sidebar
      label="Navegación de documentación"
      header={
        <Input
          id={`${idPrefix}-filter`}
          size="sm"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filtrar componentes"
          placeholder="Filtrar componentes…"
          leftAddon={<PixelIcon name="search" size={14} />}
        />
      }
    >
      <SidebarSection title="Empezar">
        <SidebarItem
          active={location.pathname === '/filosofia'}
          icon={<PixelIcon name="star" size={14} />}
          onClick={() => goTo('/filosofia')}
        >
          Filosofía visual
        </SidebarItem>
        <SidebarItem
          active={location.pathname === '/instalacion'}
          icon={<PixelIcon name="terminal" size={14} />}
          onClick={() => goTo('/instalacion')}
        >
          Instalación y CLI
        </SidebarItem>
        <SidebarItem
          active={location.pathname === '/guia'}
          icon={<PixelIcon name="code" size={14} />}
          onClick={() => goTo('/guia')}
        >
          Guía de uso
        </SidebarItem>
        <SidebarItem
          active={location.pathname === '/agentes'}
          icon={<PixelIcon name="sparkles" size={14} />}
          badge={<Badge tone="accent">SKILL</Badge>}
          onClick={() => goTo('/agentes')}
        >
          Agentes y Skill IA
        </SidebarItem>
      </SidebarSection>

      <SidebarSection title="Sistema de diseño">
        <SidebarItem
          active={location.pathname === '/temas'}
          icon={<PixelIcon name="settings" size={14} />}
          onClick={() => goTo('/temas')}
        >
          Personalizador y Temas
        </SidebarItem>
        <SidebarItem
          active={location.pathname === '/tokens'}
          icon={<PixelIcon name="sparkles" size={14} />}
          onClick={() => goTo('/tokens')}
        >
          Design Tokens &amp; CSS
        </SidebarItem>
        <SidebarItem
          active={location.pathname === '/bordes'}
          icon={<PixelIcon name="sparkles" size={14} />}
          onClick={() => goTo('/bordes')}
        >
          Bordes Pixel Art
        </SidebarItem>
        <SidebarItem
          active={location.pathname === '/recursos'}
          icon={<PixelIcon name="star" size={14} />}
          onClick={() => goTo('/recursos')}
        >
          Fuentes, Paletas e Íconos
        </SidebarItem>
        <SidebarItem
          active={location.pathname === '/responsive'}
          icon={<PixelIcon name="home" size={14} />}
          onClick={() => goTo('/responsive')}
        >
          Diseño Responsive
        </SidebarItem>
        <SidebarItem
          active={location.pathname === '/accesibilidad'}
          icon={<PixelIcon name="check" size={14} />}
          onClick={() => goTo('/accesibilidad')}
        >
          Accesibilidad
        </SidebarItem>
      </SidebarSection>

      <SidebarSection title="Catálogo y Proyecto">
        <SidebarItem
          active={location.pathname === '/componentes'}
          icon={<PixelIcon name="sparkles" size={14} />}
          badge={<Badge tone="primary">{CATALOG_ITEMS.length}</Badge>}
          onClick={() => goTo('/componentes')}
        >
          Catálogo completo
        </SidebarItem>
        <SidebarItem
          active={location.pathname === '/ejemplos'}
          icon={<PixelIcon name="star" size={14} />}
          badge={<Badge tone="accent">9</Badge>}
          onClick={() => goTo('/ejemplos')}
        >
          Ejemplos y Blocks
        </SidebarItem>
        <SidebarItem
          active={location.pathname === '/hooks'}
          icon={<PixelIcon name="code" size={14} />}
          onClick={() => goTo('/hooks')}
        >
          Hooks y Utilidades
        </SidebarItem>
        <SidebarItem
          active={location.pathname === '/arquitectura'}
          icon={<PixelIcon name="settings" size={14} />}
          onClick={() => goTo('/arquitectura')}
        >
          Arquitectura y Contribuir
        </SidebarItem>
        <SidebarItem
          active={location.pathname === '/changelog'}
          icon={<PixelIcon name="code" size={14} />}
          badge={<span className="docs-sidebar-ver docs-sidebar-ver--current">v{CATALOG_VERSION}</span>}
          onClick={() => goTo('/changelog')}
        >
          Changelog y Migración
        </SidebarItem>
        <SidebarItem
          active={location.pathname === '/roadmap'}
          icon={<PixelIcon name="arrow-right" size={14} />}
          badge={<span className="docs-sidebar-ver">v{CATALOG_VERSION}</span>}
          onClick={() => goTo('/roadmap')}
        >
          Roadmap
        </SidebarItem>
        <SidebarItem
          active={location.pathname === '/licencia'}
          icon={<PixelIcon name="info" size={14} />}
          onClick={() => goTo('/licencia')}
        >
          Licencia {masitasConfig.license}
        </SidebarItem>
      </SidebarSection>

      {grouped.length === 0 ? (
        <div style={{ padding: '12px 16px', fontSize: 13, color: 'var(--ms-color-text-muted)' }}>
          Sin coincidencias para &ldquo;{filter}&rdquo;.
        </div>
      ) : (
        <div className="docs-sidebar-cats">
          {grouped.map((group) => {
            const isSearching = filter.trim().length > 0;
            const isOpen = isSearching || Boolean(openCategories[group.category]);
            const listId = `${idPrefix}-cat-${group.category}`;
            return (
              <div key={group.category} className="docs-sidebar-cat">
                <button
                  type="button"
                  className="docs-sidebar-cat__btn"
                  aria-expanded={isOpen}
                  aria-controls={listId}
                  onClick={() => toggleCategory(group.category)}
                >
                  <span className="docs-sidebar-cat__label">{group.label}</span>
                  <span className="docs-sidebar-cat__meta">
                    <span className="docs-sidebar-cat__count">{group.items.length}</span>
                    <PixelIcon name={isOpen ? 'chevron-down' : 'chevron-right'} size={12} />
                  </span>
                </button>
                {isOpen && (
                  <div id={listId} className="docs-sidebar-cat__list">
                    {group.items.map((item) => (
                      <SidebarItem
                        key={item.name}
                        active={location.pathname === `/componentes/${item.name}`}
                        badge={
                          <span
                            className={`docs-sidebar-ver${item.lastModifiedVersion === CATALOG_VERSION ? ' docs-sidebar-ver--current' : ''}`}
                            title={`Última modificación en v${item.lastModifiedVersion}`}
                          >
                            v{item.lastModifiedVersion}
                          </span>
                        }
                        onClick={() => goTo(`/componentes/${item.name}`)}
                      >
                        {item.title}
                      </SidebarItem>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Sidebar>
  );

  return (
    <div className="docs-shell">
      <a href="#main-content" className="docs-skip-link">
        Saltar al contenido principal
      </a>
      <Navbar
        sticky
        className="docs-navbar"
        brand={
          <Flex gap={2} align="center">
            <span className="docs-mobile-menu-btn">
              <IconButton
                size="sm"
                label={mobileMenuOpen ? 'Cerrar menú lateral' : 'Abrir menú lateral'}
                aria-expanded={mobileMenuOpen}
                aria-controls="docs-mobile-drawer"
                icon={<PixelIcon name={mobileMenuOpen ? 'close' : 'menu'} size={16} />}
                onClick={() => setMobileMenuOpen((v) => !v)}
              />
            </span>
            <Link to="/" className="docs-brand-link" onClick={() => setMobileMenuOpen(false)}>
              <img
                src={`${import.meta.env.BASE_URL}${masitasConfig.ui.logo}`}
                alt=""
                width={28}
                height={28}
                className="docs-brand-logo"
              />
              <span>{masitasConfig.brand}</span>
              <span className="docs-navbar-desktop-only">
                <Badge tone="secondary">v{CATALOG_VERSION}</Badge>
              </span>
            </Link>
          </Flex>
        }
        actions={
          <Flex gap={2} align="center">
            <Button
              size="sm"
              variant="outline"
              leftIcon={<PixelIcon name="search" size={13} />}
              onClick={() => setPaletteOpen(true)}
              aria-label="Abrir búsqueda rápida (Ctrl+K)"
            >
              <span className="docs-navbar-desktop-only">Buscar · Ctrl+K</span>
            </Button>
            <div className="docs-navbar-desktop-only" style={{ width: 92 }}>
              <Select
                size="sm"
                aria-label="Tamaño del pixel base"
                value={pxScale}
                onChange={(e) => setPxScale(e.target.value)}
                options={masitasConfig.ui.pixelScaleOptions}
              />
            </div>
            <Tooltip content="Alternar esquinas rectas o redondeadas pixel art" placement="bottom">
              <Button
                size="sm"
                variant="outline"
                corners={corners}
                onClick={cycleCorners}
                aria-label={`Cambiar estilo de bordes (${cornersLabel})`}
              >
                <span className="docs-navbar-desktop-only">{cornersLabel}</span>
                <span className="docs-navbar-compact-only">px</span>
              </Button>
            </Tooltip>
            <Tooltip
              content={resolvedTheme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              placement="bottom"
            >
              <IconButton
                size="sm"
                label="Alternar tema claro u oscuro"
                icon={<PixelIcon name={resolvedTheme === 'dark' ? 'sun' : 'moon'} size={16} />}
                onClick={toggleTheme}
              />
            </Tooltip>
          </Flex>
        }
      >
        <Link
          to="/instalacion"
          className={navLinkClass('/instalacion')}
          aria-current={isNavActive('/instalacion') ? 'page' : undefined}
        >
          Instalación
        </Link>
        <Link
          to="/componentes"
          className={navLinkClass('/componentes')}
          aria-current={isNavActive('/componentes') ? 'page' : undefined}
        >
          Componentes ({CATALOG_ITEMS.length})
        </Link>
        <Link
          to="/ejemplos"
          className={navLinkClass('/ejemplos')}
          aria-current={isNavActive('/ejemplos') ? 'page' : undefined}
        >
          Ejemplos
        </Link>
        <Link
          to="/temas"
          className={navLinkClass('/temas')}
          aria-current={isNavActive('/temas') ? 'page' : undefined}
        >
          Temas
        </Link>
      </Navbar>

      <Drawer
        id="docs-mobile-drawer"
        open={mobileMenuOpen}
        side="left"
        size="sm"
        onClose={() => setMobileMenuOpen(false)}
        title={`${masitasConfig.brand} · NAVEGACIÓN`}
        className="docs-drawer-flush"
      >
        {renderSidebar('mobile')}
      </Drawer>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />

      {isHome ? (
        <main id="main-content" tabIndex={-1} className="docs-main docs-main--wide">
          <Outlet />
        </main>
      ) : (
        <div className="docs-workspace">
          <div className="docs-sidebar-wrap">{renderSidebar('desktop')}</div>
          <main id="main-content" tabIndex={-1} className="docs-main">
            <Container size="lg">
              <Outlet />
            </Container>
          </main>
        </div>
      )}

      <footer className="docs-footer">
        <Container size="lg">
          <Flex justify="between" align="center" wrap="wrap" gap={3}>
            <span>
              <strong>{masitasConfig.name}</strong> — {masitasConfig.ui.docsFooterTagline}
            </span>
            <nav aria-label="Enlaces del pie de página" className="docs-footer__links">
              <Link to="/roadmap" className="docs-footer__link">
                Roadmap (v{CATALOG_VERSION})
              </Link>
              <Link to="/changelog" className="docs-footer__link">
                Changelog (v{CATALOG_VERSION})
              </Link>
              <Link to="/licencia" className="docs-footer__link">
                Licencia {masitasConfig.license}
              </Link>
              <a
                href={masitasConfig.urls.portfolio}
                target="_blank"
                rel="noopener noreferrer"
                className="docs-footer__link"
              >
                Portafolio {masitasConfig.author}
                <PixelIcon name="external" size={11} />
              </a>
              <a
                href={masitasConfig.urls.githubWeb}
                target="_blank"
                rel="noopener noreferrer"
                className="docs-footer__link"
              >
                GitHub
                <PixelIcon name="external" size={11} />
              </a>
            </nav>
          </Flex>
        </Container>
      </footer>
    </div>
  );
}
