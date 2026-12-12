import { Tooltip } from '../tooltip';
import { Button } from '../../button/button';

export default function TooltipBasicExample() {
  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      <Tooltip content="Atajo: Ctrl + S" placement="top">
        <Button variant="outline" size="sm">
          Arriba
        </Button>
      </Tooltip>
      <Tooltip content="Restaura valores iniciales" placement="bottom">
        <Button variant="outline" size="sm">
          Abajo
        </Button>
      </Tooltip>
    </div>
  );
}
