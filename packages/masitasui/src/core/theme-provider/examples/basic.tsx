import { MasitasProvider, useTheme } from '../theme-provider';
import { createTheme } from '../../../lib/create-theme';

function ThemeStatus() {
  const { theme, resolvedTheme, toggleTheme, setTheme } = useTheme();
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
      <span>
        Modo: <strong>{theme}</strong> ({resolvedTheme})
      </span>
      <button type="button" onClick={toggleTheme}>
        Alternar claro/oscuro
      </button>
      <button type="button" onClick={() => setTheme('system')}>
        Usar sistema
      </button>
    </div>
  );
}

const mintTheme = createTheme({
  colors: { primary: ['#157c5b', '#55d6a6'] },
  px: 2,
});

export default function ThemeProviderExample() {
  return (
    <MasitasProvider scope="local" defaultTheme="light" customTheme={mintTheme}>
      <div
        style={{
          padding: 16,
          background: 'var(--ms-color-surface)',
          color: 'var(--ms-color-text)',
          border: '2px solid var(--ms-color-border)',
        }}
      >
        <ThemeStatus />
      </div>
    </MasitasProvider>
  );
}
