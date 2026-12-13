import { useState } from 'react';
import { Combobox } from '../combobox';

const FRAMEWORKS = [
  { value: 'react', label: 'React 19', description: 'Biblioteca UI principal' },
  { value: 'nextjs', label: 'Next.js App Router', description: 'SSR + React Server Components' },
  { value: 'vite', label: 'Vite', description: 'Bundler ultrarrápido' },
  { value: 'remix', label: 'React Router v7', description: 'Ruteo full-stack' },
  { value: 'astro', label: 'Astro + React', description: 'Islas interactivas', disabled: true },
];

export default function ComboboxBasicExample() {
  const [selected, setSelected] = useState('react');

  return (
    <Combobox
      options={FRAMEWORKS}
      value={selected}
      onValueChange={setSelected}
      placeholder="Buscá un framework…"
      label="Framework objetivo"
    />
  );
}
