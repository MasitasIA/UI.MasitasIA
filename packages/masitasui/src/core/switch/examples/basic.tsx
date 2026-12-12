import { Switch } from '../switch';

export default function SwitchBasicExample() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Switch defaultChecked label="Efectos de sonido retro" />
      <Switch label="Scanlines CRT sutiles" size="sm" />
    </div>
  );
}
