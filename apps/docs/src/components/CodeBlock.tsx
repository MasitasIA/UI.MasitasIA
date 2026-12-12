import { useState } from 'react';
import { Button, PixelIcon, useToast } from 'masitasui';

export function CodeBlock({
  code,
  label = 'TSX',
}: {
  code: string;
  label?: string;
}) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code.trim());
      setCopied(true);
      toast({
        tone: 'success',
        title: 'Código copiado',
        description: `${label} copiado al portapapeles.`,
        duration: 2200,
      });
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast({
        tone: 'warning',
        title: 'No se pudo copiar automáticamente',
        description: 'Seleccioná el bloque manualmente.',
      });
    }
  };

  return (
    <div className="docs-codeblock">
      <div className="docs-codeblock__bar">
        <span>{label}</span>
        <Button
          size="sm"
          variant="outline"
          leftIcon={<PixelIcon name={copied ? 'check' : 'copy'} size={13} />}
          onClick={handleCopy}
        >
          {copied ? 'Copiado' : 'Copiar'}
        </Button>
      </div>
      <pre className="docs-codeblock__pre">
        <code>{code.trim()}</code>
      </pre>
    </div>
  );
}
