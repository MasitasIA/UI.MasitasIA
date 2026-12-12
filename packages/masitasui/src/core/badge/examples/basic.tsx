import { Badge } from '../badge';

export default function BadgeBasicExample() {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <Badge tone="primary" variant="solid">
        NUEVO
      </Badge>
      <Badge tone="success" dot>
        Online
      </Badge>
      <Badge tone="warning" dot>
        En cola
      </Badge>
      <Badge tone="danger" variant="outline">
        Crítico
      </Badge>
      <Badge tone="info">v0.1.0</Badge>
      <Badge tone="secondary">Legendario</Badge>
    </div>
  );
}
