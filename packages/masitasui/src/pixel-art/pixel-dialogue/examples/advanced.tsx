'use client';

import { useState } from 'react';
import { Button } from '../../../core/button/button';
import { Switch } from '../../../core/switch/switch';
import { PixelDialogue, type PixelDialogueNode } from '../pixel-dialogue';

const DIALOGUE_TREE: PixelDialogueNode[] = [
  {
    id: 'intro',
    speaker: 'CAPITANA VERA',
    avatarSeed: 'capitana-vera',
    portraitSide: 'left',
    text: 'Detectamos una anomalía en el sector 7. ¿Cómo procedemos con el escuadrón?',
    nextId: 'engineer',
  },
  {
    id: 'engineer',
    speaker: 'ING. KOBO',
    avatarSeed: 'ing-kobo',
    portraitSide: 'right',
    text: 'Los escudos están al 85%. Puedo desviar energía a sensores o preparar salto táctico.',
    choices: [
      { id: 'scan', label: 'Escanear anomalía primero', nextId: 'branch-scan' },
      { id: 'jump', label: 'Activar salto táctico directo', nextId: 'branch-jump' },
    ],
  },
  {
    id: 'branch-scan',
    speaker: 'CAPITANA VERA',
    avatarSeed: 'capitana-vera',
    portraitSide: 'left',
    text: 'Buena decisión. El escaneo reveló una baliza antigua con suministros intactos.',
    nextId: null,
  },
  {
    id: 'branch-jump',
    speaker: 'ING. KOBO',
    avatarSeed: 'ing-kobo',
    portraitSide: 'right',
    text: '¡Motores listos! Saltamos directo al núcleo sin ser detectados.',
    nextId: null,
  },
];

export default function PixelDialogueAdvancedExample() {
  const [nodeId, setNodeId] = useState('intro');
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [lastLog, setLastLog] = useState('Conversación iniciada en nodo "intro".');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
        <Switch
          checked={autoAdvance}
          onChange={(e) => setAutoAdvance(e.target.checked)}
          label="Avance automático"
        />
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setNodeId('intro');
            setLastLog('Árbol reiniciado en "intro".');
          }}
        >
          Reiniciar escena
        </Button>
      </div>

      <PixelDialogue
        nodes={DIALOGUE_TREE}
        activeNodeId={nodeId}
        onNodeChange={(next, prev) => {
          setNodeId(next);
          setLastLog(`Transición: ${prev} → ${next}`);
        }}
        onSelectChoice={(choice) => setLastLog(`Respuesta elegida: "${choice.label}"`)}
        onComplete={() => setLastLog('Escena completada.')}
        autoAdvance={autoAdvance}
        autoAdvanceDelay={1400}
        showPauseButton
      />

      <p style={{ margin: 0, fontSize: 12, opacity: 0.8 }}>{lastLog}</p>
    </div>
  );
}
