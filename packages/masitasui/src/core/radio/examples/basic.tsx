import { Radio, RadioGroup } from '../radio';

export default function RadioBasicExample() {
  return (
    <RadioGroup legend="Modo de distribución" defaultValue="cli">
      <Radio
        value="cli"
        label="CLI + Registry"
        description="Copia el código fuente limpio dentro de tu proyecto."
      />
      <Radio
        value="npm"
        label="Paquete npm"
        description="Importá desde node_modules como dependencia tradicional."
      />
    </RadioGroup>
  );
}
