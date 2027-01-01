import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { describe, expect, it } from 'vitest';
import { CountUp } from '../src/animations/count-up/count-up';
import { PixelReveal } from '../src/animations/pixel-reveal/pixel-reveal';
import { Typewriter } from '../src/animations/typewriter/typewriter';
import { DitherGradient } from '../src/backgrounds/dither-gradient/dither-gradient';
import { PixelBackground } from '../src/backgrounds/pixel-background/pixel-background';
import { Starfield } from '../src/backgrounds/starfield/starfield';
import {
  ChartsContainer,
  PixelBarChart,
  PixelLineChart,
  PixelSparkline,
} from '../src/data-viz/charts-container/charts-container';
import { DataTable } from '../src/data-viz/data-table/data-table';
import { HeatmapGrid } from '../src/data-viz/heatmap-grid/heatmap-grid';
import { Progress } from '../src/data-viz/progress/progress';
import { StatCard } from '../src/data-viz/stat-card/stat-card';
import { ClickParticles } from '../src/effects/click-particles/click-particles';
import { CRTScanlines } from '../src/effects/crt-scanlines/crt-scanlines';
import { GlitchText } from '../src/effects/glitch-text/glitch-text';
import { Sparkles } from '../src/effects/sparkles/sparkles';
import { HealthBar } from '../src/pixel-art/health-bar/health-bar';
import { PixelAvatar } from '../src/pixel-art/pixel-avatar/pixel-avatar';
import { PixelCard } from '../src/pixel-art/pixel-card/pixel-card';
import { PixelSprite } from '../src/pixel-art/pixel-sprite/pixel-sprite';

describe('Data Viz & Creative Catalog', () => {
  it('sorts and filters DataTable with proper aria-sort semantics and passes axe', async () => {
    const user = userEvent.setup();
    const rows = [
      { id: '1', name: 'Zeta', score: 10 },
      { id: '2', name: 'Alfa', score: 90 },
    ];
    const { container } = render(
      <DataTable
        data={rows}
        getRowId={(r) => r.id}
        columns={[
          { key: 'name', header: 'Nombre', sortable: true, accessor: (r) => r.name },
          { key: 'score', header: 'Puntaje', type: 'number', sortable: true, accessor: (r) => r.score },
        ]}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Nombre' }));
    const sortedTh = screen.getByRole('columnheader', { name: /Nombre/ });
    expect(sortedTh).toHaveAttribute('aria-sort', 'ascending');

    await user.type(screen.getByPlaceholderText('Filtrar filas…'), 'Alfa');
    expect(screen.getByText('Alfa')).toBeInTheDocument();
    expect(screen.queryByText('Zeta')).not.toBeInTheDocument();

    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders Progress, StatCard, ChartsContainer, HeatmapGrid, PixelCard, PixelAvatar, PixelSprite, HealthBar, Backgrounds, Animations, and Effects without axe violations', async () => {
    const { container } = render(
      <div>
        <Progress label="Carga" value={60} showValue />
        <StatCard label="Ventas" value="$12k" delta="+9%" trend="up" />
        <ChartsContainer title="Serie">
          <PixelBarChart data={[{ label: 'A', value: 10 }, { label: 'B', value: 20 }]} />
          <PixelLineChart data={[{ label: 'A', value: 10 }, { label: 'B', value: 20 }]} />
          <PixelSparkline values={[4, 8, 6, 12]} />
        </ChartsContainer>
        <HeatmapGrid cells={[{ label: 'Lun', value: 3 }]} columns={1} />
        <PixelCard title="Carta" rarity="legendary" />
        <PixelAvatar seed="masitas" />
        <PixelSprite frames={[['#']]} colors={{ '#': '#000' }} label="Punto" />
        <HealthBar value={3} max={5} label="Vida" />
        <PixelBackground variant="grid">Fondo</PixelBackground>
        <Starfield>Estrellas</Starfield>
        <DitherGradient>Tramado</DitherGradient>
        <Typewriter text="Hola mundo" speed={0} />
        <PixelReveal>Revelado</PixelReveal>
        <CountUp to={100} duration={0} />
        <CRTScanlines>CRT</CRTScanlines>
        <GlitchText text="Glitch" />
        <ClickParticles>
          <button type="button">Click</button>
        </ClickParticles>
        <Sparkles>Destello</Sparkles>
      </div>,
    );

    expect(screen.getByRole('progressbar', { name: 'Carga' })).toHaveAttribute('aria-valuenow', '60');
    expect(screen.getByRole('meter', { name: 'Vida' })).toHaveAttribute('aria-valuenow', '3');
    expect(await axe(container)).toHaveNoViolations();
  });
});
