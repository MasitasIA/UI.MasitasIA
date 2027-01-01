import { defineItem } from '../../../meta';

export default defineItem({
  name: 'pixel-dialogue',
  title: 'PixelDialogue',
  category: 'pixel-art',
  description:
    'Sistema de diálogo RPG con árboles ramificados, conversaciones entre múltiples personajes, animación de escritura configurable, pausa/reanudación y avance manual o automático.',
  files: ['pixel-dialogue.tsx', 'pixel-dialogue.css'],
  api: [
    {
      name: 'PixelDialogue',
      extends: 'div',
      props: [
        { name: 'speaker', type: 'string', description: 'Nombre del personaje o hablante (modo mensaje único).' },
        { name: 'text', type: 'string', description: 'Texto del mensaje actual (modo mensaje único).' },
        { name: 'avatar', type: 'ReactNode', description: 'Retrato personalizado (por defecto PixelAvatar).' },
        { name: 'avatarSeed', type: 'string', description: 'Semilla determinista para generar retrato PixelAvatar.' },
        { name: 'portraitSide', type: "'left' | 'right'", default: "'left'", description: 'Posición del retrato para alternar interlocutores.' },
        { name: 'speed', type: 'number', default: '24', description: 'Milisegundos por carácter (0 = instantáneo).' },
        { name: 'choices', type: 'readonly PixelDialogueChoice[]', description: 'Opciones de respuesta interactivas.' },
        { name: 'nodes', type: 'readonly PixelDialogueNode[]', description: 'Árbol o cadena de nodos de conversación multi-personaje.' },
        { name: 'activeNodeId', type: 'string', description: 'Identificador del nodo activo (modo controlado).' },
        { name: 'defaultNodeId', type: 'string', description: 'Identificador del nodo inicial (modo no controlado).' },
        { name: 'onNodeChange', type: '(nextId: string, prevId: string) => void', description: 'Se dispara al transicionar entre nodos.' },
        { name: 'onSelectChoice', type: '(choice: PixelDialogueChoice, node?: PixelDialogueNode) => void', description: 'Evento al seleccionar una respuesta.' },
        { name: 'onComplete', type: '() => void', description: 'Se ejecuta al concluir el último nodo sin continuación.' },
        { name: 'autoAdvance', type: 'boolean', default: 'false', description: 'Avanza automáticamente tras completar la escritura.' },
        { name: 'autoAdvanceDelay', type: 'number', default: '1600', description: 'Demora en ms antes del avance automático.' },
        { name: 'paused', type: 'boolean', description: 'Estado de pausa controlado.' },
        { name: 'showPauseButton', type: 'boolean', default: 'false', description: 'Muestra botón accesible para pausar o reanudar.' },
        { name: 'onPauseChange', type: '(paused: boolean) => void', description: 'Callback al cambiar el estado de pausa.' },
        { name: 'onNext', type: '() => void', description: 'Callback al pulsar Continuar.' },
        {
          name: 'corners',
          type: "'sharp' | 'pixel' | 'pixel-lg' | 'pixel-xl' | 'pill' | 'circle'",
          description: 'Geometría pixel art de las esquinas.',
        },
        {
          name: 'borderStyle',
          type: "'solid' | 'bevel' | 'double' | 'dashed' | 'none'",
          description: 'Acabado visual del borde (sólido, bisel 3D, doble RPG, discontinuo o sin borde).',
        },
      ],
    },
  ],
  playground: {
    component: 'PixelDialogue',
    controls: {
      speaker: { type: 'text' },
      text: { type: 'text' },
      portraitSide: { type: 'select', options: ['left', 'right'] },
      speed: { type: 'number', min: 0, max: 60, step: 4 },
      showPauseButton: { type: 'boolean' },
    },
    defaults: {
      speaker: 'MAESTRO PIXEL',
      text: '¡Bienvenido a MasitasUI 0.4.0! Podés encadenar árboles de diálogo con múltiples personajes.',
      portraitSide: 'left',
      speed: 20,
      showPauseButton: true,
    },
  },
  examples: [
    { name: 'basic', title: 'Diálogo RPG con ramificación' },
    { name: 'advanced', title: 'Árbol multi-personaje con pausa y auto-avance' },
  ],
  a11y: [
    'Respeta prefers-reduced-motion mostrando el texto completo sin parpadeos.',
    'Expone el texto íntegro a lectores de pantalla desde el primer instante sin fragmentar sílabas.',
    'El control de pausa anuncia su estado mediante aria-pressed y etiqueta descriptiva.',
  ],
  keywords: ['rpg', 'dialogue', 'npc', 'story', 'typewriter', 'branching', 'conversation'],
});
