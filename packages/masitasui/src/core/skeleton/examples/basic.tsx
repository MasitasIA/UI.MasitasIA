import { Skeleton } from '../skeleton';

export default function SkeletonBasicExample() {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', maxWidth: 340 }}>
      <Skeleton variant="avatar" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Skeleton variant="line" width="60%" />
        <Skeleton variant="line" width="90%" />
      </div>
    </div>
  );
}
