import { Starfield } from '../starfield';

export default function StarfieldBasicExample() {
  return (
    <Starfield>
      <div style={{ textAlign: 'center', fontFamily: 'var(--ms-font-display)' }}>
        <div style={{ fontSize: 18 }}>SECTOR DULCE-09</div>
        <div style={{ fontSize: 12, opacity: 0.8, marginTop: 6 }}>
          Parallax de tres velocidades en canvas nativo
        </div>
      </div>
    </Starfield>
  );
}
