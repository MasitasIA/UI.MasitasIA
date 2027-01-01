'use client';

import { useState } from 'react';
import { PixelQuestLog, type PixelQuest } from '../pixel-quest-log';

const INITIAL_ONBOARDING: PixelQuest[] = [
  {
    id: 'setup',
    title: 'Configurar proyecto MasitasUI',
    category: 'Onboarding',
    status: 'active',
    description: 'Marcá cada objetivo al completarlo para finalizar la configuración inicial.',
    reward: 'Proyecto listo para producción',
    objectives: [
      { id: 'init', label: 'Ejecutar npx @masitasia/ui init', completed: true },
      { id: 'tokens', label: 'Importar tokens.css en el layout raíz', completed: false },
      { id: 'add', label: 'Agregar tus primeros componentes', completed: false },
    ],
  },
  {
    id: 'deploy',
    title: 'Publicar en Cloudflare Workers',
    category: 'Despliegue',
    status: 'active',
    description: 'Verificá build, accesibilidad y despliegue continuo.',
    reward: 'Sitio en vivo con prerender SEO',
    objectives: [
      { id: 'build', label: 'Correr npm run build y npm test', completed: false },
      { id: 'wrangler', label: 'Desplegar con wrangler deploy', completed: false },
    ],
  },
];

export default function PixelQuestLogAdvancedExample() {
  const [quests, setQuests] = useState<PixelQuest[]>(INITIAL_ONBOARDING);

  const handleToggle = (questId: string, objectiveId: string, nextCompleted: boolean) => {
    setQuests((prev) =>
      prev.map((q) => {
        if (q.id !== questId) return q;
        const objectives = q.objectives.map((o) =>
          o.id === objectiveId ? { ...o, completed: nextCompleted } : o,
        );
        const allDone = objectives.every((o) => o.completed);
        return {
          ...q,
          objectives,
          status: allDone ? 'completed' : 'active',
        };
      }),
    );
  };

  return (
    <PixelQuestLog
      title="CHECKLIST DE ONBOARDING"
      quests={quests}
      onToggleObjective={handleToggle}
    />
  );
}
