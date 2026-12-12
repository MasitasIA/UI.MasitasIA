import { Sidebar, SidebarItem, SidebarSection } from '../sidebar';
import { Badge } from '../../badge/badge';
import { PixelIcon } from '../../../pixel-art/pixel-icon/pixel-icon';

export default function SidebarBasicExample() {
  return (
    <div style={{ border: '2px solid var(--ms-color-border)', display: 'inline-block' }}>
      <Sidebar>
        <SidebarSection title="General">
          <SidebarItem active icon={<PixelIcon name="home" size={15} />}>
            Resumen
          </SidebarItem>
          <SidebarItem
            icon={<PixelIcon name="sparkles" size={15} />}
            badge={<Badge tone="primary">12</Badge>}
          >
            Catálogo
          </SidebarItem>
          <SidebarItem icon={<PixelIcon name="settings" size={15} />}>
            Ajustes
          </SidebarItem>
        </SidebarSection>
      </Sidebar>
    </div>
  );
}
