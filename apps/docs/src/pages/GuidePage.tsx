import { Link } from 'react-router-dom';
import { Alert, Badge, Card, CardBody, CardHeader, Divider, Grid, Stack } from 'masitasui';
import masitasConfig from '@masitasui/config';
import { CodeBlock } from '../components/CodeBlock';

export function GuidePage() {
  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Badge tone="primary">GUÍA DE USO</Badge>
        <h1 className="docs-h1">Patrones y buenas prácticas</h1>
        <p className="docs-lead">
          Cómo componer formularios accesibles, estados controlados y no controlados, overlays con
          portales, Next.js App Router (SSR) y blocks completos con MasitasUI.
        </p>
      </Stack>

      <Stack gap={3}>
        <h2 className="docs-h2">1. Proveedor raíz y configuración inicial</h2>
        <p style={{ margin: 0 }}>
          Envolvé tu aplicación una sola vez con <code>&lt;MasitasProvider&gt;</code> (y{' '}
          <code>&lt;ToastProvider&gt;</code> si vas a disparar notificaciones). Importá{' '}
          <code>tokens.css</code> antes de los estilos de tu app.
        </p>
        <CodeBlock
          label="MAIN.TSX"
          code={`import '${masitasConfig.packageName}/tokens.css';
import { MasitasProvider, ToastProvider, createTheme } from '${masitasConfig.packageName}';

const brandTheme = createTheme({
  colors: { primary: ['#c92a4b', '#ff5c7a'] },
  px: 2,
});

export function AppRoot({ children }: { children: React.ReactNode }) {
  return (
    <MasitasProvider defaultTheme="system" defaultCorners="pixel" customTheme={brandTheme}>
      <ToastProvider position="bottom-right">{children}</ToastProvider>
    </MasitasProvider>
  );
}`}
        />
      </Stack>

      <Stack gap={3}>
        <h2 className="docs-h2">2. Componentes controlados vs. no controlados</h2>
        <p style={{ margin: 0 }}>
          Los componentes interactivos como <code>Tabs</code>, <code>Slider</code>,{' '}
          <code>Combobox</code>, <code>DatePicker</code> y <code>RadioGroup</code> usan{' '}
          <code>useControllableState</code>: podés pasarles <code>defaultValue</code> para que
          gestionen su propio estado o <code>value</code> + <code>onValueChange</code> para
          controlarlos desde React o tu librería de formularios.
        </p>
        <CodeBlock
          label="PATRÓN CONTROLADO"
          code={`import { useState } from 'react';
import { Tabs, TabList, Tab, TabPanel } from '${masitasConfig.packageName}';

export function BillingTabs() {
  const [tab, setTab] = useState('monthly');
  return (
    <Tabs value={tab} onValueChange={setTab}>
      <TabList aria-label="Frecuencia de cobro">
        <Tab value="monthly">Mensual</Tab>
        <Tab value="yearly">Anual (-20%)</Tab>
      </TabList>
      <TabPanel value="monthly">Cobro mes a mes.</TabPanel>
      <TabPanel value="yearly">Ahorro anual garantizado.</TabPanel>
    </Tabs>
  );
}`}
        />
      </Stack>

      <Stack gap={3}>
        <h2 className="docs-h2">3. Composición de formularios con FormField</h2>
        <p style={{ margin: 0 }}>
          <code>&lt;FormField&gt;</code> propaga automáticamente <code>id</code>,{' '}
          <code>invalid</code>, <code>disabled</code>, <code>required</code> y{' '}
          <code>aria-describedby</code> por contexto a <code>Input</code>, <code>Textarea</code>,{' '}
          <code>Select</code>, <code>Combobox</code> y <code>DatePicker</code>.
        </p>
        <CodeBlock
          label="FORMULARIO ACCESIBLE"
          code={`import { FormField, Input, Button, Stack } from '${masitasConfig.packageName}';

export function SignupField({ error }: { error?: string }) {
  return (
    <Stack gap={3}>
      <FormField
        label="Correo de trabajo"
        hint="Usalo para recibir alertas del workspace."
        error={error}
        required
      >
        <Input type="email" placeholder="dev@masitasia.com.ar" />
      </FormField>
      <Button type="submit">Continuar</Button>
    </Stack>
  );
}`}
        />
      </Stack>

      <Divider variant="pixel" label="ARQUITECTURA DE PANTALLAS" />

      <Grid columns={2} gap={4}>
        <Card>
          <CardHeader title="SSR y Next.js App Router" />
          <CardBody>
            Todos los componentes interactivos incluyen la directiva <code>&apos;use client&apos;</code>{' '}
            en su cabecera y protegen accesos a <code>window</code>/<code>document</code> para
            evitar <em>hydration mismatches</em>. Los componentes puramente presentacionales pueden
            combinarse sin fricción con Server Components.
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Blocks completos con el CLI" />
          <CardBody>
            En lugar de armar pantallas desde cero, podés instalar cualquiera de los 8 blocks SaaS,
            E-commerce o RPG con <code>{masitasConfig.cliCommand} block add</code>.{' '}
            <Link to="/ejemplos">Explorar la galería de ejemplos y blocks →</Link>
          </CardBody>
        </Card>
      </Grid>

      <Alert tone="info" title="Eventos y callbacks">
        Los controles que envuelven elementos HTML nativos (<code>Input</code>, <code>Select</code>,{' '}
        <code>Textarea</code>, <code>Checkbox</code>, <code>Switch</code>) conservan{' '}
        <code>onChange</code> estándar de React. Los controles compuestos exponen{' '}
        <code>onValueChange</code>, <code>onPageChange</code>, <code>onClose</code> o{' '}
        <code>onInvalid</code> con firmas estrictas en TypeScript.
      </Alert>
    </Stack>
  );
}
