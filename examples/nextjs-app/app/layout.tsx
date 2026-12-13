import type { ReactNode } from 'react';
import '@masitasia/ui/tokens.css';

export const metadata = {
  title: 'MasitasUI + Next.js App Router',
  description: 'Verificación de integración SSR e hidratación de MasitasUI en Next.js',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" data-theme="system">
      <body>{children}</body>
    </html>
  );
}
