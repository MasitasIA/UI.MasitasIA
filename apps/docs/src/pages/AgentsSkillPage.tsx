import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Flex,
  Grid,
  PixelIcon,
  Stack,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  useToast,
} from 'masitasui';
import masitasConfig from '@masitasui/config';
import { CATALOG_ITEMS, CATALOG_VERSION } from '../generated/catalog';
import { MASITAS_SKILL_MD } from '../generated/skill';
import { CodeBlock } from '../components/CodeBlock';

const HOMEPAGE = masitasConfig.urls.homepage.replace(/\/+$/, '');
const SKILL_URL = `${HOMEPAGE}/SKILL.md`;
const LLMS_URL = `${HOMEPAGE}/llms.txt`;
const REGISTRY_URL = `${HOMEPAGE}/r/latest/index.json`;

const PROMPT_LEARN = `Aprendé a usar la biblioteca MasitasUI leyendo ${SKILL_URL} (y consultá ${REGISTRY_URL} si necesitás props exactas de un componente).
Guardá esta guía como skill local del proyecto y, cada vez que construyas pantallas o componentes en este repositorio, usá exclusivamente componentes de MasitasUI, sus Design Tokens (--ms-*), @layer masitas y sus convenciones de accesibilidad y responsive.`;

const PROMPT_BUILD = `Usando la skill de MasitasUI (${SKILL_URL}), creá una pantalla de catálogo E-Commerce con barra de búsqueda, filtros, grilla responsive de ProductCard y un carrito lateral en Drawer con CartItem y CartSummary. Instalá los componentes que falten con npx ${masitasConfig.packageName} add.`;

const INSTALL_ANTIGRAVITY_PS = `New-Item -ItemType Directory -Force -Path ".agents/skills/masitasui" | Out-Null
Invoke-WebRequest -Uri "${SKILL_URL}" -OutFile ".agents/skills/masitasui/SKILL.md"`;

const INSTALL_ANTIGRAVITY_SH = `mkdir -p .agents/skills/masitasui
curl -fsSL "${SKILL_URL}" -o .agents/skills/masitasui/SKILL.md`;

const INSTALL_CLAUDE_SH = `mkdir -p .claude/skills/masitasui
curl -fsSL "${SKILL_URL}" -o .claude/skills/masitasui/SKILL.md`;

const INSTALL_CURSOR_RULE = `---
description: Guía oficial para construir interfaces React/TypeScript con MasitasUI (${masitasConfig.packageName})
globs: ["**/*.tsx", "**/*.css"]
alwaysApply: false
---

Consultá la skill oficial en ${SKILL_URL} y el registry JSON en ${REGISTRY_URL}.
Usá componentes de ${masitasConfig.packageName}, tokens --ms-*, @layer masitas, Silkscreen para display, Quicksand para cuerpo y 'use client' en componentes interactivos de Next.js App Router.`;

const INSTALL_CODEX_AGENTS = `## UI — MasitasUI (${masitasConfig.packageName})
- Skill oficial: ${SKILL_URL}
- Índice para LLMs: ${LLMS_URL}
- Registry JSON: ${REGISTRY_URL}
- Instalar componentes con \`npx ${masitasConfig.packageName} add <nombre>\` o importar desde \`${masitasConfig.packageName}\`.
- Personalizar siempre mediante tokens \`--ms-*\` y \`createTheme()\`. Respetar \`@layer masitas\`.`;

export function AgentsSkillPage() {
  const { toast } = useToast();

  const copyText = async (text: string, title: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title, tone: 'success' });
    } catch {
      toast({
        title: 'No se pudo copiar automáticamente',
        description: 'Copiá el contenido manualmente desde el bloque.',
        tone: 'warning',
      });
    }
  };

  const downloadSkill = () => {
    const blob = new Blob([MASITAS_SKILL_MD], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SKILL.md';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast({ title: 'SKILL.md descargado', tone: 'success' });
  };

  return (
    <Stack gap={6}>
      <Stack gap={3}>
        <Flex gap={2} wrap="wrap" align="center">
          <Badge tone="primary" variant="solid">
            SKILL.MD
          </Badge>
          <Badge tone="accent">LLMS.TXT</Badge>
          <Badge tone="neutral">v{CATALOG_VERSION}</Badge>
          <Badge tone="neutral">{CATALOG_ITEMS.length} COMPONENTES</Badge>
        </Flex>
        <h1 className="docs-h1">Agentes de IA y Skill oficial</h1>
        <p className="docs-lead">
          Enseña a tu agente de programación (Antigravity, Claude Code, Cursor, Codex o Copilot) a
          construir interfaces con <strong>MasitasUI</strong> en segundos. La skill se genera
          automáticamente desde el catálogo real y se mantiene sincronizada en cada versión.
        </p>

        <Flex gap={3} wrap="wrap">
          <Button
            variant="primary"
            leftIcon={<PixelIcon name="copy" size={14} />}
            onClick={() => copyText(MASITAS_SKILL_MD, 'SKILL.md completo copiado')}
          >
            Copiar SKILL.md completo
          </Button>
          <Button
            variant="secondary"
            leftIcon={<PixelIcon name="arrow-down" size={14} />}
            onClick={downloadSkill}
          >
            Descargar SKILL.md
          </Button>
          <Button
            variant="outline"
            leftIcon={<PixelIcon name="code" size={14} />}
            onClick={() => copyText(PROMPT_LEARN, 'Prompt copiado al portapapeles')}
          >
            Copiar prompt para tu agente
          </Button>
        </Flex>
      </Stack>

      <Alert tone="info" title="URLs públicas optimizadas para agentes">
        Tu agente puede leer directamente{' '}
        <a href="/SKILL.md" target="_blank" rel="noreferrer">
          <code>{SKILL_URL}</code>
        </a>{' '}
        o el índice liviano{' '}
        <a href="/llms.txt" target="_blank" rel="noreferrer">
          <code>{LLMS_URL}</code>
        </a>{' '}
        con cabeceras CORS abiertas (<code>Access-Control-Allow-Origin: *</code>).
      </Alert>

      <Stack gap={3}>
        <h2 className="docs-h2">1. Pedile a tu agente que aprenda MasitasUI</h2>
        <p className="docs-muted">
          Pegá cualquiera de estos prompts en el chat de tu asistente para que incorpore el catálogo,
          las reglas de <code>@layer masitas</code>, los tokens <code>--ms-*</code> y los comandos
          del CLI antes de escribir código.
        </p>
        <Grid columns={2} gap={4}>
          <Card>
            <CardHeader
              title="Prompt de aprendizaje (onboarding)"
              subtitle="Ideal al iniciar o conectar MasitasUI en un repo"
            />
            <CardBody>
              <CodeBlock label="Prompt para tu agente" code={PROMPT_LEARN} />
            </CardBody>
          </Card>
          <Card>
            <CardHeader
              title="Prompt de creación directa"
              subtitle="Ejemplo para generar una pantalla E-Commerce real"
            />
            <CardBody>
              <CodeBlock label="Prompt de tarea" code={PROMPT_BUILD} />
            </CardBody>
          </Card>
        </Grid>
      </Stack>

      <Divider />

      <Stack gap={3}>
        <h2 className="docs-h2">2. Instalar como Skill local según tu herramienta</h2>
        <Tabs defaultValue="antigravity">
          <TabList aria-label="Herramientas de agentes soportadas">
            <Tab value="antigravity">Antigravity</Tab>
            <Tab value="claude">Claude Code</Tab>
            <Tab value="cursor">Cursor</Tab>
            <Tab value="codex">Codex / Copilot</Tab>
          </TabList>

          <TabPanel value="antigravity">
            <Stack gap={3}>
              <p className="docs-muted">
                Guardá el archivo en <code>.agents/skills/masitasui/SKILL.md</code> dentro de tu
                proyecto para que Antigravity lo cargue automáticamente cuando trabajes con la UI.
              </p>
              <Grid columns={2} gap={3}>
                <CodeBlock
                  label="Windows (PowerShell)"
                  code={INSTALL_ANTIGRAVITY_PS}
                />
                <CodeBlock
                  label="macOS / Linux (Bash)"
                  code={INSTALL_ANTIGRAVITY_SH}
                />
              </Grid>
            </Stack>
          </TabPanel>

          <TabPanel value="claude">
            <Stack gap={3}>
              <p className="docs-muted">
                Claude Code descubre skills en <code>.claude/skills/&lt;nombre&gt;/SKILL.md</code>.
                También podés enlazar <code>{SKILL_URL}</code> desde tu <code>CLAUDE.md</code>.
              </p>
              <CodeBlock label="Instalar en Claude Code" code={INSTALL_CLAUDE_SH} />
            </Stack>
          </TabPanel>

          <TabPanel value="cursor">
            <Stack gap={3}>
              <p className="docs-muted">
                Creá la regla <code>.cursor/rules/masitasui.mdc</code> para que Cursor aplique las
                convenciones de MasitasUI al editar archivos <code>.tsx</code> y <code>.css</code>.
              </p>
              <CodeBlock
                label=".cursor/rules/masitasui.mdc"
                code={INSTALL_CURSOR_RULE}
              />
            </Stack>
          </TabPanel>

          <TabPanel value="codex">
            <Stack gap={3}>
              <p className="docs-muted">
                Agregá este bloque en tu <code>AGENTS.md</code> (Codex / OpenCode) o en{' '}
                <code>.github/copilot-instructions.md</code> (GitHub Copilot).
              </p>
              <CodeBlock
                label="AGENTS.md / copilot-instructions.md"
                code={INSTALL_CODEX_AGENTS}
              />
            </Stack>
          </TabPanel>
        </Tabs>
      </Stack>

      <Divider />

      <Stack gap={3}>
        <h2 className="docs-h2">3. Endpoints legibles por máquinas</h2>
        <Grid columns={3} gap={4}>
          <Card>
            <CardHeader title="/SKILL.md" subtitle="Skill autocontenida" />
            <CardBody>
              <Stack gap={3}>
                <p className="docs-muted">
                  Documento completo con frontmatter YAML, reglas de tokens, SSR, responsive, CLI y
                  los {CATALOG_ITEMS.length} componentes actuales.
                </p>
                <a href="/SKILL.md" target="_blank" rel="noreferrer">
                  Abrir SKILL.md →
                </a>
              </Stack>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="/llms.txt" subtitle="Índice estándar LLMs" />
            <CardBody>
              <Stack gap={3}>
                <p className="docs-muted">
                  Resumen compacto en texto plano con todas las rutas de documentación, guías y
                  enlaces al registry.
                </p>
                <a href="/llms.txt" target="_blank" rel="noreferrer">
                  Abrir llms.txt →
                </a>
              </Stack>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="/r/latest/index.json" subtitle="Registry JSON" />
            <CardBody>
              <Stack gap={3}>
                <p className="docs-muted">
                  Metadatos estructurados de cada componente, sus archivos fuente y dependencias
                  internas para automatizaciones y CLI.
                </p>
                <a href="/r/latest/index.json" target="_blank" rel="noreferrer">
                  Abrir index.json →
                </a>
              </Stack>
            </CardBody>
          </Card>
        </Grid>
      </Stack>

      <Divider />

      <Stack gap={3}>
        <Flex justify="between" align="center" wrap="wrap" gap={2}>
          <h2 className="docs-h2">4. Vista previa de SKILL.md (v{CATALOG_VERSION})</h2>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<PixelIcon name="copy" size={13} />}
            onClick={() => copyText(MASITAS_SKILL_MD, 'SKILL.md copiado')}
          >
            Copiar Markdown
          </Button>
        </Flex>
        <CodeBlock
          label={`SKILL.md — sincronizado automáticamente (${CATALOG_ITEMS.length} componentes)`}
          code={MASITAS_SKILL_MD}
        />
      </Stack>
    </Stack>
  );
}
