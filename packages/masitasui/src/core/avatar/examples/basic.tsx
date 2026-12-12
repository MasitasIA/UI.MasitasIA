import { Avatar } from '../avatar';

export default function AvatarBasicExample() {
  return (
    <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
      <Avatar name="Ada Lovelace" size="sm" status="online" />
      <Avatar name="MasitasIA" size="md" status="busy" />
      <Avatar name="Valentina Ruiz" size="lg" status="away" />
      <Avatar name="Pixel Master" size="xl" status="offline" />
    </div>
  );
}
