import { useState } from 'react';
import { Badge } from '../../../core/badge/badge';
import { Button } from '../../../core/button/button';
import { Select } from '../../../core/select/select';
import { Slider } from '../../../core/slider/slider';
import { Flex } from '../../../layouts/flex/flex';
import { PixelPanel } from '../../../layouts/pixel-panel/pixel-panel';
import { Stack } from '../../../layouts/stack/stack';
import { PixelDissolve, type BayerMatrixSize } from '../pixel-dissolve';

export default function AdvancedPixelDissolveExample() {
  const [active, setActive] = useState(false);
  const [matrix, setMatrix] = useState<BayerMatrixSize>('8x8');
  const [pixelSize, setPixelSize] = useState(6);
  const [duration, setDuration] = useState(680);

  return (
    <Stack gap={4}>
      <Flex gap={3} wrap="wrap" align="end">
        <div style={{ width: 140 }}>
          <Select
            size="sm"
            aria-label="Matriz Bayer"
            value={matrix}
            onChange={(e) => setMatrix(e.target.value as BayerMatrixSize)}
            options={[
              { value: '4x4', label: 'Bayer 4×4' },
              { value: '8x8', label: 'Bayer 8×8' },
            ]}
          />
        </div>
        <div style={{ flex: '1 1 150px' }}>
          <Slider
            label={`Celda (${pixelSize}px)`}
            min={3}
            max={14}
            step={1}
            value={pixelSize}
            onValueChange={setPixelSize}
          />
        </div>
        <div style={{ flex: '1 1 150px' }}>
          <Slider
            label={`Duración (${duration}ms)`}
            min={300}
            max={1400}
            step={50}
            value={duration}
            onValueChange={setDuration}
          />
        </div>
        <Button size="sm" onClick={() => setActive((v) => !v)}>
          Cambiar escena
        </Button>
      </Flex>

      <PixelDissolve
        active={active}
        matrix={matrix}
        pixelSize={pixelSize}
        duration={duration}
        corners="pixel-lg"
        front={
          <PixelPanel title="ZONA A · PRADERA" padding="md">
            <Badge tone="primary">MATRIZ {matrix.toUpperCase()}</Badge>
          </PixelPanel>
        }
        back={
          <PixelPanel title="ZONA B · VOLCÁN" padding="md">
            <Badge tone="accent">TRAMADO COMPLETADO</Badge>
          </PixelPanel>
        }
      />
    </Stack>
  );
}
