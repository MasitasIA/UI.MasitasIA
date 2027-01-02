# Guía de contribución — MasitasUI (`@masitasia/ui`)

Gracias por interesarte en mejorar **MasitasUI**. Este proyecto open source es mantenido por **MasitasIA** bajo licencia MIT.

## Requisitos previos

- **Node.js** `>= 18.17` (recomendado Node `20` o `22` LTS)
- **npm** `>= 9`

## Puesta en marcha local

```bash
git clone https://github.com/masitasia/UI.MasitasIA.git
cd UI.MasitasIA
npm install
npm run dev
```

## Convenciones obligatorias

1. **Cero dependencias de runtime** en `packages/masitasui`: todo componente se construye con React, TypeScript, HTML semántico, CSS puro, SVG inline o Canvas programático.
2. **Aislamiento CSS**: cada hoja de estilos de componente debe estar envuelta en `@layer masitas` y usar variables `--ms-*` (nunca editar `tokens.css` a mano; editar `packages/masitasui/src/lib/design-tokens.ts` o `scripts/generate-tokens.ts` y correr `npx tsx scripts/generate-tokens.ts`).
3. **Sin imports desde el barrel**: dentro de `packages/masitasui/src/` usar siempre rutas relativas directas.
4. **Compatibilidad SSR**: todo componente que use hooks o APIs del DOM debe comenzar con `'use client';` y proteger accesos a `window`/`document`.
5. **Accesibilidad WCAG 2.2 AA**: incluir notas `a11y` en `<name>.meta.ts`, soportar navegación por teclado y respetar `prefers-reduced-motion` y `forced-colors: active`.
6. **Fuente única de verdad**: cada componente vive en `packages/masitasui/src/<categoría>/<kebab-name>/` con `.tsx`, `.css`, `.meta.ts` y `examples/basic.tsx`.

## Verificación obligatoria antes de abrir un Pull Request

```bash
npm run build
npm run validate
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run verify:pack
npm run test:browser
```

Todos los comandos deben finalizar con código de salida `0`.
