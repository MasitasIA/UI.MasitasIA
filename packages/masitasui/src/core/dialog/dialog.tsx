'use client';

import type { ReactNode } from 'react';
import { Button } from '../button/button';
import { Modal, type ModalProps } from '../modal/modal';

export interface DialogProps extends Omit<ModalProps, 'footer' | 'size'> {
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  onConfirm: () => void;
  tone?: 'primary' | 'danger';
  loading?: boolean;
}

/**
 * Diálogo de confirmación construido sobre `Modal` sin duplicar primitiva de overlay.
 * En confirmaciones destructivas (`tone="danger"`), el foco inicial va al botón seguro (`Cancelar`).
 */
export function Dialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  tone = 'primary',
  loading = false,
  closeOnBackdrop = false,
  children,
  ...rest
}: DialogProps) {
  const isDanger = tone === 'danger';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      closeOnBackdrop={closeOnBackdrop}
      showCloseButton={false}
      footer={
        <>
          <Button
            variant="outline"
            size="sm"
            autoFocus={isDanger}
            disabled={loading}
            onClick={onClose}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={isDanger ? 'danger' : 'primary'}
            size="sm"
            autoFocus={!isDanger}
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
      {...rest}
    >
      {children}
    </Modal>
  );
}
