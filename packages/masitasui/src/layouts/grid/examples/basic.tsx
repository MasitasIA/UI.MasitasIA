import { Grid } from '../grid';

export default function GridBasicExample() {
  return (
    <Grid minItemWidth={140} gap={3}>
      {['Uno', 'Dos', 'Tres', 'Cuatro'].map((item) => (
        <div
          key={item}
          style={{
            padding: 12,
            border: '2px solid var(--ms-color-border)',
            background: 'var(--ms-color-surface)',
            fontFamily: 'var(--ms-font-display)',
            fontSize: 12,
          }}
        >
          {item}
        </div>
      ))}
    </Grid>
  );
}
