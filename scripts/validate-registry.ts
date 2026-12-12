/**
 * Valida las reglas de independencia y consistencia del registry:
 * 1. Prohibidos los barrels (`index`) dentro de componentes y utilidades.
 * 2. Todos los imports relativos apuntan a items conocidos del registry.
 * 3. Grafo de `registryDependencies` acíclico y con todos los nodos existentes.
 * 4. Hojas CSS de componentes dentro de `@layer masitas` y sin selectores globales desnudos.
 * 5. Los hashes de `apps/docs/public/r/v1/*.json` coinciden con la fuente actual.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { REGISTRY_OUT, SRC } from './lib/paths';
import { analyzeModule, scanRegistry } from './lib/registry-scanner';

const errors: string[] = [];
const items = await scanRegistry({ includeJs: false });
const byName = new Map(items.map((i) => [i.name, i]));

for (const item of items) {
  for (const dep of item.registryDependencies) {
    if (!byName.has(dep)) {
      errors.push(`[${item.name}] registryDependency inexistente: "${dep}".`);
    }
  }

  for (const file of item.files) {
    const abs = join(SRC, file.path);
    if (file.type === 'style' && item.name !== 'tokens') {
      if (!file.content.includes('@layer masitas')) {
        errors.push(`[${item.name}] ${file.path} debe envolver sus reglas en @layer masitas.`);
      }
      // Verificar que no haya selectores globales de elementos en el tope (body, html, button, *)
      const stripped = file.content
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/@keyframes[\s\S]*?\{[\s\S]*?\}\s*\}/g, '');
      if (/^\s*(body|html|\*)\s*\{/m.test(stripped)) {
        errors.push(`[${item.name}] ${file.path} contiene selectores globales prohibidos.`);
      }
    }

    if (file.type === 'component' || file.type === 'lib') {
      const info = analyzeModule(file.content, abs);
      for (const spec of info.imports) {
        if (spec === 'masitasui' || /(^|\/)index(\.(ts|tsx|js))?$/.test(spec)) {
          errors.push(`[${item.name}] ${file.path} importa un barrel prohibido: "${spec}".`);
        }
        if (spec.startsWith('.') && !spec.endsWith('.css')) {
          const targetBase = resolve(dirname(abs), spec);
          const exists =
            existsSync(`${targetBase}.ts`) ||
            existsSync(`${targetBase}.tsx`) ||
            existsSync(targetBase);
          if (!exists) {
            errors.push(`[${item.name}] ${file.path} importa ruta inexistente: "${spec}".`);
          }
        }
      }
    }
  }

  // Verificar sincronización con public/r/v1/<name>.json si ya fue generado
  const builtJsonPath = join(REGISTRY_OUT, 'v1', `${item.name}.json`);
  if (!existsSync(builtJsonPath)) {
    errors.push(`[${item.name}] falta el manifiesto generado en public/r/v1/${item.name}.json (ejecutá npm run registry).`);
  } else {
    const built = JSON.parse(readFileSync(builtJsonPath, 'utf8')) as { hash: string };
    if (built.hash !== item.hash) {
      errors.push(
        `[${item.name}] public/r/v1/${item.name}.json está desactualizado (${built.hash} !== ${item.hash}). Ejecutá npm run registry.`,
      );
    }
  }
}

// Detección de ciclos en registryDependencies
const visiting = new Set<string>();
const visited = new Set<string>();

function visit(name: string, stack: string[]) {
  if (visited.has(name)) return;
  if (visiting.has(name)) {
    errors.push(`Ciclo detectado en registryDependencies: ${[...stack, name].join(' -> ')}`);
    return;
  }
  visiting.add(name);
  const item = byName.get(name);
  if (item) {
    for (const dep of item.registryDependencies) {
      visit(dep, [...stack, name]);
    }
  }
  visiting.delete(name);
  visited.add(name);
}

for (const item of items) visit(item.name, []);

if (errors.length > 0) {
  console.error('Falló la validación del registry:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(`Validación del registry OK (${items.length} items verificados, sin ciclos ni barrels).`);
