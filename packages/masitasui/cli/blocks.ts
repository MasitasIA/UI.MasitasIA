export interface CliBlockDefinition {
  name: string;
  title: string;
  category: string;
  description: string;
  components: readonly string[];
  fileBaseName: string;
  renderSource: (language: 'tsx' | 'jsx') => string;
}

export const CLI_BLOCKS: readonly CliBlockDefinition[] = [
  {
    name: 'dashboard-saas',
    title: 'Dashboard SaaS',
    category: 'SaaS',
    description: 'Panel de métricas con StatCards, gráfico AreaChart multi-serie y tarjeta de actividad.',
    components: ['stat-card', 'area-chart', 'card', 'badge', 'button', 'grid', 'stack'],
    fileBaseName: 'DashboardSaasBlock',
    renderSource: () => `'use client';

import { AreaChart } from '../area-chart/area-chart';
import { Badge } from '../badge/badge';
import { Button } from '../button/button';
import { Card, CardBody, CardHeader } from '../card/card';
import { Grid } from '../grid/grid';
import { Stack } from '../stack/stack';
import { StatCard } from '../stat-card/stat-card';

export function DashboardSaasBlock() {
  return (
    <Stack gap={5}>
      <Grid columns={3} gap={4}>
        <StatCard label="USUARIOS ACTIVOS" value="4,280" delta="+14.2%" trend="up" hint="Últimos 30 días" />
        <StatCard label="CONVERSIÓN" value="6.8%" delta="+1.1%" trend="up" hint="Checkout v2" />
        <StatCard label="LATENCIA P95" value="42 ms" delta="-8 ms" trend="up" hint="Edge Workers" />
      </Grid>

      <Card>
        <CardHeader
          title="Actividad de instalaciones"
          subtitle="Comparativa semanal entre CLI y paquete npm"
          action={<Badge tone="primary">En vivo</Badge>}
        />
        <CardBody>
          <Stack gap={4}>
            <AreaChart
              stacked
              labels={['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']}
              series={[
                { id: 'cli', label: 'CLI + Registry', data: [48, 62, 74, 88, 104, 120] },
                { id: 'npm', label: 'Paquete npm', data: [22, 29, 31, 40, 46, 55] },
              ]}
            />
            <div>
              <Button size="sm" variant="outline">
                Exportar reporte CSV
              </Button>
            </div>
          </Stack>
        </CardBody>
      </Card>
    </Stack>
  );
}
`,
  },
  {
    name: 'login-retro',
    title: 'Login Retro',
    category: 'Auth',
    description: 'Formulario de inicio de sesión accesible con validación, FormField, Input, Checkbox y Alert.',
    components: ['card', 'form-field', 'input', 'checkbox', 'button', 'alert', 'stack'],
    fileBaseName: 'LoginRetroBlock',
    renderSource: (lang) => `'use client';

import { useState${lang === 'tsx' ? ', type FormEvent' : ''} } from 'react';
import { Alert } from '../alert/alert';
import { Button } from '../button/button';
import { Card, CardBody, CardHeader } from '../card/card';
import { Checkbox } from '../checkbox/checkbox';
import { FormField } from '../form-field/form-field';
import { Input } from '../input/input';
import { Stack } from '../stack/stack';

export function LoginRetroBlock() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState${lang === 'tsx' ? '<string | null>' : ''}(null);

  const handleSubmit = (e${lang === 'tsx' ? ': FormEvent<HTMLFormElement>' : ''}) => {
    e.preventDefault();
    if (!email.includes('@') || password.length < 6) {
      setError('Ingresá un correo válido y una contraseña de al menos 6 caracteres.');
      return;
    }
    setError(null);
  };

  return (
    <Card style={{ maxWidth: 420, width: '100%' }}>
      <CardHeader title="Iniciar sesión" subtitle="Accedé a tu panel de MasitasUI" />
      <CardBody>
        <form onSubmit={handleSubmit}>
          <Stack gap={4}>
            {error && (
              <Alert tone="danger" title="Revisá tus datos">
                {error}
              </Alert>
            )}
            <FormField label="Correo electrónico" required>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jugador@masitasia.com.ar"
              />
            </FormField>
            <FormField label="Contraseña" required>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </FormField>
            <Checkbox
              label="Mantener sesión iniciada"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <Button type="submit" fullWidth>
              Entrar al sistema
            </Button>
          </Stack>
        </form>
      </CardBody>
    </Card>
  );
}
`,
  },
  {
    name: 'pricing-table',
    title: 'Tabla de Precios',
    category: 'Marketing',
    description: 'Comparativa de 3 planes con badges, divisores pixelados y llamadas a la acción.',
    components: ['card', 'badge', 'button', 'divider', 'grid', 'stack'],
    fileBaseName: 'PricingTableBlock',
    renderSource: () => `import { Badge } from '../badge/badge';
import { Button } from '../button/button';
import { Card, CardBody, CardHeader } from '../card/card';
import { Divider } from '../divider/divider';
import { Grid } from '../grid/grid';
import { Stack } from '../stack/stack';

const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: '$0',
    badge: 'Open Source',
    features: ['82 componentes Pixel Art', 'CLI + Registry ilimitado', 'Licencia MIT'],
    variant: 'outline',
  },
  {
    id: 'pro',
    name: 'Pro Studio',
    price: '$19/mes',
    badge: 'Popular',
    features: ['Blocks y templates premium', 'Presets de tema compartidos', 'Soporte prioritario'],
    variant: 'primary',
  },
  {
    id: 'team',
    name: 'Enterprise',
    price: '$59/mes',
    badge: 'Equipos',
    features: ['Registry privado corporativo', 'Auditoría WCAG 2.2 AA', 'SLA dedicado'],
    variant: 'secondary',
  },
];

export function PricingTableBlock() {
  return (
    <Grid columns={3} gap={4}>
      {PLANS.map((plan) => (
        <Card key={plan.id}>
          <CardHeader
            title={plan.name}
            subtitle={plan.price}
            action={<Badge tone={plan.id === 'pro' ? 'primary' : 'neutral'}>{plan.badge}</Badge>}
          />
          <CardBody>
            <Stack gap={3}>
              <Divider variant="dashed" />
              <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6, fontSize: 13 }}>
                {plan.features.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
              <Button
                fullWidth
                variant={plan.id === 'pro' ? 'primary' : plan.id === 'team' ? 'secondary' : 'outline'}
              >
                Elegir {plan.name}
              </Button>
            </Stack>
          </CardBody>
        </Card>
      ))}
    </Grid>
  );
}
`,
  },
  {
    name: 'rpg-profile',
    title: 'Perfil RPG',
    category: 'Pixel Art',
    description: 'Ficha completa de personaje combinando PixelCard, PixelAvatar, HealthBar, RadarChart y PixelInventory.',
    components: ['pixel-card', 'pixel-avatar', 'health-bar', 'radar-chart', 'pixel-inventory', 'grid', 'stack'],
    fileBaseName: 'RpgProfileBlock',
    renderSource: () => `'use client';

import { Grid } from '../grid/grid';
import { HealthBar } from '../health-bar/health-bar';
import { PixelAvatar } from '../pixel-avatar/pixel-avatar';
import { PixelCard } from '../pixel-card/pixel-card';
import { PixelInventory } from '../pixel-inventory/pixel-inventory';
import { RadarChart } from '../radar-chart/radar-chart';
import { Stack } from '../stack/stack';

export function RpgProfileBlock() {
  return (
    <Grid columns={2} gap={4}>
      <Stack gap={4}>
        <PixelCard
          rarity="legendary"
          badge="NV. 42"
          title="Capitana Pixel"
          subtitle="Arquitecta Frontend · Gremio MasitasIA"
          artwork={<PixelAvatar seed="capitana-pixel" size={64} />}
          footer={<HealthBar value={4} max={5} variant="hearts" label="Energía" />}
        />
        <PixelInventory
          slots={4}
          columns={4}
          title="EQUIPO RÁPIDO"
          items={[
            { id: '1', name: 'Poción', rarity: 'common', icon: 'heart', quantity: 3 },
            { id: '2', name: 'Gema', rarity: 'rare', icon: 'star', quantity: 2 },
            { id: '3', name: 'Reliquia', rarity: 'legendary', icon: 'sparkles' },
          ]}
        />
      </Stack>

      <RadarChart
        label="Atributos de Capitana Pixel"
        axes={['ATQ', 'DEF', 'VEL', 'MAG', 'SUERTE']}
        max={100}
        series={[{ id: 'hero', label: 'Capitana Pixel', values: [84, 78, 92, 88, 70] }]}
      />
    </Grid>
  );
}
`,
  },
  {
    name: 'ecommerce-product',
    title: 'Ficha de Producto E-commerce',
    category: 'E-commerce',
    description:
      'Página de detalle de producto con variantes de color/talla, control de cantidad, carrito y pestañas de especificaciones.',
    components: ['card', 'badge', 'button', 'divider', 'tabs', 'alert', 'grid', 'flex', 'stack', 'pixel-frame', 'pixel-icon'],
    fileBaseName: 'EcommerceProductBlock',
    renderSource: (lang) => `'use client';

import { useState } from 'react';
import { Alert } from '../alert/alert';
import { Badge } from '../badge/badge';
import { Button } from '../button/button';
import { Card, CardBody, CardHeader } from '../card/card';
import { Divider } from '../divider/divider';
import { Flex } from '../flex/flex';
import { Grid } from '../grid/grid';
import { PixelFrame } from '../pixel-frame/pixel-frame';
import { PixelIcon } from '../pixel-icon/pixel-icon';
import { Stack } from '../stack/stack';
import { Tab, TabList, TabPanel, Tabs } from '../tabs/tabs';

const SIZES = ['S', 'M', 'L', 'XL']${lang === 'tsx' ? ' as const' : ''};
const COLORS = [
  { id: 'frutilla', label: 'Frutilla', tone: 'primary' },
  { id: 'dulce', label: 'Dulce', tone: 'secondary' },
  { id: 'menta', label: 'Menta', tone: 'accent' },
]${lang === 'tsx' ? ' as const' : ''};

export function EcommerceProductBlock() {
  const [size, setSize] = useState${lang === 'tsx' ? '<string>' : ''}('M');
  const [color, setColor] = useState${lang === 'tsx' ? '<string>' : ''}('frutilla');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const unitPrice = 48;

  return (
    <Card>
      <CardBody>
        <Grid columns={2} gap={5}>
          <Stack gap={3}>
            <PixelFrame
              corners="pixel-lg"
              borderStyle="double"
              tone={color === 'frutilla' ? 'primary' : color === 'dulce' ? 'secondary' : 'accent'}
              style={{ minHeight: 220, display: 'grid', placeItems: 'center' }}
            >
              <Stack gap={2} align="center">
                <PixelIcon name="star" size={48} />
                <Badge tone="neutral">EDICIÓN PIXEL 2027</Badge>
              </Stack>
            </PixelFrame>
            <Flex gap={2} wrap="wrap">
              <Badge tone="success">En stock (14 u.)</Badge>
              <Badge tone="info">Envío 24hs</Badge>
              <Badge tone="secondary">4.9 ★ (128 reseñas)</Badge>
            </Flex>
          </Stack>

          <Stack gap={4}>
            <Stack gap={1}>
              <Badge tone="primary">NUEVO LANZAMIENTO</Badge>
              <h2 style={{ margin: 0, fontFamily: 'var(--ms-font-display)', fontSize: 20 }}>
                Buzo Arcade Masitas Pro
              </h2>
              <strong style={{ fontFamily: 'var(--ms-font-display)', fontSize: 22 }}>
                \${unitPrice * qty} USD
              </strong>
            </Stack>

            <Stack gap={2}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>Color: {color}</span>
              <Flex gap={2} wrap="wrap">
                {COLORS.map((c) => (
                  <Button
                    key={c.id}
                    size="sm"
                    variant={color === c.id ? c.tone : 'outline'}
                    onClick={() => setColor(c.id)}
                  >
                    {c.label}
                  </Button>
                ))}
              </Flex>
            </Stack>

            <Stack gap={2}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>Talle: {size}</span>
              <Flex gap={2} wrap="wrap">
                {SIZES.map((s) => (
                  <Button
                    key={s}
                    size="sm"
                    variant={size === s ? 'primary' : 'outline'}
                    onClick={() => setSize(s)}
                  >
                    {s}
                  </Button>
                ))}
              </Flex>
            </Stack>

            <Flex gap={2} align="center" wrap="wrap">
              <Button size="sm" variant="outline" onClick={() => setQty((n) => Math.max(1, n - 1))}>
                −
              </Button>
              <strong style={{ minWidth: 28, textAlign: 'center' }}>{qty}</strong>
              <Button size="sm" variant="outline" onClick={() => setQty((n) => Math.min(10, n + 1))}>
                +
              </Button>
              <Button
                variant="primary"
                onClick={() => setAdded(true)}
                leftIcon={<PixelIcon name="plus" size={14} />}
              >
                Agregar al carrito
              </Button>
            </Flex>

            {added && (
              <Alert tone="success" title="Agregado al carrito" onDismiss={() => setAdded(false)}>
                {qty}× Buzo Arcade ({color}, talle {size}) — Total \${unitPrice * qty} USD.
              </Alert>
            )}

            <Divider variant="dashed" />

            <Tabs defaultValue="specs">
              <TabList aria-label="Detalles del producto">
                <Tab value="specs">Especificaciones</Tab>
                <Tab value="shipping">Envío y devoluciones</Tab>
              </TabList>
              <TabPanel value="specs">
                <p style={{ margin: 0, fontSize: 13 }}>
                  Algodón peinado 320 g/m², bordado pixel art en alta densidad y costuras reforzadas.
                </p>
              </TabPanel>
              <TabPanel value="shipping">
                <p style={{ margin: 0, fontSize: 13 }}>
                  Despacho en 24 horas hábiles con seguimiento y cambio sin cargo durante 30 días.
                </p>
              </TabPanel>
            </Tabs>
          </Stack>
        </Grid>
      </CardBody>
    </Card>
  );
}
`,
  },
  {
    name: 'ecommerce-checkout',
    title: 'Checkout y Carrito E-commerce',
    category: 'E-commerce',
    description:
      'Flujo de compra con Stepper, resumen de pedido, validación de cupón de descuento y formulario de envío.',
    components: ['card', 'stepper', 'form-field', 'input', 'select', 'radio', 'button', 'badge', 'divider', 'alert', 'grid', 'flex', 'stack'],
    fileBaseName: 'EcommerceCheckoutBlock',
    renderSource: (lang) => `'use client';

import { useState${lang === 'tsx' ? ', type FormEvent' : ''} } from 'react';
import { Alert } from '../alert/alert';
import { Badge } from '../badge/badge';
import { Button } from '../button/button';
import { Card, CardBody, CardHeader } from '../card/card';
import { Divider } from '../divider/divider';
import { Flex } from '../flex/flex';
import { FormField } from '../form-field/form-field';
import { Grid } from '../grid/grid';
import { Input } from '../input/input';
import { Radio, RadioGroup } from '../radio/radio';
import { Select } from '../select/select';
import { Stack } from '../stack/stack';
import { Stepper } from '../stepper/stepper';

export function EcommerceCheckoutBlock() {
  const [step, setStep] = useState(0);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [shipping, setShipping] = useState('standard');
  const [confirmed, setConfirmed] = useState(false);

  const subtotal = 96;
  const shippingCost = shipping === 'express' ? 12 : 0;
  const total = Math.max(0, subtotal - discount + shippingCost);

  const applyCoupon = () => {
    if (coupon.trim().toUpperCase() === 'MASITA10') {
      setDiscount(10);
    } else {
      setDiscount(0);
    }
  };

  const handleSubmit = (e${lang === 'tsx' ? ': FormEvent<HTMLFormElement>' : ''}) => {
    e.preventDefault();
    setStep(2);
    setConfirmed(true);
  };

  return (
    <Stack gap={4}>
      <Stepper
        activeStep={step}
        steps={[
          { id: 'shipping', title: 'Envío', description: 'Dirección y modalidad' },
          { id: 'payment', title: 'Pago', description: 'Datos de cobro' },
          { id: 'done', title: 'Confirmación', description: 'Pedido listo' },
        ]}
      />

      <Grid columns={2} gap={4}>
        <Card>
          <CardHeader title="Datos de envío y pago" subtitle="Usá el cupón MASITA10 para probar el descuento" />
          <CardBody>
            <form onSubmit={handleSubmit}>
              <Stack gap={3}>
                <FormField label="Nombre completo" required>
                  <Input placeholder="Ada Lovelace" required />
                </FormField>
                <FormField label="Dirección de entrega" required>
                  <Input placeholder="Av. Pixel 1024, Piso 3" required />
                </FormField>
                <FormField label="País / Región">
                  <Select
                    defaultValue="ar"
                    options={[
                      { value: 'ar', label: 'Argentina' },
                      { value: 'es', label: 'España' },
                      { value: 'mx', label: 'México' },
                    ]}
                  />
                </FormField>
                <RadioGroup
                  name="shipping-method"
                  value={shipping}
                  onValueChange={setShipping}
                >
                  <Radio value="standard" label="Envío estándar (Gratis · 3-5 días)" />
                  <Radio value="express" label="Envío express (+$12 USD · 24hs)" />
                </RadioGroup>
                <Button type="submit" fullWidth>
                  Confirmar pedido (\${total} USD)
                </Button>
              </Stack>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Resumen del carrito" action={<Badge tone="primary">2 ítems</Badge>} />
          <CardBody>
            <Stack gap={3}>
              <Flex justify="between">
                <span>2× Buzo Arcade Masitas Pro</span>
                <strong>$96 USD</strong>
              </Flex>
              <Flex justify="between">
                <span>Envío ({shipping})</span>
                <strong>{shippingCost === 0 ? 'Gratis' : \`+$\${shippingCost} USD\`}</strong>
              </Flex>
              {discount > 0 && (
                <Flex justify="between">
                  <span>Cupón MASITA10</span>
                  <Badge tone="success">−\${discount} USD</Badge>
                </Flex>
              )}
              <Divider variant="dashed" />
              <Flex justify="between">
                <strong style={{ fontFamily: 'var(--ms-font-display)' }}>TOTAL</strong>
                <strong style={{ fontFamily: 'var(--ms-font-display)', fontSize: 18 }}>
                  \${total} USD
                </strong>
              </Flex>
              <Flex gap={2}>
                <Input
                  size="sm"
                  aria-label="Código de cupón"
                  placeholder="Cupón (MASITA10)"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                />
                <Button size="sm" variant="outline" onClick={applyCoupon}>
                  Aplicar
                </Button>
              </Flex>
              {confirmed && (
                <Alert tone="success" title="¡Pedido confirmado!">
                  Enviamos el comprobante a tu correo. Total abonado: \${total} USD.
                </Alert>
              )}
            </Stack>
          </CardBody>
        </Card>
      </Grid>
    </Stack>
  );
}
`,
  },
  {
    name: 'saas-settings',
    title: 'Panel de Configuración SaaS',
    category: 'SaaS',
    description:
      'Pantalla de preferencias SaaS con Tabs, Switches, Select, FormField y Dialog de confirmación para zona de peligro.',
    components: ['card', 'tabs', 'form-field', 'input', 'select', 'switch', 'button', 'dialog', 'alert', 'divider', 'stack', 'flex'],
    fileBaseName: 'SaasSettingsBlock',
    renderSource: () => `'use client';

import { useState } from 'react';
import { Alert } from '../alert/alert';
import { Button } from '../button/button';
import { Card, CardBody, CardHeader } from '../card/card';
import { Dialog } from '../dialog/dialog';
import { Divider } from '../divider/divider';
import { Flex } from '../flex/flex';
import { FormField } from '../form-field/form-field';
import { Input } from '../input/input';
import { Select } from '../select/select';
import { Stack } from '../stack/stack';
import { Switch } from '../switch/switch';
import { Tab, TabList, TabPanel, Tabs } from '../tabs/tabs';

export function SaasSettingsBlock() {
  const [workspace, setWorkspace] = useState('Masitas Studio');
  const [region, setRegion] = useState('sa-east-1');
  const [alertsEmail, setAlertsEmail] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [saved, setSaved] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <Card>
      <CardHeader
        title="Configuración del espacio de trabajo"
        subtitle="Administrá datos generales, notificaciones y seguridad"
      />
      <CardBody>
        <Tabs defaultValue="general">
          <TabList aria-label="Secciones de configuración">
            <Tab value="general">General</Tab>
            <Tab value="notifications">Notificaciones</Tab>
            <Tab value="danger">Zona de peligro</Tab>
          </TabList>

          <TabPanel value="general">
            <Stack gap={3} style={{ marginTop: 12 }}>
              <FormField label="Nombre del workspace" required>
                <Input value={workspace} onChange={(e) => setWorkspace(e.target.value)} />
              </FormField>
              <FormField label="Región de despliegue">
                <Select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  options={[
                    { value: 'sa-east-1', label: 'Sudamérica (São Paulo)' },
                    { value: 'us-east-1', label: 'EE. UU. Este (Virginia)' },
                    { value: 'eu-west-1', label: 'Europa Oeste (Dublín)' },
                  ]}
                />
              </FormField>
              <Flex gap={2}>
                <Button size="sm" onClick={() => setSaved(true)}>
                  Guardar cambios
                </Button>
              </Flex>
              {saved && (
                <Alert tone="success" title="Preferencias guardadas" onDismiss={() => setSaved(false)}>
                  Workspace &ldquo;{workspace}&rdquo; actualizado en {region}.
                </Alert>
              )}
            </Stack>
          </TabPanel>

          <TabPanel value="notifications">
            <Stack gap={3} style={{ marginTop: 12 }}>
              <Switch
                label="Alertas críticas por correo (caídas o límites de cuota)"
                checked={alertsEmail}
                onChange={(e) => setAlertsEmail(e.target.checked)}
              />
              <Switch
                label="Resumen semanal de métricas de uso"
                checked={weeklyDigest}
                onChange={(e) => setWeeklyDigest(e.target.checked)}
              />
            </Stack>
          </TabPanel>

          <TabPanel value="danger">
            <Stack gap={3} style={{ marginTop: 12 }}>
              <Alert tone="danger" title="Acción irreversible">
                Eliminar el workspace borrará permanentemente sus proyectos, claves API y registros.
              </Alert>
              <Divider variant="dashed" />
              <div>
                <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
                  Eliminar workspace
                </Button>
              </div>
              <Dialog
                open={deleteOpen}
                onClose={() => setDeleteOpen(false)}
                tone="danger"
                title="¿Eliminar workspace?"
                description="Esta acción no se puede deshacer."
                confirmLabel="Sí, eliminar"
                cancelLabel="Cancelar"
                onConfirm={() => setDeleteOpen(false)}
              />
            </Stack>
          </TabPanel>
        </Tabs>
      </CardBody>
    </Card>
  );
}
`,
  },
  {
    name: 'saas-crm-table',
    title: 'Panel CRM / Pedidos SaaS',
    category: 'SaaS',
    description:
      'Gestión de clientes y suscripciones con KPIs StatCard, filtros combinados, DataTable ordenable y Drawer de detalle.',
    components: ['stat-card', 'data-table', 'input', 'select', 'badge', 'button', 'drawer', 'grid', 'flex', 'stack'],
    fileBaseName: 'SaasCrmTableBlock',
    renderSource: (lang) => `'use client';

import { useMemo, useState } from 'react';
import { Badge } from '../badge/badge';
import { Button } from '../button/button';
import { DataTable${lang === 'tsx' ? ', type DataTableColumn' : ''} } from '../data-table/data-table';
import { Drawer } from '../drawer/drawer';
import { Flex } from '../flex/flex';
import { Grid } from '../grid/grid';
import { Input } from '../input/input';
import { Select } from '../select/select';
import { Stack } from '../stack/stack';
import { StatCard } from '../stat-card/stat-card';

${lang === 'tsx' ? `interface CustomerRow {
  id: string;
  company: string;
  plan: 'Starter' | 'Pro' | 'Enterprise';
  status: 'Activo' | 'Prueba' | 'Pausado';
  mrr: number;
}

` : ''}const CUSTOMERS${lang === 'tsx' ? ': CustomerRow[]' : ''} = [
  { id: 'CUS-101', company: 'PixelCraft Labs', plan: 'Enterprise', status: 'Activo', mrr: 590 },
  { id: 'CUS-102', company: 'NubeSur Commerce', plan: 'Pro', status: 'Activo', mrr: 190 },
  { id: 'CUS-103', company: 'Estudio 8-Bit', plan: 'Starter', status: 'Prueba', mrr: 0 },
  { id: 'CUS-104', company: 'Mercado Retro', plan: 'Pro', status: 'Pausado', mrr: 190 },
];

export function SaasCrmTableBlock() {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState${lang === 'tsx' ? '<CustomerRow | null>' : ''}(null);

  const filtered = useMemo(() => {
    return CUSTOMERS.filter((row) => {
      if (statusFilter !== 'all' && row.status !== statusFilter) return false;
      return row.company.toLowerCase().includes(query.trim().toLowerCase());
    });
  }, [query, statusFilter]);

  const columns${lang === 'tsx' ? ': DataTableColumn<CustomerRow>[]' : ''} = [
    { key: 'id', header: 'ID', sortable: true, accessor: (r) => r.id },
    { key: 'company', header: 'Empresa', sortable: true, accessor: (r) => r.company },
    {
      key: 'plan',
      header: 'Plan',
      sortable: true,
      accessor: (r) => r.plan,
      cell: (r) => <Badge tone={r.plan === 'Enterprise' ? 'primary' : 'neutral'}>{r.plan}</Badge>,
    },
    {
      key: 'status',
      header: 'Estado',
      sortable: true,
      accessor: (r) => r.status,
      cell: (r) => (
        <Badge tone={r.status === 'Activo' ? 'success' : r.status === 'Prueba' ? 'info' : 'warning'}>
          {r.status}
        </Badge>
      ),
    },
    {
      key: 'mrr',
      header: 'MRR',
      sortable: true,
      type: 'number',
      accessor: (r) => r.mrr,
      cell: (r) => <strong>\${r.mrr}/mes</strong>,
    },
    {
      key: 'actions',
      header: 'Detalle',
      accessor: (r) => r.id,
      cell: (r) => (
        <Button size="sm" variant="outline" onClick={() => setSelected(r)}>
          Ver ficha
        </Button>
      ),
    },
  ];

  return (
    <Stack gap={4}>
      <Grid columns={3} gap={4}>
        <StatCard label="CLIENTES" value={String(CUSTOMERS.length)} delta="+2 este mes" trend="up" />
        <StatCard label="MRR ACTIVO" value="$780" delta="+18%" trend="up" />
        <StatCard label="RETENCIÓN" value="96.4%" delta="+0.8%" trend="up" />
      </Grid>

      <Flex gap={2} wrap="wrap" justify="between">
        <div style={{ minWidth: 220, flex: '1 1 220px' }}>
          <Input
            size="sm"
            aria-label="Buscar empresa"
            placeholder="Filtrar empresa…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div style={{ width: 180 }}>
          <Select
            size="sm"
            aria-label="Filtrar por estado"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'Todos los estados' },
              { value: 'Activo', label: 'Activo' },
              { value: 'Prueba', label: 'Prueba' },
              { value: 'Pausado', label: 'Pausado' },
            ]}
          />
        </div>
      </Flex>

      <DataTable
        caption="Listado de clientes SaaS"
        columns={columns}
        data={filtered}
        getRowId={(r) => r.id}
      />

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? \`\${selected.company} (\${selected.id})\` : 'Detalle'}
      >
        {selected && (
          <Stack gap={3}>
            <Badge tone="primary">Plan {selected.plan}</Badge>
            <p style={{ margin: 0 }}>
              Estado actual: <strong>{selected.status}</strong> · Facturación mensual:{' '}
              <strong>\${selected.mrr} USD</strong>.
            </p>
            <Button size="sm" variant="outline" onClick={() => setSelected(null)}>
              Cerrar panel
            </Button>
          </Stack>
        )}
      </Drawer>
    </Stack>
  );
}
`,
  },
  {
    name: 'ecommerce-storefront',
    title: 'Tienda E-Commerce Completa',
    category: 'E-commerce',
    description:
      'Catálogo filtrable con ProductCards de fotos reales, buscador, carrito lateral interactivo (Drawer + CartItem + CartSummary) y cupón de descuento.',
    components: [
      'product-card',
      'cart-item',
      'cart-summary',
      'drawer',
      'badge',
      'button',
      'input',
      'grid',
      'flex',
      'stack',
    ],
    fileBaseName: 'EcommerceStorefrontBlock',
    renderSource: (lang) => `'use client';

import { useMemo, useState } from 'react';
import { Badge } from '../badge/badge';
import { Button } from '../button/button';
import { CartItem } from '../cart-item/cart-item';
import { CartSummary } from '../cart-summary/cart-summary';
import { Drawer } from '../drawer/drawer';
import { Flex } from '../flex/flex';
import { Grid } from '../grid/grid';
import { Input } from '../input/input';
import { ProductCard } from '../product-card/product-card';
import { Stack } from '../stack/stack';

${lang === 'tsx' ? `interface StoreProduct {
  id: string;
  title: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  badge?: string;
  image: string;
}

` : ''}const PRODUCTS${lang === 'tsx' ? ': StoreProduct[]' : ''} = [
  {
    id: 'hoodie',
    title: 'Buzo Streetwear Carmesí',
    category: 'Indumentaria',
    price: 54,
    compareAtPrice: 72,
    rating: 4.9,
    reviewCount: 128,
    badge: 'TOP VENTAS',
    image: '/demo/ecommerce/hoodie-crimson.jpg',
  },
  {
    id: 'keyboard',
    title: 'Teclado Mecánico 75% Retro',
    category: 'Hardware',
    price: 129,
    compareAtPrice: 149,
    rating: 4.8,
    reviewCount: 84,
    badge: 'NUEVO',
    image: '/demo/ecommerce/keyboard-retro.jpg',
  },
  {
    id: 'mug',
    title: 'Taza Cerámica Artesanal',
    category: 'Accesorios',
    price: 24,
    rating: 4.7,
    reviewCount: 62,
    image: '/demo/ecommerce/mug-ceramic.jpg',
  },
  {
    id: 'headphones',
    title: 'Auriculares Studio Wireless',
    category: 'Audio',
    price: 168,
    compareAtPrice: 199,
    rating: 5.0,
    reviewCount: 51,
    badge: '-16%',
    image: '/demo/ecommerce/headphones-studio.jpg',
  },
];

export function EcommerceStorefrontBlock() {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [cartOpen, setCartOpen] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [cart, setCart] = useState${lang === 'tsx' ? '<Record<string, number>>' : ''}({ hoodie: 1 });

  const filtered = useMemo(
    () =>
      PRODUCTS.filter((p) => {
        if (cat !== 'all' && p.category !== cat) return false;
        return p.title.toLowerCase().includes(query.trim().toLowerCase());
      }),
    [cat, query],
  );

  const cartEntries = Object.entries(cart)
    .map(([id, qty]) => ({ product: PRODUCTS.find((p) => p.id === id), qty }))
    .filter((entry)${lang === 'tsx' ? ': entry is { product: StoreProduct; qty: number }' : ''} => Boolean(entry.product && entry.qty > 0));

  const totalItems = cartEntries.reduce((sum, e) => sum + e.qty, 0);
  const subtotal = cartEntries.reduce((sum, e) => sum + e.product.price * e.qty, 0);

  const addToCart = (id${lang === 'tsx' ? ': string' : ''}) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    setCartOpen(true);
  };

  return (
    <Stack gap={4}>
      <Flex justify="between" align="center" wrap="wrap" gap={2}>
        <Flex gap={1} wrap="wrap">
          {['all', 'Indumentaria', 'Hardware', 'Accesorios', 'Audio'].map((c) => (
            <Button
              key={c}
              size="sm"
              variant={cat === c ? 'primary' : 'outline'}
              onClick={() => setCat(c)}
            >
              {c === 'all' ? 'Todos' : c}
            </Button>
          ))}
        </Flex>
        <Flex gap={2} align="center" wrap="wrap">
          <Input
            size="sm"
            aria-label="Buscar productos"
            placeholder="Buscar producto…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ width: 200 }}
          />
          <Button size="sm" variant="secondary" onClick={() => setCartOpen(true)}>
            Carrito <Badge tone="primary">{totalItems}</Badge>
          </Button>
        </Flex>
      </Flex>

      <Grid columns={2} gap={4}>
        {filtered.map((p) => (
          <ProductCard
            key={p.id}
            image={p.image}
            category={p.category}
            title={p.title}
            price={p.price}
            compareAtPrice={p.compareAtPrice}
            rating={p.rating}
            reviewCount={p.reviewCount}
            badge={p.badge}
            corners="pixel"
            onAddToCart={() => addToCart(p.id)}
          />
        ))}
      </Grid>

      <Drawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        title={\`Tu carrito (\${totalItems})\`}
      >
        <Stack gap={3}>
          {cartEntries.map(({ product, qty }) => (
            <CartItem
              key={product.id}
              image={product.image}
              title={product.title}
              variant={product.category}
              unitPrice={product.price}
              quantity={qty}
              onQuantityChange={(next) => setCart((prev) => ({ ...prev, [product.id]: next }))}
              onRemove={() =>
                setCart((prev) => {
                  const copy = { ...prev };
                  delete copy[product.id];
                  return copy;
                })
              }
            />
          ))}
          <CartSummary
            subtotal={subtotal}
            shipping={12}
            discount={discount}
            freeShippingThreshold={150}
            couponPlaceholder="Usá MASITA10"
            onApplyCoupon={(code) => setDiscount(code.toUpperCase() === 'MASITA10' ? 10 : 0)}
            onCheckout={() => setCartOpen(false)}
          />
        </Stack>
      </Drawer>
    </Stack>
  );
}
`,
  },
];

export function findCliBlock(name: string): CliBlockDefinition | undefined {
  return CLI_BLOCKS.find((b) => b.name === name.toLowerCase().trim());
}
