import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert,
  AreaChart,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  CartItem,
  CartSummary,
  Checkbox,
  DataTable,
  Dialog,
  Divider,
  Drawer,
  Flex,
  FormField,
  Grid,
  HealthBar,
  Input,
  PixelAvatar,
  PixelCard,
  PixelImage,
  PixelInventory,
  PriceTag,
  ProductCard,
  QuantityStepper,
  RadarChart,
  Radio,
  RadioGroup,
  RatingStars,
  Stack,
  StatCard,
  Stepper,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  type DataTableColumn,
} from 'masitasui';
import masitasConfig from '@masitasui/config';
import { CLI_BLOCKS } from '../../../../packages/masitasui/cli/blocks';
import { CodeBlock } from '../components/CodeBlock';

function DashboardSaasDemo() {
  return (
    <Stack gap={4}>
      <Grid columns={3} gap={3}>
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
          <AreaChart
            stacked
            labels={['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']}
            series={[
              { id: 'cli', label: 'CLI + Registry', data: [48, 62, 74, 88, 104, 120] },
              { id: 'npm', label: 'Paquete npm', data: [22, 29, 31, 40, 46, 55] },
            ]}
          />
        </CardBody>
      </Card>
    </Stack>
  );
}

const STORE_PRODUCTS = [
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

function EcommerceStorefrontDemo() {
  const [cat, setCat] = useState('all');
  const [query, setQuery] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [cart, setCart] = useState<Record<string, number>>({ hoodie: 1, mug: 1 });

  const filtered = STORE_PRODUCTS.filter((p) => {
    if (cat !== 'all' && p.category !== cat) return false;
    return p.title.toLowerCase().includes(query.trim().toLowerCase());
  });

  const cartEntries = Object.entries(cart)
    .map(([id, qty]) => ({ product: STORE_PRODUCTS.find((p) => p.id === id), qty }))
    .filter(
      (entry): entry is { product: (typeof STORE_PRODUCTS)[number]; qty: number } =>
        Boolean(entry.product && entry.qty > 0),
    );

  const totalItems = cartEntries.reduce((sum, e) => sum + e.qty, 0);
  const subtotal = cartEntries.reduce((sum, e) => sum + e.product.price * e.qty, 0);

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
            aria-label="Buscar productos en tienda"
            placeholder="Buscar producto…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ width: 190 }}
          />
          <Button size="sm" variant="secondary" onClick={() => setCartOpen(true)}>
            Carrito ({totalItems})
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
            onAddToCart={() => {
              setCart((prev) => ({ ...prev, [p.id]: (prev[p.id] ?? 0) + 1 }));
              setCartOpen(true);
            }}
          />
        ))}
      </Grid>

      <Drawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        title={`Tu carrito (${totalItems})`}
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
                  const next = { ...prev };
                  delete next[product.id];
                  return next;
                })
              }
            />
          ))}
          <CartSummary
            subtotal={subtotal}
            shipping={12}
            discount={discount}
            freeShippingThreshold={150}
            couponPlaceholder="Probá MASITA10"
            onApplyCoupon={(code) => setDiscount(code.toUpperCase() === 'MASITA10' ? 10 : 0)}
            onCheckout={() => setCartOpen(false)}
          />
        </Stack>
      </Drawer>
    </Stack>
  );
}

function EcommerceProductDemo() {
  const [size, setSize] = useState('M');
  const [color, setColor] = useState<'frutilla' | 'dulce' | 'menta'>('frutilla');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  return (
    <Card>
      <CardBody>
        <Grid columns={2} gap={5}>
          <Stack gap={3}>
            <PixelImage
              src="/demo/ecommerce/hoodie-crimson.jpg"
              alt="Buzo Streetwear Carmesí"
              aspectRatio="1/1"
              corners="pixel"
              zoomable
              caption="Fotografía de estudio real — tocá la lupa para ampliar."
            />
            <Flex gap={2} wrap="wrap">
              <Badge tone="success">En stock (14 u.)</Badge>
              <Badge tone="info">Envío 24hs</Badge>
            </Flex>
          </Stack>
          <Stack gap={3}>
            <Badge tone="primary">NUEVO LANZAMIENTO</Badge>
            <strong style={{ fontFamily: 'var(--ms-font-display)', fontSize: 18 }}>
              Buzo Streetwear Carmesí
            </strong>
            <RatingStars value={4.9} count={128} showValue readOnly />
            <PriceTag price={54 * qty} compareAtPrice={72 * qty} currency="USD" size="lg" />
            <Flex gap={2} wrap="wrap">
              {(['frutilla', 'dulce', 'menta'] as const).map((c) => (
                <Button
                  key={c}
                  size="sm"
                  variant={color === c ? (c === 'frutilla' ? 'primary' : c === 'dulce' ? 'secondary' : 'accent') : 'outline'}
                  onClick={() => setColor(c)}
                >
                  {c}
                </Button>
              ))}
            </Flex>
            <Flex gap={2} wrap="wrap">
              {(['S', 'M', 'L', 'XL'] as const).map((s) => (
                <Button key={s} size="sm" variant={size === s ? 'primary' : 'outline'} onClick={() => setSize(s)}>
                  {s}
                </Button>
              ))}
            </Flex>
            <Flex gap={2} align="center" wrap="wrap">
              <QuantityStepper value={qty} onValueChange={setQty} min={1} max={10} size="sm" corners="pixel" />
              <Button size="sm" onClick={() => setAdded(true)}>
                Agregar al carrito
              </Button>
            </Flex>
            {added && (
              <Alert tone="success" title="Agregado al carrito" onDismiss={() => setAdded(false)}>
                {qty}× Buzo ({color}, talle {size}) — Total ${54 * qty} USD.
              </Alert>
            )}
          </Stack>
        </Grid>
      </CardBody>
    </Card>
  );
}

function EcommerceCheckoutDemo() {
  const [step, setStep] = useState(0);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [shipping, setShipping] = useState('standard');
  const [confirmed, setConfirmed] = useState(false);

  const shippingCost = shipping === 'express' ? 12 : 0;
  const total = Math.max(0, 96 - discount + shippingCost);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStep(2);
    setConfirmed(true);
  };

  return (
    <Stack gap={4}>
      <Stepper
        activeStep={step}
        steps={[
          { id: 'shipping', title: 'Envío', description: 'Dirección' },
          { id: 'payment', title: 'Pago', description: 'Cobro' },
          { id: 'done', title: 'Listo', description: 'Confirmación' },
        ]}
      />
      <Grid columns={2} gap={4}>
        <Card>
          <CardHeader title="Envío y pago" subtitle="Cupón de prueba: MASITA10" />
          <CardBody>
            <form onSubmit={handleSubmit}>
              <Stack gap={3}>
                <FormField label="Nombre" required>
                  <Input size="sm" placeholder="Ada Lovelace" required />
                </FormField>
                <RadioGroup name="demo-shipping" value={shipping} onValueChange={setShipping}>
                  <Radio value="standard" label="Estándar (Gratis)" />
                  <Radio value="express" label="Express (+$12 USD)" />
                </RadioGroup>
                <Button type="submit" size="sm" fullWidth>
                  Confirmar pedido (${total} USD)
                </Button>
              </Stack>
            </form>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Resumen" action={<Badge tone="primary">2 ítems</Badge>} />
          <CardBody>
            <Stack gap={3}>
              <Flex justify="between">
                <span>Subtotal</span>
                <strong>$96 USD</strong>
              </Flex>
              {discount > 0 && (
                <Flex justify="between">
                  <span>Cupón MASITA10</span>
                  <Badge tone="success">−${discount} USD</Badge>
                </Flex>
              )}
              <Divider variant="dashed" />
              <Flex justify="between">
                <strong>TOTAL</strong>
                <strong>${total} USD</strong>
              </Flex>
              <Flex gap={2}>
                <Input
                  size="sm"
                  aria-label="Cupón"
                  placeholder="MASITA10"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setDiscount(coupon.trim().toUpperCase() === 'MASITA10' ? 10 : 0)}
                >
                  Aplicar
                </Button>
              </Flex>
              {confirmed && (
                <Alert tone="success" title="¡Pedido confirmado!">
                  Total abonado: ${total} USD.
                </Alert>
              )}
            </Stack>
          </CardBody>
        </Card>
      </Grid>
    </Stack>
  );
}

function SaasSettingsDemo() {
  const [workspace, setWorkspace] = useState('Masitas Studio');
  const [alertsEmail, setAlertsEmail] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <Card>
      <CardHeader title="Configuración SaaS" subtitle="Preferencias y zona de peligro" />
      <CardBody>
        <Tabs defaultValue="general">
          <TabList aria-label="Tabs configuración">
            <Tab value="general">General</Tab>
            <Tab value="alerts">Alertas</Tab>
            <Tab value="danger">Peligro</Tab>
          </TabList>
          <TabPanel value="general">
            <Stack gap={3} style={{ marginTop: 10 }}>
              <FormField label="Workspace">
                <Input size="sm" value={workspace} onChange={(e) => setWorkspace(e.target.value)} />
              </FormField>
            </Stack>
          </TabPanel>
          <TabPanel value="alerts">
            <div style={{ marginTop: 10 }}>
              <Switch
                label="Alertas críticas por correo"
                checked={alertsEmail}
                onChange={(e) => setAlertsEmail(e.target.checked)}
              />
            </div>
          </TabPanel>
          <TabPanel value="danger">
            <Stack gap={2} style={{ marginTop: 10 }}>
              <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
                Eliminar workspace
              </Button>
              <Dialog
                open={deleteOpen}
                onClose={() => setDeleteOpen(false)}
                tone="danger"
                title="¿Eliminar workspace?"
                description="Esta acción es permanente."
                confirmLabel="Eliminar"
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

interface DemoCustomer {
  id: string;
  company: string;
  plan: string;
  status: string;
  mrr: number;
}

const DEMO_CUSTOMERS: DemoCustomer[] = [
  { id: 'CUS-101', company: 'PixelCraft Labs', plan: 'Enterprise', status: 'Activo', mrr: 590 },
  { id: 'CUS-102', company: 'NubeSur Commerce', plan: 'Pro', status: 'Activo', mrr: 190 },
  { id: 'CUS-103', company: 'Estudio 8-Bit', plan: 'Starter', status: 'Prueba', mrr: 0 },
];

function SaasCrmDemo() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<DemoCustomer | null>(null);
  const filtered = DEMO_CUSTOMERS.filter((c) =>
    c.company.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const cols: DataTableColumn<DemoCustomer>[] = [
    { key: 'id', header: 'ID', sortable: true, accessor: (r) => r.id },
    { key: 'company', header: 'Empresa', sortable: true, accessor: (r) => r.company },
    { key: 'plan', header: 'Plan', sortable: true, accessor: (r) => r.plan },
    {
      key: 'mrr',
      header: 'MRR',
      sortable: true,
      type: 'number',
      accessor: (r) => r.mrr,
      cell: (r) => <strong>${r.mrr}</strong>,
    },
    {
      key: 'action',
      header: 'Detalle',
      accessor: (r) => r.id,
      cell: (r) => (
        <Button size="sm" variant="outline" onClick={() => setSelected(r)}>
          Ver
        </Button>
      ),
    },
  ];
  return (
    <Stack gap={3}>
      <Input
        size="sm"
        aria-label="Filtrar empresas CRM"
        placeholder="Filtrar empresa…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <DataTable caption="Clientes CRM" columns={cols} data={filtered} getRowId={(r) => r.id} />
      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.company} (${selected.id})` : 'Detalle'}
      >
        {selected && (
          <Stack gap={2}>
            <Badge tone="primary">Plan {selected.plan}</Badge>
            <p style={{ margin: 0 }}>MRR actual: ${selected.mrr} USD/mes.</p>
          </Stack>
        )}
      </Drawer>
    </Stack>
  );
}

function LoginRetroDemo() {
  const [email, setEmail] = useState('');
  const [remember, setRemember] = useState(true);
  return (
    <Card style={{ maxWidth: 420 }}>
      <CardHeader title="Iniciar sesión" subtitle="Accedé a tu panel de MasitasUI" />
      <CardBody>
        <Stack gap={3}>
          <FormField label="Correo electrónico" required>
            <Input
              size="sm"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jugador@masitasia.com.ar"
            />
          </FormField>
          <Checkbox
            label="Mantener sesión iniciada"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          <Button size="sm" fullWidth>
            Entrar al sistema
          </Button>
        </Stack>
      </CardBody>
    </Card>
  );
}

function PricingTableDemo() {
  return (
    <Grid columns={3} gap={3}>
      {[
        { name: 'Starter', price: '$0', badge: 'Open Source', tone: 'neutral' as const },
        { name: 'Pro Studio', price: '$19/mes', badge: 'Popular', tone: 'primary' as const },
        { name: 'Enterprise', price: '$59/mes', badge: 'Equipos', tone: 'secondary' as const },
      ].map((p) => (
        <Card key={p.name}>
          <CardHeader title={p.name} subtitle={p.price} action={<Badge tone={p.tone}>{p.badge}</Badge>} />
          <CardBody>
            <Button size="sm" fullWidth variant={p.tone === 'primary' ? 'primary' : 'outline'}>
              Elegir {p.name}
            </Button>
          </CardBody>
        </Card>
      ))}
    </Grid>
  );
}

function RpgProfileDemo() {
  return (
    <Grid columns={2} gap={4}>
      <Stack gap={3}>
        <PixelCard
          rarity="legendary"
          badge="NV. 42"
          title="Capitana Pixel"
          subtitle="Arquitecta Frontend · MasitasIA"
          artwork={<PixelAvatar seed="capitana-pixel" size={56} />}
          footer={<HealthBar value={4} max={5} variant="hearts" label="Energía" />}
        />
        <PixelInventory
          slots={4}
          columns={4}
          title="EQUIPO RÁPIDO"
          items={[
            { id: '1', name: 'Poción', rarity: 'common', icon: 'heart', quantity: 3 },
            { id: '2', name: 'Gema', rarity: 'rare', icon: 'star', quantity: 2 },
          ]}
        />
      </Stack>
      <RadarChart
        label="Atributos"
        axes={['ATQ', 'DEF', 'VEL', 'MAG', 'SUERTE']}
        max={100}
        series={[{ id: 'hero', label: 'Capitana Pixel', values: [84, 78, 92, 88, 70] }]}
      />
    </Grid>
  );
}

const BLOCK_PREVIEWS: Record<string, { render: () => ReactNode; whenToUse: string }> = {
  'dashboard-saas': {
    render: () => <DashboardSaasDemo />,
    whenToUse: 'Paneles de analítica SaaS, métricas de producto y seguimiento de KPIs semanales.',
  },
  'ecommerce-storefront': {
    render: () => <EcommerceStorefrontDemo />,
    whenToUse:
      'Tiendas online completas con catálogo filtrable de fotos reales, ProductCard, Drawer de carrito y CartSummary.',
  },
  'ecommerce-product': {
    render: () => <EcommerceProductDemo />,
    whenToUse: 'Páginas de producto (PDP) con variantes de talle/color, stock y carrito interactivo.',
  },
  'ecommerce-checkout': {
    render: () => <EcommerceCheckoutDemo />,
    whenToUse: 'Flujos de pago en pasos con resumen de carrito, cupones y cálculo de envío en vivo.',
  },
  'saas-settings': {
    render: () => <SaasSettingsDemo />,
    whenToUse: 'Pantallas de perfil, preferencias de cuenta, notificaciones y acciones destructivas confirmadas.',
  },
  'saas-crm-table': {
    render: () => <SaasCrmDemo />,
    whenToUse: 'Backoffices, listados de pedidos o clientes con filtros, ordenamiento y panel lateral.',
  },
  'login-retro': {
    render: () => <LoginRetroDemo />,
    whenToUse: 'Accesos de usuarios con validación accesible de formularios y estados de error.',
  },
  'pricing-table': {
    render: () => <PricingTableDemo />,
    whenToUse: 'Landing pages SaaS para comparar planes de suscripción y destacar el plan recomendado.',
  },
  'rpg-profile': {
    render: () => <RpgProfileDemo />,
    whenToUse: 'Gamificación, perfiles de comunidad, plataformas educativas o dashboards con estética RPG.',
  },
};

export function ExamplesPage() {
  const [category, setCategory] = useState<string>('all');
  const [viewport, setViewport] = useState<'fluid' | 'tablet' | 'mobile'>('fluid');

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(CLI_BLOCKS.map((b) => b.category)))],
    [],
  );

  const visibleBlocks = useMemo(
    () => (category === 'all' ? CLI_BLOCKS : CLI_BLOCKS.filter((b) => b.category === category)),
    [category],
  );

  const stageStyle =
    viewport === 'mobile'
      ? { maxWidth: 390, marginInline: 'auto' }
      : viewport === 'tablet'
        ? { maxWidth: 768, marginInline: 'auto' }
        : undefined;

  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Flex gap={2} wrap="wrap" align="center">
          <Badge tone="primary">EJEMPLOS PRÁCTICOS &amp; BLOCKS</Badge>
          <Badge tone="accent">{CLI_BLOCKS.length} BLOCKS INSTALABLES</Badge>
        </Flex>
        <h1 className="docs-h1">Ejemplos Prácticos y Blocks CLI</h1>
        <p className="docs-lead">
          Pantallas reales listas para producción —enfocadas en <strong>SaaS</strong>,{' '}
          <strong>E-commerce</strong>, autenticación y gamificación— instalables en un comando con{' '}
          <code>{masitasConfig.cliCommand} block add</code>.
        </p>
      </Stack>

      <Flex justify="between" align="center" wrap="wrap" gap={3}>
        <Flex gap={1} wrap="wrap" role="group" aria-label="Filtrar blocks por categoría">
          {categories.map((cat) => (
            <Button
              key={cat}
              size="sm"
              variant={category === cat ? 'primary' : 'outline'}
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
            >
              {cat === 'all' ? `Todos (${CLI_BLOCKS.length})` : cat}
            </Button>
          ))}
        </Flex>

        <Flex gap={1} align="center" wrap="wrap" role="group" aria-label="Ancho de vista previa">
          <span style={{ fontSize: 12, color: 'var(--ms-color-text-muted)' }}>Ancho:</span>
          {(
            [
              { id: 'fluid', label: 'Escritorio' },
              { id: 'tablet', label: 'Tablet' },
              { id: 'mobile', label: 'Móvil' },
            ] as const
          ).map((vp) => (
            <Button
              key={vp.id}
              size="sm"
              variant={viewport === vp.id ? 'secondary' : 'ghost'}
              aria-pressed={viewport === vp.id}
              onClick={() => setViewport(vp.id)}
            >
              {vp.label}
            </Button>
          ))}
        </Flex>
      </Flex>

      <Stack gap={6}>
        {visibleBlocks.map((block) => {
          const preview = BLOCK_PREVIEWS[block.name];
          return (
            <Card key={block.name}>
              <CardHeader
                title={block.title}
                subtitle={block.description}
                action={<Badge tone="secondary">{block.category}</Badge>}
              />
              <CardBody>
                <Stack gap={4}>
                  {preview && (
                    <Alert tone="info" title="Cuándo conviene usarlo">
                      {preview.whenToUse}
                    </Alert>
                  )}

                  <Flex gap={1} wrap="wrap" align="center">
                    <span style={{ fontSize: 12, color: 'var(--ms-color-text-muted)' }}>
                      Componentes:
                    </span>
                    {block.components.map((comp) => (
                      <Link key={comp} to={`/componentes/${comp}`} style={{ textDecoration: 'none' }}>
                        <Badge tone="neutral">{comp}</Badge>
                      </Link>
                    ))}
                  </Flex>

                  <Tabs defaultValue="preview">
                    <TabList aria-label={`Vistas del block ${block.title}`}>
                      <Tab value="preview">Vista interactiva</Tab>
                      <Tab value="code">Código TSX</Tab>
                      <Tab value="cli">Instalar con CLI</Tab>
                    </TabList>
                    <TabPanel value="preview">
                      <div className="docs-preview-stage" style={{ marginTop: 12 }}>
                        <div className="docs-preview-stage__inner" style={stageStyle}>
                          {preview ? preview.render() : null}
                        </div>
                      </div>
                    </TabPanel>
                    <TabPanel value="code">
                      <div style={{ marginTop: 12 }}>
                        <CodeBlock
                          label={`${block.fileBaseName}.tsx`}
                          code={block.renderSource('tsx')}
                        />
                      </div>
                    </TabPanel>
                    <TabPanel value="cli">
                      <div style={{ marginTop: 12 }}>
                        <CodeBlock
                          label="TERMINAL"
                          code={`${masitasConfig.cliCommand} block add ${block.name}`}
                        />
                      </div>
                    </TabPanel>
                  </Tabs>
                </Stack>
              </CardBody>
            </Card>
          );
        })}
      </Stack>
    </Stack>
  );
}
