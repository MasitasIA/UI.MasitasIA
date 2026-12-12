import { useState } from 'react';
import { ChartsContainer, PixelBarChart, PixelLineChart } from '../charts-container';
import { Button } from '../../../core/button/button';

const weekly = [
  { label: 'Lun', value: 42 },
  { label: 'Mar', value: 68 },
  { label: 'Mié', value: 55 },
  { label: 'Jue', value: 91 },
  { label: 'Vie', value: 84 },
  { label: 'Sáb', value: 112 },
];

export default function ChartsContainerBasicExample() {
  const [mode, setMode] = useState<'bars' | 'line'>('bars');

  return (
    <ChartsContainer
      title="Instalaciones por día"
      subtitle="Últimos 6 días del registry público"
      toolbar={
        <Button
          size="sm"
          variant="outline"
          onClick={() => setMode((m) => (m === 'bars' ? 'line' : 'bars'))}
        >
          Ver {mode === 'bars' ? 'líneas' : 'barras'}
        </Button>
      }
      legend={[{ label: 'Descargas CLI', color: 'var(--ms-color-chart-1)' }]}
    >
      {mode === 'bars' ? (
        <PixelBarChart data={weekly} />
      ) : (
        <PixelLineChart data={weekly} color="var(--ms-color-chart-1)" />
      )}
    </ChartsContainer>
  );
}
