import {
  Alert,
  Badge,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Grid,
  Stack,
} from 'masitasui';
import masitasConfig from '@masitasui/config';
import { CodeBlock } from '../components/CodeBlock';

export function ArchitecturePage() {
  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Badge tone="info">INGENIERÍA &amp; CONTRIBUCIÓN</Badge>
        <h1 className="docs-h1">Arquitectura, Convenciones y Contribución</h1>
        <p className="docs-lead">
          Cómo está organizado el monorepo de MasitasUI, qué reglas garantizan cero dependencias y
          cómo contribuir nuevos componentes, correcciones o mejoras de documentación.
        </p>
      </Stack>

      <CodeBlock
        label="ESTRUCTURA DEL MONOREPO"
        code={`masitasui/
├─ masitas.config.ts           # Configuración central (nombre, dominio, presets, CLI)
├─ packages/masitasui/
│  ├─ src/
│  │  ├─ core/                 # 39 componentes base
│  │  ├─ layouts/              # 7 primitivos de layout
│  │  ├─ pixel-art/            # 10 componentes Pixel Art (incluye PixelFrame)
│  │  ├─ backgrounds/          # 3 fondos programáticos
│  │  ├─ animations/           # 3 animaciones
│  │  ├─ transitions/          # 4 transiciones de sección (scroll / trigger / divider)
│  │  ├─ effects/              # 4 efectos visuales
│  │  ├─ data-viz/             # 12 gráficos y tablas de datos
│  │  ├─ lib/                  # Hooks, tokens y utilidades compartidas
│  │  └─ styles/               # tokens.css generado + Silkscreen & Quicksand (.woff2)
│  ├─ cli/                     # CLI (init, add, block, theme, update, remove, doctor, list, diff)
│  └─ test/                    # Vitest + Testing Library + vitest-axe + SSR
├─ apps/docs/                  # Web de documentación interactiva + sandbox aislado
├─ e2e/                        # Suite Playwright en navegador real
└─ scripts/                    # generate-tokens, generate-index, build-registry, prerender, validate`}
      />

      <Grid columns={2} gap={4}>
        <Card>
          <CardHeader title="Fuente única de verdad (.meta.ts)" />
          <CardBody>
            Cada componente declara sus archivos, API, playground, ejemplos y notas de accesibilidad
            en <code>&lt;name&gt;.meta.ts</code>. Desde ahí se generan automáticamente{' '}
            <code>src/index.ts</code>, el registry estático <code>/r/v1/*</code>, el catálogo de la
            web y las tablas del <code>README.md</code>.
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Reglas estrictas de calidad" />
          <CardBody>
            Prohibido importar desde el barrel interno (<code>../../index</code>), prohibido usar
            dependencias visuales externas y obligatorio envolver todo CSS en{' '}
            <code>@layer masitas</code> con soporte de <code>prefers-reduced-motion</code> y{' '}
            <code>&apos;use client&apos;</code> en componentes interactivos.
          </CardBody>
        </Card>
      </Grid>

      <Divider variant="pixel" label="GUÍA DE CONTRIBUCIÓN" />

      <Stack gap={3}>
        <h2 className="docs-h2">Cómo contribuir paso a paso</h2>
        <CodeBlock
          label="FLUJO LOCAL DE DESARROLLO"
          code={`# 1. Clonar e instalar dependencias
git clone ${masitasConfig.urls.githubWeb}.git
cd UI.MasitasIA
npm install

# 2. Levantar el entorno de desarrollo de la documentación
npm run dev

# 3. Antes de abrir un Pull Request, ejecutar la verificación completa
npm run build
npm run validate
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run verify:pack
npm run test:browser`}
        />
      </Stack>

      <Alert tone="success" title="Guía completa en CONTRIBUTING.md">
        Consultá el archivo <code>CONTRIBUTING.md</code> en la raíz del repositorio en GitHub para
        ver la plantilla de nuevos componentes, estándares de commits y criterios de revisión de
        accesibilidad.
      </Alert>
    </Stack>
  );
}
