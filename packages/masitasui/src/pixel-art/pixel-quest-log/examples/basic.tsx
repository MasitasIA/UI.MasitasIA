import { PixelQuestLog, type PixelQuest } from '../pixel-quest-log';

const QUESTS: PixelQuest[] = [
  {
    id: 'q1',
    title: 'Forjar la Hoja Pixel',
    category: 'Principal',
    status: 'active',
    description: 'Reuní los materiales en las minas de silicio y templá el arma en la forja.',
    reward: '+350 XP · Espada de 8-bit',
    objectives: [
      { id: 'o1', label: 'Recolectar lingotes de hierro', completed: true, current: 3, target: 3 },
      { id: 'o2', label: 'Conseguir cristal de energía', completed: false, current: 1, target: 2 },
      { id: 'o3', label: 'Hablar con el herrero Kobo', completed: false },
    ],
  },
  {
    id: 'q2',
    title: 'Activar la Baliza Norte',
    category: 'Secundaria',
    status: 'completed',
    description: 'Restaurá la comunicación con el puesto avanzado.',
    reward: '+120 XP · Insignia Explorador',
    objectives: [
      { id: 'o4', label: 'Calibrar antena', completed: true },
      { id: 'o5', label: 'Enviar señal de prueba', completed: true },
    ],
  },
  {
    id: 'q3',
    title: 'Cámara del Núcleo',
    category: 'Épica',
    status: 'locked',
    description: 'Completá "Forjar la Hoja Pixel" para desbloquear esta misión.',
    reward: 'Reliquia Legendaria',
    objectives: [{ id: 'o6', label: 'Alcanzar nivel 10', completed: false }],
  },
];

export default function PixelQuestLogBasicExample() {
  return <PixelQuestLog quests={QUESTS} />;
}
