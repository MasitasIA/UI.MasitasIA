import { Checkbox } from '../checkbox';

export default function CheckboxBasicExample() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <Checkbox defaultChecked label="Guardar progreso automáticamente" />
      <Checkbox
        indeterminate
        label="Seleccionar todos los niveles"
        description="2 de 4 niveles completados."
      />
      <Checkbox disabled label="Modo cooperativo (próximamente)" />
    </div>
  );
}
