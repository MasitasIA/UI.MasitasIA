import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  EmptyState,
  Flex,
  Input,
  PixelIcon,
  Stack,
} from 'masitasui';
import { CATEGORIES, CATEGORY_LABELS, type Category } from '@masitasui/meta';
import masitasConfig from '@masitasui/config';
import { CATALOG_ITEMS } from '../generated/catalog';
import { matchesCatalogItem, normalizeSearchText } from '../lib/search';
import { useCopyToClipboard } from '../lib/useCopyToClipboard';

const VALID_CATEGORIES = new Set<string>(CATEGORIES);
const MAX_QUERY_LEN = 80;

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { copy } = useCopyToClipboard();

  const rawCat = searchParams.get('cat');
  const invalidCat = rawCat !== null && rawCat !== '' && !VALID_CATEGORIES.has(rawCat);
  const activeCategory: Category | 'all' =
    rawCat && VALID_CATEGORIES.has(rawCat) ? (rawCat as Category) : 'all';

  const query = (searchParams.get('q') ?? '').slice(0, MAX_QUERY_LEN);

  const updateParams = (nextCat: Category | 'all', nextQuery: string) => {
    const params = new URLSearchParams();
    if (nextCat !== 'all') params.set('cat', nextCat);
    const trimmed = nextQuery.slice(0, MAX_QUERY_LEN);
    if (trimmed.length > 0) params.set('q', trimmed);
    setSearchParams(params, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = normalizeSearchText(query);
    return CATALOG_ITEMS.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      return matchesCatalogItem(item, q);
    });
  }, [activeCategory, query]);

  const copyCli = (name: string) => {
    const cmd = `${masitasConfig.cliCommand} add ${name}`;
    void copy(cmd, { title: 'Comando copiado', description: cmd });
  };

  return (
    <Stack gap={5}>
      <Stack gap={2}>
        <Badge tone="primary">CATÁLOGO SELECCIONABLE</Badge>
        <h1 className="docs-h1">Catálogo de Componentes ({filtered.length})</h1>
        <p className="docs-lead">
          Copiá el comando <code>{masitasConfig.cliCommand} add</code> de cualquier ítem o abrí su
          ficha para probar el editor en vivo, controles rápidos y código fuente completo.
        </p>
      </Stack>

      {invalidCat && (
        <Alert tone="warning" title="Categoría no reconocida en la URL">
          La categoría <code>{rawCat}</code> no existe. Mostrando todos los componentes disponibles.
        </Alert>
      )}

      <Flex gap={2} wrap="wrap" align="center" justify="between">
        <Flex gap={1} wrap="wrap" role="group" aria-label="Filtrar por categoría">
          <Button
            size="sm"
            variant={activeCategory === 'all' ? 'primary' : 'outline'}
            aria-pressed={activeCategory === 'all'}
            onClick={() => updateParams('all', query)}
          >
            Todos ({CATALOG_ITEMS.length})
          </Button>
          {CATEGORIES.map((cat) => (
            <Button
              key={cat}
              size="sm"
              variant={activeCategory === cat ? 'primary' : 'outline'}
              aria-pressed={activeCategory === cat}
              onClick={() => updateParams(cat, query)}
            >
              {CATEGORY_LABELS[cat]}
            </Button>
          ))}
        </Flex>

        <div style={{ width: 'min(280px, 100%)' }}>
          <Input
            size="sm"
            value={query}
            onChange={(e) => updateParams(activeCategory, e.target.value)}
            aria-label="Buscar componente por nombre o palabra clave"
            placeholder="Buscar (ej. botón, modal, gráfico)…"
            leftAddon={<PixelIcon name="search" size={14} />}
          />
        </div>
      </Flex>

      {filtered.length === 0 ? (
        <EmptyState
          tone="info"
          icon={<PixelIcon name="search" size={24} />}
          title="Sin resultados en el catálogo"
          description={`No hay componentes que coincidan con "${query}".`}
          action={
            <Button size="sm" onClick={() => updateParams('all', '')}>
              Limpiar filtros
            </Button>
          }
        />
      ) : (
        <div className="docs-catalog-grid">
          {filtered.map((item) => (
            <Card
              key={item.name}
              interactive
              onClick={() => navigate(`/componentes/${item.name}`)}
              style={{ cursor: 'pointer' }}
            >
              <CardHeader
                title={item.title}
                subtitle={`${masitasConfig.cliCommand} add ${item.name}`}
                action={<Badge tone="neutral">{CATEGORY_LABELS[item.category]}</Badge>}
              />
              <CardBody>{item.description}</CardBody>
              <CardFooter>
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<PixelIcon name="copy" size={13} />}
                  onClick={(e) => {
                    e.stopPropagation();
                    copyCli(item.name);
                  }}
                >
                  CLI
                </Button>
                <Button
                  size="sm"
                  rightIcon={<PixelIcon name="arrow-right" size={13} />}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/componentes/${item.name}`);
                  }}
                >
                  Ver ficha
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </Stack>
  );
}
