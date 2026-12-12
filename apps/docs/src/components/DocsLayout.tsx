import { useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Badge,
  Container,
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

export function DocsLayout({
  pxScale,
  onPxScaleChange,
}: {
  pxScale: string;
  onPxScaleChange: (val: string) => void;
}) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('');

  const isHome = location.pathname === '/';

  const grouped = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return CATEGORIES.map((cat) => ({
      category: cat,
      label: CATEGORY_LABELS[cat],
      items: CATALOG_ITEMS.filter(
        (item) =>
          item.category === cat &&
          (!q ||
            item.name.includes(q) ||
            item.title.toLowerCase().includes(q) ||
            item.keywords.some((k) => k.includes(q))),
      ),
    })).filter((g) => g.items.length > 0);
  }, [filter]);

  const isNavActive = (prefix: string) =>
    prefix === '/' ? location.pathname === '/' : location.pathname.startsWith(prefix);

  const navLinkClass = (prefix: string) =>
    `ms-navbar__link${isNavActive(prefix) ? ' ms-navbar__link--active' : ''}`;

  return (
    <div className="docs-shell">
      <a href="#main-content" className="docs-skip-link">
        Saltar al contenido principal
      </a>
      <Navbar
        sticky
        brand={
          <Link to="/" className="docs-brand-link">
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
        }
        actions={
          <Flex gap={2} align="center">
            <div className="docs-navbar-desktop-only" style={{ width: 92 }}>
              <Select
                size="sm"
                aria-label="Tamaño del pixel base"
                value={pxScale}
                onChange={(e) => onPxScaleChange(e.target.value)}
                options={masitasConfig.ui.pixelScaleOptions}
              />
            </div>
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
          to="/filosofia"
          className={navLinkClass('/filosofia')}
          aria-current={isNavActive('/filosofia') ? 'page' : undefined}
        >
          Filosofía
        </Link>
        <Link
          to="/instalacion"
          className={navLinkClass('/instalacion')}
          aria-current={isNavActive('/instalacion') ? 'page' : undefined}
        >
          Instalación y CLI
        </Link>
        <Link
          to="/componentes"
          className={navLinkClass('/componentes')}
          aria-current={isNavActive('/componentes') ? 'page' : undefined}
        >
          Componentes ({CATALOG_ITEMS.length})
        </Link>
        <Link
          to="/temas"
          className={navLinkClass('/temas')}
          aria-current={isNavActive('/temas') ? 'page' : undefined}
        >
          Temas
        </Link>
      </Navbar>

      {isHome ? (
        <main id="main-content" tabIndex={-1} className="docs-main docs-main--wide">
          <Outlet />
        </main>
      ) : (
        <div className="docs-workspace">
          <div className="docs-sidebar-wrap">
            <Sidebar
              label="Navegación de documentación"
              header={
                <Input
                  size="sm"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  aria-label="Filtrar componentes"
                  placeholder="Filtrar componentes…"
                  leftAddon={<PixelIcon name="search" size={14} />}
                />
              }
            >
              <SidebarSection title="Guía">
                <SidebarItem
                  active={location.pathname === '/filosofia'}
                  icon={<PixelIcon name="star" size={14} />}
                  onClick={() => navigate('/filosofia')}
                >
                  Filosofía visual
                </SidebarItem>
                <SidebarItem
                  active={location.pathname === '/instalacion'}
                  icon={<PixelIcon name="terminal" size={14} />}
                  onClick={() => navigate('/instalacion')}
                >
                  Instalación y CLI
                </SidebarItem>
                <SidebarItem
                  active={location.pathname === '/temas'}
                  icon={<PixelIcon name="settings" size={14} />}
                  onClick={() => navigate('/temas')}
                >
                  Sistema de Temas
                </SidebarItem>
                <SidebarItem
                  active={location.pathname === '/componentes'}
                  icon={<PixelIcon name="sparkles" size={14} />}
                  badge={<Badge tone="primary">{CATALOG_ITEMS.length}</Badge>}
                  onClick={() => navigate('/componentes')}
                >
                  Catálogo completo
                </SidebarItem>
              </SidebarSection>

              {grouped.map((group) => (
                <SidebarSection key={group.category} title={group.label}>
                  {group.items.map((item) => (
                    <SidebarItem
                      key={item.name}
                      active={location.pathname === `/componentes/${item.name}`}
                      onClick={() => navigate(`/componentes/${item.name}`)}
                    >
                      {item.title}
                    </SidebarItem>
                  ))}
                </SidebarSection>
              ))}
            </Sidebar>
          </div>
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
            <span>
              Licencia {masitasConfig.license} · {masitasConfig.fontAttribution}
            </span>
          </Flex>
        </Container>
      </footer>
    </div>
  );
}
