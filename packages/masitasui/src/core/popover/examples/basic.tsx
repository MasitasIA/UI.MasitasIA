import { Popover } from '../popover';

export default function PopoverBasicExample() {
  return (
    <Popover trigger="Ver detalles del servidor" title="Región Sur #01">
      Latencia actual: <strong>18 ms</strong>. Todos los sistemas operativos.
    </Popover>
  );
}
