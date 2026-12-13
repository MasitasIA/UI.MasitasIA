import { Button, PixelIcon } from 'masitasui';
import { useCopyToClipboard } from '../lib/useCopyToClipboard';

export function CodeBlock({
  code,
  label = 'TSX',
}: {
  code: string;
  label?: string;
}) {
  const { copied, copy } = useCopyToClipboard();

  const handleCopy = () => {
    void copy(code.trim(), {
      title: 'Código copiado',
      description: `${label} copiado al portapapeles.`,
    });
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
