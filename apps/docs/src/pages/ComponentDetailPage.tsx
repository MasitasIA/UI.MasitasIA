import { useEffect, useState, type ComponentType } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Divider,
  Flex,
  PixelIcon,
  Spinner,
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
import { CATEGORY_LABELS } from '@masitasui/meta';
import masitasConfig from '@masitasui/config';
import {
  CATALOG_BY_NAME,
  CATALOG_ITEMS,
  type DocsExampleEntry,
  type DocsFileEntry,
} from '../generated/catalog';
import { CodeBlock } from '../components/CodeBlock';
import { ComponentPlayground } from '../components/ComponentPlayground';
import { LiveEditor } from '../components/LiveEditor';

function LazyExample({ example }: { example: DocsExampleEntry }) {
  const [state, setState] = useState<{
    status: 'loading' | 'ready' | 'error';
    Comp: ComponentType | null;
    error: string | null;
  }>({ status: 'loading', Comp: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    example
      .load()
      .then((mod) => {
        if (active) setState({ status: 'ready', Comp: mod.default, error: null });
      })
      .catch((err) => {
        if (active) {
          setState({
            status: 'error',
            Comp: null,
            error: err instanceof Error ? err.message : 'No se pudo cargar la demostración.',
          });
        }
      });
    return () => {
      active = false;
    };
  }, [example, attempt]);

  if (state.status === 'error') {
    return (
      <Stack gap={2}>
        <Alert tone="danger" title="Error al cargar la demostración">
          {state.error}
        </Alert>
        <div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setState({ status: 'loading', Comp: null, error: null });
              setAttempt((n) => n + 1);
            }}
          >
            Reintentar
          </Button>
        </div>
      </Stack>
    );
  }

  if (!state.Comp) return <Spinner label="Cargando demostración…" />;
  const Loaded = state.Comp;
  return <Loaded />;
}

export function ComponentDetailPage() {
  const { name = '' } = useParams();
  const navigate = useNavigate();
  const [sourceLang, setSourceLang] = useState<'ts' | 'js'>('ts');
  const [liveSeed, setLiveSeed] = useState<{ key: number; code: string | null }>({
    key: 0,
    code: null,
  });
  const [sourceState, setSourceState] = useState<{
    item: string;
    status: 'loading' | 'ready' | 'error';
    files: DocsFileEntry[];
    error: string | null;
  }>({
    item: '',
    status: 'loading',
    files: [],
    error: null,
  });
  const [sourceRetry, setSourceRetry] = useState(0);

  const item = CATALOG_BY_NAME[name];

  useEffect(() => {
    if (!item) return;
    let active = true;
    fetch(`${import.meta.env.BASE_URL}r/v1/${item.name}.json`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`No se pudo descargar el manifiesto (HTTP ${res.status}).`);
        }
        return (await res.json()) as { files?: DocsFileEntry[] };
      })
      .then((manifest) => {
        if (!active) return;
        if (manifest?.files && manifest.files.length > 0) {
          setSourceState({ item: item.name, status: 'ready', files: manifest.files, error: null });
        } else {
          setSourceState({
            item: item.name,
            status: 'error',
            files: [],
            error: 'El manifiesto del registry no devolvió archivos.',
          });
        }
      })
      .catch((err) => {
        if (active) {
          setSourceState({
            item: item.name,
            status: 'error',
            files: [],
            error:
              err instanceof Error
                ? err.message
                : 'No se pudo cargar el código fuente del registry.',
          });
        }
      });
    return () => {
      active = false;
    };
  }, [item, sourceRetry]);

  if (!item) {
    return (
      <Stack gap={4}>
        <Alert tone="warning" title="Componente no encontrado">
          No existe ningún componente con el identificador <code>{name}</code>.
        </Alert>
        <div>
          <Button onClick={() => navigate('/componentes')}>Volver al catálogo</Button>
        </div>
      </Stack>
    );
  }

  const index = CATALOG_ITEMS.findIndex((i) => i.name === item.name);
  const prevItem = index > 0 ? CATALOG_ITEMS[index - 1] : undefined;
  const nextItem = index < CATALOG_ITEMS.length - 1 ? CATALOG_ITEMS[index + 1] : undefined;
  const exportedNames = item.api.map((a) => a.name).join(', ');
  const isCurrentSource = sourceState.item === item.name;
  const activeFiles = isCurrentSource ? sourceState.files : [];
  const sourceError = isCurrentSource && sourceState.status === 'error' ? sourceState.error : null;

  return (
    <Stack key={item.name} gap={6}>
      <Breadcrumb>
        <Link to="/" className="ms-breadcrumb__link">
          Inicio
        </Link>
        <Link to={`/componentes?cat=${item.category}`} className="ms-breadcrumb__link">
          {CATEGORY_LABELS[item.category]}
        </Link>
        <BreadcrumbItem current>{item.title}</BreadcrumbItem>
      </Breadcrumb>

      <Stack gap={2}>
        <Flex gap={2} align="center" wrap="wrap">
          <Badge tone="primary">{CATEGORY_LABELS[item.category]}</Badge>
          <Badge tone="neutral">{item.name}</Badge>
        </Flex>
        <h1 className="docs-h1">{item.title}</h1>
        <p className="docs-lead">{item.description}</p>
      </Stack>

      {/* 1. Instalación */}
      <Stack gap={2}>
        <h2 className="docs-h2">Instalación</h2>
        <Tabs defaultValue="cli">
          <TabList aria-label="Método de instalación">
            <Tab value="cli">CLI + Registry</Tab>
            <Tab value="npm">Paquete npm</Tab>
          </TabList>
          <TabPanel value="cli">
            <CodeBlock label="TERMINAL" code={`${masitasConfig.cliCommand} add ${item.name}`} />
          </TabPanel>
          <TabPanel value="npm">
            <CodeBlock
              label="IMPORTACIÓN"
              code={`import { ${exportedNames} } from '${masitasConfig.packageName}/${item.name}';`}
            />
          </TabPanel>
        </Tabs>
      </Stack>

      {/* 2. Editor en tiempo real (TSX + CSS) */}
      <Stack gap={2} id="editor-en-vivo">
        <h2 className="docs-h2">Editor en tiempo real (TSX + CSS)</h2>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--ms-color-text-muted)' }}>
          Modificá props, contenido, hooks de React o variables CSS y mirá el resultado al instante.
        </p>
        <LiveEditor
          key={`${item.name}-${liveSeed.key}`}
          item={item}
          initialOverride={liveSeed.code}
        />
      </Stack>

      {/* 3. Controles rápidos de propiedades */}
      {item.playground && (
        <Stack gap={2}>
          <h2 className="docs-h2">Controles rápidos de propiedades</h2>
          <ComponentPlayground
            item={item}
            onSendToEditor={(generated) => {
              setLiveSeed((prev) => ({ key: prev.key + 1, code: generated }));
              document.getElementById('editor-en-vivo')?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        </Stack>
      )}

      {/* 4. Demostraciones y ejemplos */}
      {item.examples.length > 0 && (
        <Stack gap={4}>
          <h2 className="docs-h2">Demostraciones y ejemplos</h2>
          {item.examples.map((ex) => (
            <Stack key={ex.name} gap={2}>
              <strong style={{ fontFamily: 'var(--ms-font-display)', fontSize: 13 }}>
                {ex.title}
              </strong>
              {ex.description && (
                <p style={{ margin: 0, fontSize: 14, color: 'var(--ms-color-text-muted)' }}>
                  {ex.description}
                </p>
              )}
              <div className="docs-preview-stage">
                <div className="docs-preview-stage__inner">
                  <LazyExample example={ex} />
                </div>
              </div>
              <CodeBlock label={`EJEMPLO (${ex.name}.tsx)`} code={ex.code} />
            </Stack>
          ))}
        </Stack>
      )}

      {/* 5. Código fuente completo del Registry (cargado bajo demanda) */}
      <Stack gap={2}>
        <Flex align="center" justify="between" wrap="wrap" gap={2}>
          <h2 className="docs-h2" style={{ margin: 0 }}>
            Código fuente completo
            {activeFiles.length > 0
              ? ` (${activeFiles.length} archivo${activeFiles.length > 1 ? 's' : ''})`
              : ''}
          </h2>
          <Flex gap={1}>
            <Button
              size="sm"
              variant={sourceLang === 'ts' ? 'primary' : 'outline'}
              onClick={() => setSourceLang('ts')}
            >
              TypeScript
            </Button>
            <Button
              size="sm"
              variant={sourceLang === 'js' ? 'primary' : 'outline'}
              onClick={() => setSourceLang('js')}
            >
              JavaScript
            </Button>
          </Flex>
        </Flex>
        {sourceError ? (
          <Stack gap={2}>
            <Alert tone="warning" title="No se pudo cargar el código fuente del registry">
              {sourceError}
            </Alert>
            <div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setSourceState({ item: item.name, status: 'loading', files: [], error: null });
                  setSourceRetry((n) => n + 1);
                }}
              >
                Reintentar carga
              </Button>
            </div>
          </Stack>
        ) : activeFiles.length === 0 ? (
          <div style={{ padding: 20, display: 'flex', justifyContent: 'center' }}>
            <Spinner label="Cargando código fuente del registry…" />
          </div>
        ) : (
          <Tabs defaultValue={activeFiles[0]?.path ?? '0'}>
            <TabList aria-label="Archivos del componente">
              {activeFiles.map((f) => (
                <Tab key={f.path} value={f.path}>
                  {sourceLang === 'js' ? f.pathJs.split('/').pop() : f.path.split('/').pop()}
                </Tab>
              ))}
            </TabList>
            {activeFiles.map((f) => (
              <TabPanel key={f.path} value={f.path}>
                <CodeBlock
                  label={sourceLang === 'js' ? f.pathJs : f.path}
                  code={sourceLang === 'js' && f.contentJs ? f.contentJs : f.content}
                />
              </TabPanel>
            ))}
          </Tabs>
        )}
      </Stack>

      {/* 6. Dependencias */}
      <Stack gap={2}>
        <h2 className="docs-h2">Dependencias declaradas</h2>
        <Flex gap={2} wrap="wrap" align="center">
          <span style={{ fontSize: 14 }}>Registry interno:</span>
          {item.registryDependencies.length === 0 ? (
            <Badge tone="success">Ninguna</Badge>
          ) : (
            item.registryDependencies.map((dep) =>
              CATALOG_BY_NAME[dep] ? (
                <Link key={dep} to={`/componentes/${dep}`} style={{ textDecoration: 'none' }}>
                  <Badge tone="info">{dep} →</Badge>
                </Link>
              ) : (
                <Badge key={dep} tone="neutral">
                  {dep}
                </Badge>
              ),
            )
          )}
          <span style={{ fontSize: 14, marginLeft: 8 }}>Paquetes npm externos:</span>
          {item.dependencies.length === 0 ? (
            <Badge tone="success">0 dependencias externas</Badge>
          ) : (
            item.dependencies.map((d) => (
              <Badge key={d} tone="secondary">
                {d}
              </Badge>
            ))
          )}
        </Flex>
      </Stack>

      {/* 7. Referencia de API */}
      <Stack gap={4}>
        <h2 className="docs-h2">Referencia de API (Props)</h2>
        {item.api.map((compApi) => (
          <Stack key={compApi.name} gap={2}>
            <Flex gap={2} align="center">
              <strong style={{ fontFamily: 'var(--ms-font-display)', fontSize: 14 }}>
                &lt;{compApi.name}&gt;
              </strong>
              {compApi.extends && <Badge tone="neutral">extiende &lt;{compApi.extends}&gt;</Badge>}
            </Flex>
            <Table caption={`Propiedades de ${compApi.name}`} hideCaption striped compact>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Prop</TableHeaderCell>
                  <TableHeaderCell>Tipo</TableHeaderCell>
                  <TableHeaderCell>Por defecto</TableHeaderCell>
                  <TableHeaderCell>Descripción</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {compApi.props.map((prop) => (
                  <TableRow key={prop.name}>
                    <TableCell>
                      <code>
                        {prop.name}
                        {prop.required ? '*' : ''}
                      </code>
                    </TableCell>
                    <TableCell>
                      <code>{prop.type}</code>
                    </TableCell>
                    <TableCell>
                      <code>{prop.default ?? '—'}</code>
                    </TableCell>
                    <TableCell>{prop.description}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Stack>
        ))}
      </Stack>

      {/* 8. Variables CSS y Accesibilidad */}
      {item.cssVars.length > 0 && (
        <Stack gap={2}>
          <h2 className="docs-h2">Variables CSS de personalización</h2>
          <Table caption={`Variables CSS de ${item.title}`} hideCaption compact>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Variable</TableHeaderCell>
                <TableHeaderCell>Descripción</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {item.cssVars.map((v) => (
                <TableRow key={v.name}>
                  <TableCell>
                    <code>{v.name}</code>
                  </TableCell>
                  <TableCell>{v.description}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Stack>
      )}

      {item.a11y.length > 0 && (
        <Alert tone="info" title="Accesibilidad garantizada">
          <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
            {item.a11y.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </Alert>
      )}

      <Divider variant="solid" />

      <Flex justify="between" wrap="wrap" gap={3}>
        {prevItem ? (
          <Button
            variant="outline"
            leftIcon={<PixelIcon name="arrow-left" size={14} />}
            onClick={() => navigate(`/componentes/${prevItem.name}`)}
          >
            {prevItem.title}
          </Button>
        ) : (
          <span />
        )}
        {nextItem && (
          <Button
            variant="outline"
            rightIcon={<PixelIcon name="arrow-right" size={14} />}
            onClick={() => navigate(`/componentes/${nextItem.name}`)}
          >
            {nextItem.title}
          </Button>
        )}
      </Flex>
    </Stack>
  );
}
