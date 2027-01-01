import { useState } from 'react';
import { Badge } from '../../../core/badge/badge';
import { Button } from '../../../core/button/button';
import { Select } from '../../../core/select/select';
import { Slider } from '../../../core/slider/slider';
import { Switch } from '../../../core/switch/switch';
import { Flex } from '../../../layouts/flex/flex';
import { PixelPanel } from '../../../layouts/pixel-panel/pixel-panel';
import { Stack } from '../../../layouts/stack/stack';
import {
  PixelShatter,
  type PixelShatterBlockSize,
  type PixelShatterPhysics,
} from '../pixel-shatter';

export default function AdvancedPixelShatterExample() {
  const [active, setActive] = useState(false);
  const [blockSize, setBlockSize] = useState<PixelShatterBlockSize>('mixed');
  const [physics, setPhysics] = useState<PixelShatterPhysics>('gravity');
  const [gravity, setGravity] = useState(920);
  const [duration, setDuration] = useState(950);
  const [cracks, setCracks] = useState(true);

  const replay = () => {
    setActive(false);
    window.setTimeout(() => setActive(true), 40);
  };

  return (
    <Stack gap={4}>
      <Flex gap={3} wrap="wrap" align="end">
        <div style={{ width: 150 }}>
          <Select
            size="sm"
            aria-label="Tamaño de bloques"
            value={String(blockSize)}
            onChange={(e) => {
              const v = e.target.value;
              setBlockSize(v === 'mixed' ? 'mixed' : (Number(v) as 2 | 4 | 8));
            }}
            options={[
              { value: 'mixed', label: 'Mixto (2/4/8px)' },
              { value: '2', label: '2×2 px' },
              { value: '4', label: '4×4 px' },
              { value: '8', label: '8×8 px' },
            ]}
          />
        </div>
        <div style={{ width: 160 }}>
          <Select
            size="sm"
            aria-label="Modo físico"
            value={physics}
            onChange={(e) => setPhysics(e.target.value as PixelShatterPhysics)}
            options={[
              { value: 'gravity', label: 'Gravedad' },
              { value: 'scatter', label: 'Dispersión radial' },
              { value: 'explode', label: 'Explosión + gravedad' },
            ]}
          />
        </div>
        <Switch checked={cracks} onChange={(e) => setCracks(e.target.checked)} label="Grietas" />
        <Button size="sm" onClick={() => setActive((v) => !v)}>
          {active ? 'Restaurar' : 'Desintegrar'}
        </Button>
        <Button size="sm" variant="outline" onClick={replay}>
          Repetir
        </Button>
      </Flex>

      <Flex gap={4} wrap="wrap">
        <div style={{ flex: '1 1 180px' }}>
          <Slider
            label={`Gravedad (${gravity})`}
            min={200}
            max={1800}
            step={100}
            value={gravity}
            onValueChange={setGravity}
          />
        </div>
        <div style={{ flex: '1 1 180px' }}>
          <Slider
            label={`Duración (${duration} ms)`}
            min={400}
            max={1800}
            step={50}
            value={duration}
            onValueChange={setDuration}
          />
        </div>
      </Flex>

      <PixelShatter
        active={active}
        onActiveChange={setActive}
        blockSize={blockSize}
        physics={physics}
        gravity={gravity}
        duration={duration}
        cracks={cracks}
        triggerOnClick
        corners="pixel-lg"
        front={
          <PixelPanel title="MURO DE CASTILLO · ESCENA A" padding="md">
            <Flex gap={2} align="center" wrap="wrap">
              <Badge tone="primary">BLOQUES: {String(blockSize).toUpperCase()}</Badge>
              <Badge tone="secondary">FÍSICA: {physics.toUpperCase()}</Badge>
            </Flex>
          </PixelPanel>
        }
        back={
          <PixelPanel title="PASADIZO SECRETO · ESCENA B" padding="md">
            <Badge tone="success">TRANSICIÓN COMPLETADA</Badge>
          </PixelPanel>
        }
      />
    </Stack>
  );
}
