import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Flex,
  Input,
  PixelIcon,
  Stack,
  useToast,
} from 'masitasui';
import { CATEGORIES, CATEGORY_LABELS, type Category } from '@masitasui/meta';
import masitasConfig from '@masitasui/config';
import { CATALOG_ITEMS } from '../generated/catalog';

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [query, setQuery] = useState('');

  const activeCategory = (searchParams.get('cat') as Category | null) ?? 'all';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.name.includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.includes(q))
      );
    });
  }, [activeCategory, query]);

  const copyCli = async (name: string) => {
    const cmd = `${masitasConfig.cliCommand} add ${name}`;
    try {
      await navigator.clipboard.writeText(cmd);
      toast({
        tone: 'success',
        title: 'Comando copiado',
        description: cmd,
        duration: 2000,
      });
    } catch {
      // ignore
    }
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

      <Flex gap={2} wrap="wrap" align="center" justify="between">
        <Flex gap={1} wrap="wrap" role="group" aria-label="Filtrar por categoría">
          <Button
            size="sm"
            variant={activeCategory === 'all' ? 'primary' : 'outline'}
            aria-pressed={activeCategory === 'all'}
            onClick={() => setSearchParams({})}
          >
            Todos ({CATALOG_ITEMS.length})
          </Button>
          {CATEGORIES.map((cat) => (
            <Button
              key={cat}
              size="sm"
              variant={activeCategory === cat ? 'primary' : 'outline'}
              aria-pressed={activeCategory === cat}
              onClick={() => setSearchParams({ cat })}
            >
              {CATEGORY_LABELS[cat]}
            </Button>
          ))}
        </Flex>

        <div style={{ width: 'min(280px, 100%)' }}>
          <Input
            size="sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Buscar componente por nombre o palabra clave"
            placeholder="Buscar (ej. modal, chart, glitch)…"
            leftAddon={<PixelIcon name="search" size={14} />}
          />
        </div>
      </Flex>

      <div className="docs-catalog-grid">
        {filtered.map((item) => (
          <Card key={item.name} interactive>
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
                onClick={() => copyCli(item.name)}
              >
                CLI
              </Button>
              <Button
                size="sm"
                rightIcon={<PixelIcon name="arrow-right" size={13} />}
                onClick={() => navigate(`/componentes/${item.name}`)}
              >
                Ver ficha
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </Stack>
  );
}
