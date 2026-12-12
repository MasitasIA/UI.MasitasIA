import { lazy, Suspense, useEffect, useState } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { createTheme, MasitasProvider, Spinner, ToastProvider } from 'masitasui';
import masitasConfig from '@masitasui/config';
import { DocsLayout } from './components/DocsLayout';
import { HomePage } from './pages/HomePage';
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

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function RouteFallback() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
      <Spinner size="lg" label="Cargando vista…" />
    </div>
  );
}

export function App() {
  const [pxScale, setPxScale] = useState<string>(masitasConfig.ui.defaultPixelSize);
  const rootCustomTheme = createTheme({ px: pxScale });

  useEffect(() => {
    document.title = masitasConfig.ui.docsTitle;
  }, []);

  return (
    <MasitasProvider
      defaultTheme={masitasConfig.ui.defaultTheme}
      storageKey={masitasConfig.ui.themeStorageKey}
      customTheme={rootCustomTheme}
    >
      <ToastProvider>
        <HashRouter>
          <ScrollToTop />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route element={<DocsLayout pxScale={pxScale} onPxScaleChange={setPxScale} />}>
                <Route index element={<HomePage />} />
                <Route path="filosofia" element={<PhilosophyPage />} />
                <Route path="instalacion" element={<InstallPage />} />
                <Route path="temas" element={<ThemesPage />} />
                <Route path="componentes" element={<CatalogPage />} />
                <Route path="componentes/:name" element={<ComponentDetailPage />} />
              </Route>
            </Routes>
          </Suspense>
        </HashRouter>
      </ToastProvider>
    </MasitasProvider>
  );
}
