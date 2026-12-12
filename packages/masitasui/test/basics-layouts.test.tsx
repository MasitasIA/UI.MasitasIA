import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { describe, expect, it, vi } from 'vitest';
import { Avatar } from '../src/core/avatar/avatar';
import { Badge } from '../src/core/badge/badge';
import { Divider } from '../src/core/divider/divider';
import { IconButton } from '../src/core/icon-button/icon-button';
import { Skeleton } from '../src/core/skeleton/skeleton';
import { Spinner } from '../src/core/spinner/spinner';
import { BentoGrid, BentoItem } from '../src/layouts/bento-grid/bento-grid';
import { Container } from '../src/layouts/container/container';
import { Grid } from '../src/layouts/grid/grid';
import { PixelPanel } from '../src/layouts/pixel-panel/pixel-panel';
import { PixelWindow } from '../src/layouts/pixel-window/pixel-window';
import { Stack } from '../src/layouts/stack/stack';
import { PixelIcon } from '../src/pixel-art/pixel-icon/pixel-icon';

describe('Basics & Layouts components', () => {
  it('renders accessible IconButton, Badge, Avatar, Divider, Skeleton, Spinner without axe violations', async () => {
    const { container } = render(
      <div>
        <IconButton label="Configurar" icon={<PixelIcon name="settings" />} />
        <Badge tone="success" dot>
          Activo
        </Badge>
        <Avatar name="MasitasIA" status="online" />
        <Divider variant="pixel" label="SECCIÓN" />
        <Skeleton variant="line" />
        <Spinner label="Procesando" />
      </div>,
    );

    expect(screen.getByRole('button', { name: 'Configurar' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'MasitasIA (online)' })).toBeInTheDocument();
    expect(screen.getByRole('separator')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Procesando' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('collapses and closes PixelWindow and composes Container/Stack/Grid/PixelPanel/BentoGrid', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { container } = render(
      <Container>
        <Stack gap={3}>
          <Grid columns={2}>
            <PixelPanel notched rivets>
              Panel A
            </PixelPanel>
            <PixelWindow title="Consola" collapsible onClose={onClose}>
              Cuerpo visible
            </PixelWindow>
          </Grid>
          <BentoGrid columns={2}>
            <BentoItem title="Celda 1" description="Detalle" />
          </BentoGrid>
        </Stack>
      </Container>,
    );

    expect(screen.getByText('Cuerpo visible')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Minimizar ventana' }));
    expect(screen.queryByText('Cuerpo visible')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cerrar ventana' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(await axe(container)).toHaveNoViolations();
  });
});
