import { PixelWindow } from '../pixel-window';
import { PixelIcon } from '../../../pixel-art/pixel-icon/pixel-icon';

export default function PixelWindowBasicExample() {
  return (
    <PixelWindow
      title="terminal.exe — masitasui"
      icon={<PixelIcon name="terminal" size={14} />}
      collapsible
    >
      <code style={{ fontFamily: 'var(--ms-font-mono)', fontSize: 13 }}>
        $ npx masitasui add pixel-window
      </code>
    </PixelWindow>
  );
}
