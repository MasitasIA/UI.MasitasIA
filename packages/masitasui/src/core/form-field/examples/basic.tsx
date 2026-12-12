import { FormField } from '../form-field';
import { Input } from '../../input/input';

export default function FormFieldBasicExample() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 360 }}>
      <FormField label="Alias de jugador" hint="Entre 3 y 16 caracteres alfanuméricos." required>
        <Input placeholder="masita_99" />
      </FormField>
      <FormField label="Correo electrónico" error="Ingresá una dirección válida.">
        <Input defaultValue="correo-invalido" />
      </FormField>
    </div>
  );
}
