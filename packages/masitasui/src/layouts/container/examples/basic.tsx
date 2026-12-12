import { Container } from '../container';

export default function ContainerBasicExample() {
  return (
    <Container
      size="md"
      style={{
        paddingBlock: 14,
        border: '2px dashed var(--ms-color-border-muted)',
        background: 'var(--ms-color-surface)',
      }}
    >
      Contenido centrado con ancho máximo controlado (md = 896px).
    </Container>
  );
}
