'use client';

import { useState } from 'react';
import { Button } from '../../button/button';
import { Stepper } from '../stepper';

const STEPS = [
  { id: 'init', title: 'Inicializar', description: 'Crear masitas.json' },
  { id: 'add', title: 'Componentes', description: 'Elegir del registry' },
  { id: 'theme', title: 'Tema', description: 'Ajustar tokens', optional: true },
  { id: 'deploy', title: 'Publicar', description: 'Desplegar en producción' },
];

export default function StepperBasicExample() {
  const [step, setStep] = useState(1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%' }}>
      <Stepper steps={STEPS} activeStep={step} onStepChange={setStep} />
      <div style={{ display: 'flex', gap: 8 }}>
        <Button size="sm" variant="outline" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
          Anterior
        </Button>
        <Button size="sm" disabled={step === STEPS.length - 1} onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}>
          Siguiente
        </Button>
      </div>
    </div>
  );
}
