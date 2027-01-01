'use client';

import { useRef, useState } from 'react';
import { Combobox, type ComboboxOption } from '../combobox';

const INITIAL_TAGS: ComboboxOption[] = [
  { value: 'typescript', label: 'TypeScript', description: 'Tipado estático' },
  { value: 'nextjs', label: 'Next.js', description: 'SSR + App Router' },
  { value: 'cloudflare', label: 'Cloudflare Workers', description: 'Edge runtime' },
  { value: 'vitest', label: 'Vitest', description: 'Testing rápido' },
];

const REMOTE_CATALOG: ComboboxOption[] = [
  { value: 'pal-arcade', label: 'Paleta Arcade 1988', description: '16 colores vibrantes' },
  { value: 'pal-gameboy', label: 'Verde Portátil DMG', description: '4 tonos clásicos' },
  { value: 'pal-cyber', label: 'Neón Nocturno', description: 'Alto contraste oscuro' },
  { value: 'pal-warm', label: 'Crema Masitas', description: 'Tema cálido principal' },
];

export default function ComboboxAdvancedExample() {
  const [tags, setTags] = useState<string[]>(['typescript', 'nextjs']);
  const [loading, setLoading] = useState(false);
  const [remoteResults, setRemoteResults] = useState<ComboboxOption[]>(REMOTE_CATALOG);
  const [remoteValue, setRemoteValue] = useState('');
  const timerRef = useRef<number | null>(null);

  const handleRemoteSearch = (query: string) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    const q = query.trim().toLowerCase();
    if (!q) {
      setLoading(false);
      setRemoteResults(REMOTE_CATALOG);
      return;
    }
    setLoading(true);
    timerRef.current = window.setTimeout(() => {
      setRemoteResults(
        REMOTE_CATALOG.filter(
          (item) =>
            item.label.toLowerCase().includes(q) ||
            (item.description?.toLowerCase().includes(q) ?? false),
        ),
      );
      setLoading(false);
    }, 260);
  };

  return (
    <div style={{ display: 'grid', gap: 18, width: '100%', maxWidth: 420 }}>
      <div>
        <p style={{ margin: '0 0 6px', fontSize: 12, fontWeight: 600 }}>
          Múltiple + creación de etiquetas personalizadas
        </p>
        <Combobox
          multiple
          creatable
          label="Etiquetas del proyecto"
          options={INITIAL_TAGS}
          values={tags}
          onValuesChange={setTags}
          placeholder="Agregá o creá etiquetas…"
        />
      </div>

      <div>
        <p style={{ margin: '0 0 6px', fontSize: 12, fontWeight: 600 }}>
          Búsqueda asíncrona controlada
        </p>
        <Combobox
          label="Buscar paleta remota"
          options={remoteResults}
          value={remoteValue}
          onValueChange={setRemoteValue}
          onSearchChange={handleRemoteSearch}
          filterOptions={false}
          loading={loading}
          loadingMessage="Consultando catálogo…"
          emptyMessage="Ninguna paleta coincide con la consulta."
          placeholder="Escribí 'arcade', 'neón' o 'crema'…"
        />
      </div>
    </div>
  );
}
