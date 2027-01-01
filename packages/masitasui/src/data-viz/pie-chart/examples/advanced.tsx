'use client';

import { useState } from 'react';
import { Switch } from '../../../core/switch/switch';
import { PieChart } from '../pie-chart';

export default function PieChartAdvancedExample() {
  const [zeroState, setZeroState] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Switch
        checked={zeroState}
        onChange={(e) => setZeroState(e.target.checked)}
        label="Probar estado sin datos (total 0)"
      />

      <PieChart
        legendPosition="bottom"
        data={
          zeroState
            ? [
                { id: 'a', label: 'Next.js', value: 0 },
                { id: 'b', label: 'Vite', value: 0 },
              ]
            : [
                { id: 'next', label: 'Next.js App Router', value: 48 },
                { id: 'vite', label: 'Vite + React', value: 34 },
                { id: 'astro', label: 'Astro Islands', value: 12 },
                { id: 'remix', label: 'React Router v7', value: 6 },
              ]
        }
        formatTooltip={(seg) => `${seg.label} → ${seg.value} proyectos (${seg.pct}%)`}
      />
    </div>
  );
}
