import { Typewriter } from '../typewriter';
import { PixelPanel } from '../../../layouts/pixel-panel/pixel-panel';

export default function TypewriterBasicExample() {
  return (
    <PixelPanel tone="sunken">
      <Typewriter text="> npx masitasui init — Sistema listo para instalar componentes." />
    </PixelPanel>
  );
}
