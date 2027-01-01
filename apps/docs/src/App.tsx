import { Component, lazy, Suspense, useEffect, useState, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, createTheme, MasitasProvider, Spinner, Stack, ToastProvider } from 'masitasui';
import masitasConfig from '@masitasui/config';
import { DocsLayout } from './components/DocsLayout';
import { HomePage } from './pages/HomePage';
import { useRouteSeo } from './lib/seo';
import './docs.css';

const PhilosophyPage = lazy(() =>
  import('./pages/PhilosophyPage').then((m) => ({ default: m.PhilosophyPage })),
);
const InstallPage = lazy(() =>
  import('./pages/InstallPage').then((m) => ({ default: m.InstallPage })),
);
const ThemesPage = lazy(() =>
  import('./pages/ThemesPage').then((m) => ({ default: m.ThemesPage })),
);
const CatalogPage = lazy(() =>
  import('./pages/CatalogPage').then((m) => ({ default: m.CatalogPage })),
);
const ComponentDetailPage = lazy(() =>
  import('./pages/ComponentDetailPage').then((m) => ({ default: m.ComponentDetailPage })),
);
const ChangelogPage = lazy(() =>
  import('./pages/ChangelogPage').then((m) => ({ default: m.ChangelogPage })),
);
const LicensePage = lazy(() =>
  import('./pages/LicensePage').then((m) => ({ default: m.LicensePage })),
);
const BordersPage = lazy(() =>
  import('./pages/BordersPage').then((m) => ({ default: m.BordersPage })),
);
const RoadmapPage = lazy(() =>
  import('./pages/RoadmapPage').then((m) => ({ default: m.RoadmapPage })),
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/** Redirige enlaces heredados de HashRouter (`/#/componentes/button`) a BrowserRouter (`/componentes/button`). */
function LegacyHashRedirect() {
  const navigate = useNavigate();
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#/')) {
      const target = hash.slice(1);
      navigate(target, { replace: true });
    }
  }, [navigate]);
  return null;
}

function RouteSeoManager() {
  useRouteSeo();
  return null;
}

class RouteErrorBoundary extends Component<
  { resetKey: string; children: ReactNode },
  { error: string | null }
> {
  state: { error: string | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error: error.message || 'No se pudo cargar esta sección.' };
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error manejado visualmente con botón de reintento.
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 32, maxWidth: 680, marginInline: 'auto' }}>
          <Stack gap={4}>
            <Alert tone="danger" title="Error al cargar la vista">
              {this.state.error}
            </Alert>
            <div>
              <Button onClick={() => this.setState({ error: null })}>Reintentar</Button>
            </div>
          </Stack>
        </div>
      );
    }
    return this.props.children;
  }
}

function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <Stack gap={4}>
      <Alert tone="warning" title="Página no encontrada (404)">
        La ruta que buscaste no existe en la documentación de MasitasUI.
      </Alert>
      <div>
        <Button onClick={() => navigate('/componentes')}>Explorar catálogo</Button>
      </div>
    </Stack>
  );
}

function RouteFallback() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
      <Spinner size="lg" label="Cargando vista…" />
    </div>
  );
}

function AppRoutes({
  pxScale,
  onPxScaleChange,
}: {
  pxScale: string;
  onPxScaleChange: (val: string) => void;
}) {
  const location = useLocation();
  return (
    <>
      <LegacyHashRedirect />
      <RouteSeoManager />
      <ScrollToTop />
      <RouteErrorBoundary resetKey={location.pathname}>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route element={<DocsLayout pxScale={pxScale} onPxScaleChange={onPxScaleChange} />}>
              <Route index element={<HomePage />} />
              <Route path="filosofia" element={<PhilosophyPage />} />
              <Route path="instalacion" element={<InstallPage />} />
              <Route path="temas" element={<ThemesPage />} />
              <Route path="componentes" element={<CatalogPage />} />
              <Route path="componentes/:name" element={<ComponentDetailPage />} />
              <Route path="changelog" element={<ChangelogPage />} />
              <Route path="roadmap" element={<RoadmapPage />} />
              <Route path="licencia" element={<LicensePage />} />
              <Route path="bordes" element={<BordersPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </RouteErrorBoundary>
    </>
  );
}

export function App() {
  const [pxScale, setPxScale] = useState<string>(masitasConfig.ui.defaultPixelSize);
  const rootCustomTheme = createTheme({ px: pxScale });
  const basename = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/';

  return (
    <MasitasProvider
      defaultTheme={masitasConfig.ui.defaultTheme}
      storageKey={masitasConfig.ui.themeStorageKey}
      defaultCorners={masitasConfig.ui.defaultCorners}
      cornersStorageKey={masitasConfig.ui.cornersStorageKey}
      customTheme={rootCustomTheme}
    >
      <ToastProvider>
        <BrowserRouter basename={basename}>
          <AppRoutes pxScale={pxScale} onPxScaleChange={setPxScale} />
        </BrowserRouter>
      </ToastProvider>
    </MasitasProvider>
  );
}
