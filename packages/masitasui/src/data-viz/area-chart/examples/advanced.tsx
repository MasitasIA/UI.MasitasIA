'use client';

import { useState } from 'react';
import { Switch } from '../../../core/switch/switch';
import { AreaChart } from '../area-chart';

export default function AreaChartAdvancedExample() {
  const [stacked, setStacked] = useState(true);
  const [stepped, setStepped] = useState(true);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        <Switch
          checked={stacked}
          onChange={(e) => setStacked(e.target.checked)}
          label="Áreas apiladas"
        />
        <Switch
          checked={stepped}
          onChange={(e) => setStepped(e.target.checked)}
          label="Trazado escalonado Pixel Art"
        />
      </div>

      <AreaChart
        stacked={stacked}
        stepped={stepped}
        labels={['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul']}
        formatY={(val) => `${Math.round(val)}k`}
        series={[
          { id: 'core', label: 'Core UI', data: [12, 18, 22, 27, 31, 36, 44] },
          { id: 'pixel', label: 'Pixel Art', data: [8, 11, null, 19, 24, 28, 33] },
          { id: 'viz', label: 'Data Viz', data: [4, 7, 9, 13, 15, 21, 26] },
        ]}
      />
    </div>
  );
}
