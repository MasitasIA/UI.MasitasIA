'use client';

import { useState } from 'react';
import { Switch } from '../../../core/switch/switch';
import { FunnelChart } from '../funnel-chart';

export default function FunnelChartAdvancedExample() {
  const [horizontal, setHorizontal] = useState(true);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%' }}>
      <Switch
        checked={horizontal}
        onChange={(e) => setHorizontal(e.target.checked)}
        label="Orientación horizontal"
      />

      <FunnelChart
        orientation={horizontal ? 'horizontal' : 'vertical'}
        stages={[
          { id: 's1', label: '1. Registro', value: 950 },
          { id: 's2', label: '2. Onboarding', value: 710 },
          { id: 's3', label: '3. Primer proyecto', value: 520 },
          { id: 's4', label: '4. Suscripción Pro', value: 190 },
        ]}
        formatValue={(val, st) => `${val} usr (${st.pctOfInitial}%)`}
      />
    </div>
  );
}
