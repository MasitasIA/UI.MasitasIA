import { DitherGradient } from '../dither-gradient';

export default function DitherGradientBasicExample() {
  return (
    <DitherGradient pixelSize={4}>
      <div style={{ fontFamily: 'var(--ms-font-display)', fontSize: 16 }}>
        TRAMADO BAYER 4×4 EN CÓDIGO PURO
      </div>
    </DitherGradient>
  );
}
