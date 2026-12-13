import { useCallback, useState } from 'react';
import { useToast } from 'masitasui';

export function useCopyToClipboard() {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const copy = useCallback(
    async (text: string, options?: { title?: string; description?: string }) => {
      try {
        if (!navigator.clipboard?.writeText) {
          throw new Error('Clipboard API no disponible');
        }
        await navigator.clipboard.writeText(text);
        setCopied(true);
        toast({
          tone: 'success',
          title: options?.title ?? 'Copiado al portapapeles',
          description: options?.description ?? text.slice(0, 80),
          duration: 2200,
        });
        window.setTimeout(() => setCopied(false), 1600);
        return true;
      } catch {
        toast({
          tone: 'danger',
          title: 'No se pudo copiar automáticamente',
          description:
            'Tu navegador bloqueó el acceso al portapapeles. Seleccioná y copiá el contenido manualmente.',
          duration: 3200,
        });
        return false;
      }
    },
    [toast],
  );

  return { copied, copy };
}
