import { Stack } from 'masitasui';
import { PixelScrambleText } from '../pixel-scramble-text';

export default function BasicPixelScrambleText() {
  return (
    <Stack gap={3}>
      <PixelScrambleText text="SISTEMA PIXEL ART ACTIVO" trigger="mount" speed={34} />
      <PixelScrambleText
        text="PASÁ EL CURSOR PARA DECODIFICAR"
        trigger="hover"
        speed={28}
        style={{ color: 'var(--ms-color-primary-text)' }}
      />
    </Stack>
  );
}
