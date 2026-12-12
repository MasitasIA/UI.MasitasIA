import { Textarea } from '../textarea';

export default function TextareaBasicExample() {
  return (
    <div style={{ maxWidth: 420 }}>
      <Textarea
        aria-label="Descripción de la misión"
        placeholder="Describí los objetivos de la misión…"
        rows={3}
      />
    </div>
  );
}
