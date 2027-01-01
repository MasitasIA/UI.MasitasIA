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
    renderSource: (lang) => `${lang === 'tsx' ? "'use client';\n\n" : "'use client';\n\n"}import { AreaChart } from '../area-chart/area-chart';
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
    features: ['77 componentes Pixel Art', 'CLI + Registry ilimitado', 'Licencia MIT'],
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
];

export function findCliBlock(name: string): CliBlockDefinition | undefined {
  return CLI_BLOCKS.find((b) => b.name === name.toLowerCase().trim());
}
