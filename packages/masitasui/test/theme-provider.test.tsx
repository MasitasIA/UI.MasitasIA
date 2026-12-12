import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MasitasProvider, useTheme } from '../src/core/theme-provider/theme-provider';

function Probe() {
  const { theme, resolvedTheme, toggleTheme, setTheme } = useTheme();
  return (
    <div>
      <span data-testid="state">{`${theme}:${resolvedTheme}`}</span>
      <button type="button" onClick={toggleTheme}>
        Toggle
      </button>
      <button type="button" onClick={() => setTheme('dark')}>
        Dark
      </button>
    </div>
  );
}

describe('MasitasProvider', () => {
  it('toggles between system and explicit override and updates document data-theme', async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    render(
      <MasitasProvider storageKey="test-theme">
        <Probe />
      </MasitasProvider>,
    );

    expect(screen.getByTestId('state')).toHaveTextContent('system:light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('system');

    await user.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(screen.getByTestId('state')).toHaveTextContent('dark:dark');
    expect(window.localStorage.getItem('test-theme')).toBe('dark');

    // Alternar de vuelta coincide con el sistema (light), así que limpia el override
    await user.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(screen.getByTestId('state')).toHaveTextContent('system:light');
    expect(window.localStorage.getItem('test-theme')).toBeNull();
  });
});
