import { useState } from 'react';
import { PixelDialogue } from '../pixel-dialogue';

export default function PixelDialogueBasicExample() {
  const [step, setStep] = useState<'intro' | 'cli' | 'npm'>('intro');

  if (step === 'cli') {
    return (
      <PixelDialogue
        speaker="GUÍA MASITAS"
        text="Excelente elección. Con `npx @masitasia/ui add` copiás solo los componentes que usás directo a tu código."
        speed={0}
        onNext={() => setStep('intro')}
        nextLabel="Volver al inicio"
      />
    );
  }

  if (step === 'npm') {
    return (
      <PixelDialogue
        speaker="GUÍA MASITAS"
        text="Rápido y directo: instalá `@masitasia/ui` y aprovechá el tree-shaking por subruta."
        speed={0}
        onNext={() => setStep('intro')}
        nextLabel="Volver al inicio"
      />
    );
  }

  return (
    <PixelDialogue
      speaker="GUÍA MASITAS"
      text="¡Hola, viajero! ¿Cómo preferís sumar MasitasUI a tu aplicación?"
      speed={0}
      choices={[
        { id: 'cli', label: 'Usar CLI + Registry', onSelect: () => setStep('cli') },
        { id: 'npm', label: 'Instalar paquete npm', onSelect: () => setStep('npm') },
      ]}
    />
  );
}
