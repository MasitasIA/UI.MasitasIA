'use client';

import { useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

const emptySubscribe = () => () => {};

/** Renderiza `children` en `document.body` (o en `container`) solo en cliente. */
export function Portal({
  children,
  container,
}: {
  children: ReactNode;
  container?: Element | null;
}) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  if (!isClient) return null;
  const target = container ?? document.body;
  return createPortal(children, target);
}
