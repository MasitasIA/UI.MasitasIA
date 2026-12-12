# @masitasia/ui

Componentes React y Next.js con identidad **pixel art**, sombras duras de bloque y CSS puro en `@layer masitas`.

Documentación y playground: https://ui.masitasia.com.ar/

## 1. Instalación selectiva con CLI (recomendado)

```bash
npx @masitasia/ui init
npx @masitasia/ui add button
npx @masitasia/ui add pixel-card pixel-background
npx @masitasia/ui list
npx @masitasia/ui diff
```

## 2. Consumo como paquete npm

```bash
npm install @masitasia/ui
```

```tsx
import '@masitasia/ui/tokens.css';
import { Button, Modal, DataTable } from '@masitasia/ui';
// O importación individual:
import { PixelCard } from '@masitasia/ui/pixel-card';
```

## Licencia

MIT © MasitasIA. Incluye fuente Silkscreen bajo SIL Open Font License 1.1 (`dist/styles/fonts/OFL.txt`).
