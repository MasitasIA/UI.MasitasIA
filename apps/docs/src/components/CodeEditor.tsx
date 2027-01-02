import { useMemo, useRef, type KeyboardEvent } from 'react';

interface Token {
  type: 'plain' | 'comment' | 'string' | 'keyword' | 'tag' | 'var' | 'number' | 'prop';
  value: string;
}

const TSX_KEYWORDS = new Set([
  'import',
  'from',
  'export',
  'default',
  'function',
  'const',
  'let',
  'var',
  'return',
  'if',
  'else',
  'for',
  'of',
  'in',
  'switch',
  'case',
  'break',
  'true',
  'false',
  'null',
  'undefined',
  'new',
  'typeof',
  'type',
  'interface',
  'as',
]);

function tokenizeTsx(code: string): Token[] {
  const tokens: Token[] = [];
  const re =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|<\/?[A-Za-z][A-Za-z0-9._-]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][A-Za-z0-9_$]*\b)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = re.exec(code)) !== null) {
    if (match.index > lastIdx) {
      tokens.push({ type: 'plain', value: code.slice(lastIdx, match.index) });
    }
    const text = match[0];
    if (text.startsWith('//') || text.startsWith('/*')) {
      tokens.push({ type: 'comment', value: text });
    } else if (text.startsWith("'") || text.startsWith('"') || text.startsWith('`')) {
      tokens.push({ type: 'string', value: text });
    } else if (text.startsWith('<')) {
      tokens.push({ type: 'tag', value: text });
    } else if (/^\d/.test(text)) {
      tokens.push({ type: 'number', value: text });
    } else if (TSX_KEYWORDS.has(text)) {
      tokens.push({ type: 'keyword', value: text });
    } else {
      tokens.push({ type: 'plain', value: text });
    }
    lastIdx = re.lastIndex;
  }
  if (lastIdx < code.length) {
    tokens.push({ type: 'plain', value: code.slice(lastIdx) });
  }
  return tokens;
}

function tokenizeCss(code: string): Token[] {
  const tokens: Token[] = [];
  const re =
    /(\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|--[A-Za-z0-9_-]+|#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|ms|s|deg)?\b|@[a-z-]+|[.#][A-Za-z0-9_-]+)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = re.exec(code)) !== null) {
    if (match.index > lastIdx) {
      tokens.push({ type: 'plain', value: code.slice(lastIdx, match.index) });
    }
    const text = match[0];
    if (text.startsWith('/*')) {
      tokens.push({ type: 'comment', value: text });
    } else if (text.startsWith("'") || text.startsWith('"')) {
      tokens.push({ type: 'string', value: text });
    } else if (text.startsWith('--')) {
      tokens.push({ type: 'var', value: text });
    } else if (text.startsWith('#') && /^#[0-9a-fA-F]{3,8}$/.test(text)) {
      tokens.push({ type: 'number', value: text });
    } else if (text.startsWith('@')) {
      tokens.push({ type: 'keyword', value: text });
    } else if (text.startsWith('.') || text.startsWith('#')) {
      tokens.push({ type: 'tag', value: text });
    } else {
      tokens.push({ type: 'number', value: text });
    }
    lastIdx = re.lastIndex;
  }
  if (lastIdx < code.length) {
    tokens.push({ type: 'plain', value: code.slice(lastIdx) });
  }
  return tokens;
}

export function CodeEditor({
  id,
  value,
  onChange,
  language,
  ariaLabel,
}: {
  id: string;
  value: string;
  onChange: (next: string) => void;
  language: 'tsx' | 'css';
  ariaLabel: string;
}) {
  const preRef = useRef<HTMLPreElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  const tokens = useMemo(
    () => (language === 'tsx' ? tokenizeTsx(value) : tokenizeCss(value)),
    [language, value],
  );

  const lineCount = useMemo(() => Math.max(1, value.split('\n').length), [value]);

  const syncScroll = (target: HTMLTextAreaElement) => {
    if (preRef.current) {
      preRef.current.scrollTop = target.scrollTop;
      preRef.current.scrollLeft = target.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = target.scrollTop;
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const el = e.currentTarget;
    const start = el.selectionStart;
    const end = el.selectionEnd;

    if (e.shiftKey) {
      const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
      if (value.slice(lineStart, lineStart + 2) === '  ') {
        const next = value.slice(0, lineStart) + value.slice(lineStart + 2);
        onChange(next);
        requestAnimationFrame(() => {
          el.selectionStart = Math.max(lineStart, start - 2);
          el.selectionEnd = Math.max(lineStart, end - 2);
        });
      }
      return;
    }

    const next = `${value.slice(0, start)}  ${value.slice(end)}`;
    onChange(next);
    requestAnimationFrame(() => {
      el.selectionStart = start + 2;
      el.selectionEnd = start + 2;
    });
  };

  return (
    <div className="docs-code-editor">
      <div ref={gutterRef} className="docs-code-editor__gutter" aria-hidden="true">
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i + 1} className="docs-code-editor__line-num">
            {i + 1}
          </div>
        ))}
      </div>
      <div className="docs-code-editor__stack">
        <pre ref={preRef} className="docs-code-editor__highlight" aria-hidden="true">
          <code>
            {tokens.map((tok, i) =>
              tok.type === 'plain' ? (
                tok.value
              ) : (
                <span key={i} className={`docs-tok-${tok.type}`}>
                  {tok.value}
                </span>
              ),
            )}
            {value.endsWith('\n') ? ' ' : ''}
          </code>
        </pre>
        <textarea
          id={id}
          aria-label={ariaLabel}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          wrap="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={(e) => syncScroll(e.currentTarget)}
          onKeyDown={handleKeyDown}
          className="docs-code-editor__textarea docs-live__textarea"
        />
      </div>
    </div>
  );
}
