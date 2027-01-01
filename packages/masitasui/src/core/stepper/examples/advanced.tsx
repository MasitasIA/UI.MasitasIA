'use client';

import { useState } from 'react';
import { Switch } from '../../switch/switch';
import { Stepper, type StepItem } from '../stepper';

export default function StepperAdvancedExample() {
  const [active, setActive] = useState(1);
  const [linear, setLinear] = useState(true);

  const steps: StepItem[] = [
    { id: 'account', title: 'Cuenta', description: 'Credenciales verificadas', status: 'completed' },
    { id: 'billing', title: 'Facturación', description: 'Revisar datos fiscales', status: active === 1 ? 'error' : 'completed' },
    { id: 'confirm', title: 'Confirmación', description: 'Resumen final' },
    { id: 'audit', title: 'Auditoría', description: 'Requiere aprobación previa', status: 'locked' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%' }}>
      <Switch
        checked={linear}
        onChange={(e) => setLinear(e.target.checked)}
        label="Modo lineal estricto"
      />
      <Stepper
        orientation="vertical"
        linear={linear}
        steps={steps}
        activeStep={active}
        onStepChange={setActive}
      />
    </div>
  );
}
