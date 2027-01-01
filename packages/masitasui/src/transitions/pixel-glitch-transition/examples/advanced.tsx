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
  PixelGlitchTransition,
  type GlitchTransitionIntensity,
} from '../pixel-glitch-transition';

export default function AdvancedPixelGlitchTransitionExample() {
  const [active, setActive] = useState(false);
  const [intensity, setIntensity] = useState<GlitchTransitionIntensity>('high');
  const [slices, setSlices] = useState(14);
  const [chromatic, setChromatic] = useState(true);

  return (
    <Stack gap={4}>
      <Flex gap={3} wrap="wrap" align="end">
        <div style={{ width: 150 }}>
          <Select
            size="sm"
            aria-label="Intensidad de glitch"
            value={intensity}
            onChange={(e) => setIntensity(e.target.value as GlitchTransitionIntensity)}
            options={[
              { value: 'low', label: 'Baja' },
              { value: 'medium', label: 'Media' },
              { value: 'high', label: 'Alta' },
            ]}
          />
        </div>
        <div style={{ flex: '1 1 150px' }}>
          <Slider
            label={`Cortes (${slices})`}
            min={4}
            max={24}
            step={2}
            value={slices}
            onValueChange={setSlices}
          />
        </div>
        <Switch checked={chromatic} onChange={(e) => setChromatic(e.target.checked)} label="RGB" />
        <Button size="sm" onClick={() => setActive((v) => !v)}>
          Pulso glitch
        </Button>
      </Flex>

      <PixelGlitchTransition
        active={active}
        intensity={intensity}
        slices={slices}
        chromatic={chromatic}
        corners="pixel-lg"
        front={
          <PixelPanel title="MODO NORMAL · ESCENA A" padding="md">
            <Badge tone="primary">INTENSIDAD: {intensity.toUpperCase()}</Badge>
          </PixelPanel>
        }
        back={
          <PixelPanel title="MODO OVERDRIVE · ESCENA B" padding="md">
            <Badge tone="danger">SEÑAL INTERVENIDA</Badge>
          </PixelPanel>
        }
      />
    </Stack>
  );
}
