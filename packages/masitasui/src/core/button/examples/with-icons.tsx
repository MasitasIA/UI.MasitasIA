import { useState } from 'react';
import { Button } from '../button';
import { PixelIcon } from '../../../pixel-art/pixel-icon/pixel-icon';

export default function ButtonWithIconsExample() {
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    setSaving(true);
    window.setTimeout(() => setSaving(false), 900);
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
      <Button leftIcon={<PixelIcon name="sparkles" size={16} />} onClick={handleSave} loading={saving}>
        {saving ? 'Guardando' : 'Guardar partida'}
      </Button>
      <Button variant="outline" rightIcon={<PixelIcon name="arrow-right" size={16} />}>
        Continuar
      </Button>
    </div>
  );
}
