import {
  Accordion,
  AccordionItem,
  Alert,
  Badge,
  Divider,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TabList,
  TabPanel,
  Tabs,
} from 'masitasui';
import masitasConfig from '@masitasui/config';
import { CodeBlock } from '../components/CodeBlock';
import { CATALOG_ITEMS, CATALOG_VERSION } from '../generated/catalog';

export function InstallPage() {
  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Badge tone="secondary">DISTRIBUCIÓN DUAL · TYPESCRIPT PRIMERO</Badge>
          <Badge tone="primary">v{CATALOG_VERSION} · {CATALOG_ITEMS.length} COMPONENTES</Badge>
        </div>
        <h1 className="docs-h1">Guía de instalación, CLI y compatibilidad</h1>
        <p className="docs-lead">
          MasitasUI está pensada primero para <strong>TypeScript</strong> con el modelo{' '}
          <strong>CLI + Registry</strong> (código fuente editable dentro de tu proyecto) y también
          se puede consumir como <strong>paquete npm</strong> tradicional.
        </p>
      </Stack>

      <Tabs defaultValue="cli">
        <TabList aria-label="Modo de consumo">
          <Tab value="cli">1. React + Vite (CLI)</Tab>
          <Tab value="nextjs">2. Next.js (App Router)</Tab>
          <Tab value="npm">3. Paquete npm</Tab>
        </TabList>

        <TabPanel value="cli">
          <Stack gap={4}>
            <p style={{ margin: 0 }}>
              <strong>Paso 1 — Inicializá tu proyecto:</strong> detecta TypeScript automáticamente
              (modo prioritario), crea <code>masitas.json</code> e instala <code>tokens.css</code>{' '}
              junto con la fuente pixel autoalojada.
            </p>
            <CodeBlock label="TERMINAL" code={`${masitasConfig.cliCommand} init`} />

            <p style={{ margin: 0 }}>
              <strong>Paso 2 — Importá las variables una sola vez</strong> en tu entrada principal (
              <code>src/main.tsx</code>):
            </p>
            <CodeBlock label="SRC/MAIN.TSX" code="import './styles/masitas/tokens.css';" />

            <p style={{ margin: 0 }}>
              <strong>Paso 3 — Agregá componentes selectivamente:</strong> el CLI resuelve
              dependencias internas en orden topológico y reescribe las rutas relativas según tu{' '}
              <code>masitas.json</code>.
            </p>
            <CodeBlock
              label="COMANDOS DEL CLI"
              code={`${masitasConfig.cliCommand} add button
${masitasConfig.cliCommand} add pixel-card area-chart
${masitasConfig.cliCommand} list
${masitasConfig.cliCommand} add --category data-viz
${masitasConfig.cliCommand} add --all
${masitasConfig.cliCommand} diff
${masitasConfig.cliCommand} update button
${masitasConfig.cliCommand} update --all --dry-run
${masitasConfig.cliCommand} remove pixel-card
${masitasConfig.cliCommand} theme --preset arcade --px 3 --corners pixel
${masitasConfig.cliCommand} block list
${masitasConfig.cliCommand} block add dashboard-saas
${masitasConfig.cliCommand} doctor`}
            />

            <Table caption="Referencia rápida de comandos del CLI" hideCaption striped>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Comando</TableHeaderCell>
                  <TableHeaderCell>Descripción</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell><code>init</code></TableCell>
                  <TableCell>Genera <code>masitas.json</code>, instala <code>tokens.css</code> y descarga la fuente Silkscreen autoalojada.</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell><code>add &lt;items...&gt;</code></TableCell>
                  <TableCell>Instala uno o varios componentes resolviendo dependencias internas (soporta <code>--category</code> y <code>--all</code>).</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell><code>list</code></TableCell>
                  <TableCell>Muestra todos los componentes publicados en el registry filtrables por categoría (<code>-c</code>).</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell><code>diff [item]</code></TableCell>
                  <TableCell>Compara hashes locales frente a la versión instalada y la última versión disponible sin tocar archivos.</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell><code>update &lt;item|--all&gt;</code></TableCell>
                  <TableCell>Actualiza componentes protegiendo ediciones locales (soporta <code>--dry-run</code>, <code>--strategy</code> y <code>--force</code>).</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell><code>remove &lt;items...&gt;</code></TableCell>
                  <TableCell>Elimina componentes de forma segura verificando que ningún otro ítem instalado dependa de ellos.</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell><code>theme</code></TableCell>
                  <TableCell>Genera <code>tokens.override.css</code> con el preset, escala <code>--ms-px</code> y estilo de bordes elegidos sin pisar <code>tokens.css</code>.</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell><code>block list / add</code></TableCell>
                  <TableCell>Lista e instala templates completos (<code>dashboard-saas</code>, <code>login-retro</code>, <code>pricing-table</code>, <code>rpg-profile</code>) con sus dependencias.</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell><code>doctor</code></TableCell>
                  <TableCell>Diagnostica <code>masitas.json</code>, conectividad con el registry, fuentes, <code>tokens.css</code> e integridad de archivos.</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Stack>
        </TabPanel>

        <TabPanel value="nextjs">
          <Stack gap={4}>
            <p style={{ margin: 0 }}>
              Todos los componentes interactivos de MasitasUI incluyen la directiva{' '}
              <code>&apos;use client&apos;</code> y validan <code>window</code>/<code>document</code>{' '}
              para SSR en Next.js App Router.
            </p>
            <CodeBlock
              label="TERMINAL"
              code={`${masitasConfig.cliCommand} init\n${masitasConfig.cliCommand} add theme-provider button pixel-card`}
            />
            <p style={{ margin: 0 }}>
              Importá <code>tokens.css</code> una sola vez en tu layout raíz (
              <code>app/layout.tsx</code> o <code>src/app/layout.tsx</code>):
            </p>
            <CodeBlock
              label="SRC/APP/LAYOUT.TSX"
              code={`import type { ReactNode } from 'react';
import '../styles/masitas/tokens.css';
import { MasitasProvider } from '../components/masitas/theme-provider/theme-provider';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" data-theme="system">
      <body>
        <MasitasProvider>{children}</MasitasProvider>
      </body>
    </html>
  );
}`}
            />
            <Alert tone="info" title="Next.js Pages Router">
              Si usás el antiguo <strong>Pages Router</strong>, inicializá con{' '}
              <code>{masitasConfig.cliCommand} init --no-css-auto-import</code> e importá{' '}
              <code>tokens.css</code> y <code>components.css</code> en <code>pages/_app.tsx</code>{' '}
              para respetar la regla de CSS global de Next.js.
            </Alert>
          </Stack>
        </TabPanel>

        <TabPanel value="npm">
          <Stack gap={4}>
            <p style={{ margin: 0 }}>
              Si preferís consumir MasitasUI desde <code>node_modules</code> con tree shaking ESM y
              declaraciones TypeScript (<code>.d.ts</code>) incluidas:
            </p>
            <CodeBlock label="TERMINAL" code={`npm install ${masitasConfig.packageName}`} />
            <CodeBlock
              label="APP.TSX"
              code={`import '${masitasConfig.packageName}/tokens.css';
import { Button, PixelCard } from '${masitasConfig.packageName}';
// O importación individual por subruta:
import { Starfield } from '${masitasConfig.packageName}/starfield';`}
            />
          </Stack>
        </TabPanel>
      </Tabs>

      <Divider variant="pixel" label="COMPATIBILIDAD" />

      <Stack gap={3} id="compatibilidad">
        <h2 className="docs-h2">Compatibilidad de frameworks y entornos</h2>
        <p style={{ margin: 0, color: 'var(--ms-color-text-muted)' }}>
          Resumen técnico de dónde funciona MasitasUI de forma nativa y qué piezas pueden
          reutilizarse fuera del DOM web.
        </p>

        <Table caption="Matriz de compatibilidad de MasitasUI" hideCaption striped>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Entorno / Framework</TableHeaderCell>
              <TableHeaderCell>Soporte</TableHeaderCell>
              <TableHeaderCell>Detalles</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell>
                <strong>React 18 y 19</strong> (Vite, Parcel, Rsbuild)
              </TableCell>
              <TableCell>
                <Badge tone="success" variant="solid">
                  Completo
                </Badge>
              </TableCell>
              <TableCell>
                Soporte nativo vía CLI + Registry y paquete npm ESM con tree shaking.
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                <strong>Next.js</strong> (App Router 13–15+)
              </TableCell>
              <TableCell>
                <Badge tone="success" variant="solid">
                  Completo
                </Badge>
              </TableCell>
              <TableCell>
                Directiva <code>&apos;use client&apos;</code> integrada, SSR seguro y CSS por
                componente sin configuración extra.
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                <strong>Next.js</strong> (Pages Router)
              </TableCell>
              <TableCell>
                <Badge tone="info">Compatible</Badge>
              </TableCell>
              <TableCell>
                Usar <code>--no-css-auto-import</code> en <code>init</code> e importar las hojas en{' '}
                <code>_app.tsx</code>.
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                <strong>TypeScript 5+</strong>
              </TableCell>
              <TableCell>
                <Badge tone="primary" variant="solid">
                  Prioritario
                </Badge>
              </TableCell>
              <TableCell>
                Fuente original en TypeScript estricto, genéricos tipados y archivos{' '}
                <code>.d.ts</code>. JavaScript (JSX) disponible como opción con <code>--js</code>.
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                <strong>React Router 7 / Remix / Astro</strong> (islas React)
              </TableCell>
              <TableCell>
                <Badge tone="info">Compatible</Badge>
              </TableCell>
              <TableCell>
                Funciona con cualquier bundler moderno que procese React y CSS estándar.
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                <strong>React Native / Expo (Nativo)</strong>
              </TableCell>
              <TableCell>
                <Badge tone="warning">Parcial (tokens y utilidades)</Badge>
              </TableCell>
              <TableCell>
                Los componentes UI dependen de HTML semántico (<code>&lt;dialog&gt;</code>,{' '}
                <code>&lt;details&gt;</code>), CSS <code>@layer</code> y Canvas web, por lo que no
                corren en vistas nativas iOS/Android. Sí podés reutilizar{' '}
                <code>design-tokens.ts</code> y <code>pixel-matrix.ts</code> (junto a{' '}
                <code>react-native-svg</code>), y los componentes web funcionan en{' '}
                <strong>Expo Web / React Native Web</strong>.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Stack>

      <Divider variant="dashed" label="CONVIVENCIA CON TAILWIND CSS V4" />

      <Stack gap={3}>
        <p className="docs-lead">
          MasitasUI encapsula todos sus estilos en <code>@layer masitas</code>. Si usás{' '}
          <strong>Tailwind CSS v4</strong>, solo tenés que declarar el orden de capas al inicio de
          tu hoja global para que las utilidades de Tailwind (<code>p-4</code>,{' '}
          <code>w-full</code>, <code>mt-6</code>) siempre ganen sin conflictos ni{' '}
          <code>!important</code>:
        </p>
        <CodeBlock
          label="APP.CSS (TAILWIND V4 + MASITASUI)"
          code={`/* 1. Declarar el orden de capas: theme/base -> masitas -> components -> utilities */
@layer theme, base, masitas, components, utilities;

/* 2. Importar Tailwind v4 y los tokens de MasitasUI */
@import "tailwindcss";
@import "@masitasia/ui/tokens.css";
/* Si usás el CLI: @import "./styles/masitas/tokens.css"; */

/* 3. Tus overrides opcionales (de /temas o CLI masitasui theme) */
/* @import "./styles/masitas/tokens.override.css"; */`}
        />
      </Stack>

      <Divider variant="dashed" label="CONFIGURACIÓN MASITAS.JSON" />

      <CodeBlock
        label={masitasConfig.cli.configFile.toUpperCase()}
        code={JSON.stringify(
          {
            language: masitasConfig.cli.defaultLanguage,
            paths: {
              components: `src/${masitasConfig.cli.defaultPaths.components}`,
              lib: `src/${masitasConfig.cli.defaultPaths.lib}`,
              styles: `src/${masitasConfig.cli.defaultPaths.styles}`,
            },
            css: {
              autoImport: masitasConfig.cli.autoImportCss,
            },
            registry: masitasConfig.urls.registry,
          },
          null,
          2,
        )}
      />

      <Accordion>
        <AccordionItem title="¿Qué pasa si uso JavaScript sin TypeScript?" open>
          TypeScript es la opción principal, pero si tu proyecto no tiene <code>tsconfig.json</code>{' '}
          (o pasás <code>--js</code> en <code>init</code>), el CLI descarga automáticamente la
          variante JSX pre-formateada con Prettier de cada componente y utilidad.
        </AccordionItem>
        <AccordionItem title="¿Cómo concentro todo el CSS en un único archivo?">
          Inicializá con <code>{masitasConfig.cliCommand} init --no-css-auto-import</code> (o poné{' '}
          <code>&quot;autoImport&quot;: false</code> en <code>masitas.json</code>). El CLI quitará
          los imports locales de CSS en los componentes y agregará cada hoja a{' '}
          <code>styles/masitas/components.css</code>.
        </AccordionItem>
        <AccordionItem title="¿Cómo verifico actualizaciones sin perder mis cambios?">
          Ejecutá <code>{masitasConfig.cliCommand} diff</code>: compara el hash de tus archivos en disco contra
          la versión instalada y contra la última versión publicada en el registry.
        </AccordionItem>
        <AccordionItem title="¿Qué requisitos de Node.js y navegadores tiene?">
          El paquete <code>{masitasConfig.packageName}</code> requiere <strong>React ≥ 18</strong>,{' '}
          <strong>Node.js ≥ 18.17</strong> (recomendado Node 20/22 LTS para el CLI) y funciona en
          todos los navegadores modernos con degradación progresiva automática para{' '}
          <code>light-dark()</code>, <code>@layer</code> y <code>&lt;dialog&gt;</code>.
        </AccordionItem>
      </Accordion>

      <Alert tone="success" title="Versionado inmutable del registry">
        Podés fijar cualquier versión histórica publicada (por ejemplo <code>0.1.0</code>,{' '}
        <code>0.2.0</code>, <code>0.3.0</code> o <code>{CATALOG_VERSION}</code>) pasando{' '}
        <code>--version {CATALOG_VERSION}</code> a los comandos del CLI para builds 100%
        reproducibles.
      </Alert>
    </Stack>
  );
}
