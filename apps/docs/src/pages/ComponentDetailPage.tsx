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
  const [liveSeed, setLiveSeed] = useState<{ itemName: string; key: number; code: string | null }>({
    itemName: '',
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
    const controller = new AbortController();
    fetch(`${import.meta.env.BASE_URL}r/v1/${item.name}.json`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`No se pudo descargar el manifiesto (HTTP ${res.status}).`);
        }
        return (await res.json()) as { files?: DocsFileEntry[] };
      })
      .then((manifest) => {
        if (controller.signal.aborted) return;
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
        if (controller.signal.aborted) return;
        setSourceState({
          item: item.name,
          status: 'error',
          files: [],
          error:
            err instanceof Error ? err.message : 'No se pudo cargar el código fuente del registry.',
        });
      });
    return () => {
      controller.abort();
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

  const tocLinks = [
    { href: '#instalacion', label: 'Instalación' },
    { href: '#editor-en-vivo', label: 'Editor & Responsive' },
    { href: '#playground-comparador', label: 'Playground & Comparador' },
    ...(item.examples.length > 0 ? [{ href: '#ejemplos', label: 'Ejemplos' }] : []),
    { href: '#codigo-fuente', label: 'Código fuente' },
    { href: '#api', label: 'API & Eventos' },
    ...(item.cssVars.length > 0 ? [{ href: '#variables-css', label: 'Variables CSS' }] : []),
    ...(item.a11y.length > 0 ? [{ href: '#accesibilidad', label: 'Accesibilidad' }] : []),
  ];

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
          {item.dependencies.length === 0 && <Badge tone="success">0 deps npm</Badge>}
        </Flex>
        <h1 className="docs-h1">{item.title}</h1>
        <p className="docs-lead">{item.description}</p>
      </Stack>

      {/* Índice rápido de la ficha */}
      <nav aria-label="Contenido de esta ficha" className="docs-toc">
        {tocLinks.map((lnk) => (
          <a key={lnk.href} href={lnk.href} className="docs-toc__link">
            {lnk.label}
          </a>
        ))}
      </nav>

      {/* 1. Instalación */}
      <Stack gap={2} id="instalacion">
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

      {/* 2. Editor en tiempo real (TSX + CSS + Responsive Preview) */}
      <Stack gap={2} id="editor-en-vivo">
        <h2 className="docs-h2">Editor en tiempo real y Responsive Preview</h2>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--ms-color-text-muted)' }}>
          Modificá props, hooks de React o variables CSS y probá el componente en móvil, tablet,
          escritorio o un ancho personalizado sin salir de la ficha.
        </p>
        <LiveEditor
          key={item.name}
          item={item}
          externalSeed={liveSeed.itemName === item.name ? liveSeed : undefined}
        />
      </Stack>

      {/* 3. Playground interactivo + Comparador visual 2D */}
      <Stack gap={2} id="playground-comparador">
        <h2 className="docs-h2">Playground interactivo y comparador de variantes</h2>
        <ComponentPlayground
          item={item}
          onSendToEditor={(generated) => {
            setLiveSeed((prev) => ({ itemName: item.name, key: prev.key + 1, code: generated }));
            document.getElementById('editor-en-vivo')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />
      </Stack>

      {/* 4. Demostraciones y ejemplos */}
      {item.examples.length > 0 && (
        <Stack gap={4} id="ejemplos">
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
      <Stack gap={2} id="codigo-fuente">
        <Flex align="center" justify="between" wrap="wrap" gap={2}>
          <h2 className="docs-h2" style={{ margin: 0 }}>
            Código fuente completo
            {activeFiles.length > 0
              ? ` (${activeFiles.length} archivo${activeFiles.length > 1 ? 's' : ''})`
              : ''}
          </h2>
          <Flex gap={1} role="group" aria-label="Lenguaje del código fuente">
            <Button
              size="sm"
              variant={sourceLang === 'ts' ? 'primary' : 'outline'}
              aria-pressed={sourceLang === 'ts'}
              onClick={() => setSourceLang('ts')}
            >
              TypeScript
            </Button>
            <Button
              size="sm"
              variant={sourceLang === 'js' ? 'primary' : 'outline'}
              aria-pressed={sourceLang === 'js'}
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

      {/* 7. Referencia de API (Propiedades + Eventos y callbacks) */}
      <Stack gap={4} id="api">
        <h2 className="docs-h2">Referencia de API (Props y Eventos)</h2>
        {item.api.map((compApi) => {
          const regularProps = compApi.props.filter((p) => !/^on[A-Z]/.test(p.name));
          const eventProps = compApi.props.filter((p) => /^on[A-Z]/.test(p.name));

          return (
            <Stack key={compApi.name} gap={2}>
              <Flex gap={2} align="center" wrap="wrap">
                <strong style={{ fontFamily: 'var(--ms-font-display)', fontSize: 14 }}>
                  &lt;{compApi.name}&gt;
                </strong>
                {compApi.extends && (
                  <Badge tone="neutral">extiende &lt;{compApi.extends}&gt;</Badge>
                )}
                {eventProps.length > 0 && (
                  <Badge tone="info">
                    {eventProps.length} evento{eventProps.length > 1 ? 's' : ''}
                  </Badge>
                )}
              </Flex>

              {regularProps.length > 0 && (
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
                    {regularProps.map((prop) => (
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
              )}

              {eventProps.length > 0 && (
                <Stack gap={1}>
                  <span
                    style={{
                      fontFamily: 'var(--ms-font-display)',
                      fontSize: 11,
                      color: 'var(--ms-color-text-muted)',
                    }}
                  >
                    EVENTOS Y CALLBACKS
                  </span>
                  <Table caption={`Eventos de ${compApi.name}`} hideCaption compact>
                    <TableHead>
                      <TableRow>
                        <TableHeaderCell>Callback</TableHeaderCell>
                        <TableHeaderCell>Firma</TableHeaderCell>
                        <TableHeaderCell>Cuándo se dispara</TableHeaderCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {eventProps.map((ev) => (
                        <TableRow key={ev.name}>
                          <TableCell>
                            <code>
                              {ev.name}
                              {ev.required ? '*' : ''}
                            </code>
                          </TableCell>
                          <TableCell>
                            <code>{ev.type}</code>
                          </TableCell>
                          <TableCell>{ev.description}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Stack>
              )}
            </Stack>
          );
        })}
      </Stack>

      {/* 8. Variables CSS y Accesibilidad */}
      {item.cssVars.length > 0 && (
        <Stack gap={2} id="variables-css">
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
        <div id="accesibilidad">
          <Alert tone="info" title="Accesibilidad garantizada">
            <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
              {item.a11y.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </Alert>
        </div>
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
