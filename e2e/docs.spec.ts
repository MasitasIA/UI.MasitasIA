import { expect, test } from '@playwright/test';

test.describe('MasitasUI Docs — E2E en navegador real', () => {
  test('carga inicio, alterna modo claro/oscuro y abre búsqueda Ctrl+K', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.ms-shatter-divider').first()).toBeVisible();

    const toggleBtn = page.getByRole('button', { name: /Alternar tema claro u oscuro/i });
    await toggleBtn.click();
    const afterFirst = await page.locator('html').getAttribute('data-theme');
    expect(['light', 'dark']).toContain(afterFirst);

    await toggleBtn.click();
    const afterSecond = await page.locator('html').getAttribute('data-theme');
    expect(afterSecond).not.toBe(afterFirst);

    await page.keyboard.press('Control+k');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');

    expect(errors).toHaveLength(0);
  });

  test('prueba el laboratorio de bordes (/bordes) y el exportador en /temas', async ({ page }) => {
    await page.goto('/bordes');
    await expect(
      page.getByRole('heading', { name: /Bordes redondeados y círculos Pixel Art/i }),
    ).toBeVisible();
    await page.getByRole('button', { name: /Pixel\+ \(2 pasos\)/i }).click();
    await expect(page.locator('.ms-corners-pixel-lg').first()).toBeVisible();

    await page.getByRole('button', { name: /Círculo \(circle\)/i }).click();
    await expect(page.locator('.ms-corners-circle').first()).toBeVisible();

    await page.getByRole('button', { name: 'Bevel 3D', exact: true }).click();
    await expect(page.locator('.ms-border-bevel').first()).toBeVisible();

    await page.goto('/temas');
    await expect(page.getByRole('heading', { name: /Exportador de Temas/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Descargar tokens\.override\.css/i })).toBeVisible();
    await expect(page.getByText('MODO CLARO', { exact: true })).toBeVisible();
    await expect(page.getByText('MODO OSCURO', { exact: true })).toBeVisible();
  });

  test('muestra el roadmap con v1.0.0 estable y carga componentes como PixelFrame', async ({
    page,
  }) => {
    await page.goto('/roadmap');
    await expect(page.getByRole('heading', { name: /Roadmap y pendientes/i })).toBeVisible();
    await expect(page.locator('main').getByText('ESTABLE · SERIE 1.x')).toBeVisible();

    await page.goto('/componentes/pixel-frame');
    await expect(page.getByRole('heading', { name: 'PixelFrame' })).toBeVisible();
    await expect(page.locator('.ms-frame').first()).toBeVisible();

    await page.goto('/componentes/pixel-shatter');
    await expect(page.getByRole('heading', { name: 'PixelShatter' })).toBeVisible();
    await expect(page.locator('.ms-shatter-divider').first()).toBeVisible();
  });

  test('aplica CSS en vivo en el sandbox de LiveEditor (variables de componente y --ms-px)', async ({
    page,
  }) => {
    await page.goto('/componentes/button');
    await expect(page.locator('.docs-live__bar .ms-badge').first()).toHaveText(/SANDBOX ACTIVO/i, {
      timeout: 10000,
    });

    const frame = page.frameLocator('iframe.docs-live__iframe').first();
    const firstBtn = frame.locator('button.ms-btn').first();
    await expect(firstBtn).toBeVisible();

    await page.getByRole('button', { name: 'CSS en vivo', exact: true }).click();
    await page
      .locator('.docs-live__textarea')
      .fill('.live-scope {\n  --ms-btn-bg: rgb(0, 128, 0);\n  --ms-px: 4px;\n}');

    await expect
      .poll(() => firstBtn.evaluate((el) => getComputedStyle(el).backgroundColor))
      .toBe('rgb(0, 128, 0)');

    await expect
      .poll(() => firstBtn.evaluate((el) => getComputedStyle(el).getPropertyValue('--ms-px').trim()))
      .toBe('4px');

    // Verificar también en Avatar (componente sin cssVars propias) usando los botones rápidos
    await page.goto('/componentes/avatar');
    await expect(page.locator('.docs-live__bar .ms-badge').first()).toHaveText(/SANDBOX ACTIVO/i, {
      timeout: 10000,
    });
    const avatarFrame = page.frameLocator('iframe.docs-live__iframe').first();
    const firstAvatar = avatarFrame.locator('.ms-avatar').first();
    await expect(firstAvatar).toBeVisible();

    await page.getByRole('button', { name: 'CSS en vivo', exact: true }).click();
    await page.getByRole('button', { name: 'Paleta violeta', exact: true }).click();

    await expect
      .poll(() => firstAvatar.evaluate((el) => getComputedStyle(el).borderTopColor))
      .toBe('rgb(76, 29, 149)');
  });

  test('móvil (390x844): menú hamburguesa único, Drawer funcional y sin overflow horizontal', async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.ms-shatter-divider').first()).toBeVisible();

    // Verificar ausencia de overflow horizontal en viewport móvil
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(hasOverflow).toBe(false);

    // Un único botón de menú móvil visible que abre el Drawer de navegación
    const menuBtn = page.getByRole('button', { name: /Abrir menú lateral/i });
    await expect(menuBtn).toBeVisible();
    await menuBtn.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');

    await context.close();
  });

  test('Responsive Preview, Comparador 2D, galería /ejemplos (8 blocks) y nuevas guías v1.1.0', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    // Responsive Preview + Comparador 2D en /componentes/button
    await page.goto('/componentes/button');
    await expect(page.locator('.docs-live__bar .ms-badge').first()).toHaveText(/SANDBOX ACTIVO/i, {
      timeout: 10000,
    });
    await page.getByRole('button', { name: 'Móvil (375px)', exact: true }).click();
    await expect(page.locator('iframe.docs-live__iframe')).toHaveCSS('width', '375px');

    await page.getByRole('button', { name: /Comparar variantes, estados y temas/i }).click();
    await expect(page.locator('.docs-matrix-2d')).toBeVisible();

    // Galería de 8 blocks en /ejemplos
    await page.goto('/ejemplos');
    await expect(page.getByRole('heading', { name: /Ejemplos Prácticos y Blocks CLI/i })).toBeVisible();
    await page.getByRole('button', { name: 'E-commerce', exact: true }).click();
    await expect(page.getByText('Ficha de Producto E-commerce')).toBeVisible();
    await expect(page.getByText('Checkout y Carrito E-commerce')).toBeVisible();

    // Nuevas guías profesionales
    for (const [route, heading] of [
      ['/guia', /Patrones y buenas prácticas/i],
      ['/tokens', /Design Tokens y Personalización CSS/i],
      ['/responsive', /Diseño Responsive en MasitasUI/i],
      ['/accesibilidad', /Accesibilidad en MasitasUI/i],
      ['/hooks', /Hooks y Utilidades/i],
      ['/arquitectura', /Arquitectura, Convenciones y Contribución/i],
    ] as const) {
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    }

    expect(errors).toHaveLength(0);
  });

  test('tablet (768x1024): botón de bordes sin texto duplicado ("Borde: Pixelpx")', async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width: 768, height: 1024 } });
    const page = await context.newPage();

    await page.goto('/componentes');
    const borderBtn = page.getByRole('button', { name: /Cambiar estilo de bordes/i });
    await expect(borderBtn).toBeVisible();
    const visibleText = (await borderBtn.innerText()).trim();
    expect(visibleText).not.toContain('px');

    await context.close();
  });

  test('v1.1.1 responsive: cero overflow horizontal en 360px móvil y 768px tablet en páginas clave', async ({
    browser,
  }) => {
    const routes = [
      '/',
      '/componentes',
      '/ejemplos',
      '/agentes',
      '/recursos',
      '/temas',
      '/bordes',
      '/tokens',
      '/componentes/button',
      '/componentes/donut-chart',
      '/componentes/pixel-inventory',
    ];

    for (const vp of [
      { width: 360, height: 800 },
      { width: 768, height: 1024 },
    ]) {
      const context = await browser.newContext({ viewport: vp });
      const page = await context.newPage();

      for (const route of routes) {
        await page.goto(route);
        await page.waitForLoadState('networkidle');
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `Overflow en ${route} @ ${vp.width}px`).toBeLessThanOrEqual(1);
      }

      await context.close();
    }
  });

  test('v1.2.0: categoría Cursor Effects, ficha PixelCursorTrail y toggle de estela en Home', async ({
    page,
  }) => {
    await page.goto('/');
    const trailToggle = page.getByRole('button', { name: /Estela de píxeles: OFF/i });
    await expect(trailToggle).toBeVisible();
    await trailToggle.click();
    await expect(page.getByRole('button', { name: /Estela de píxeles: ON/i })).toBeVisible();
    await expect(page.locator('.ms-cursor-trail__canvas--global')).toBeVisible();

    await page.goto('/componentes?cat=cursor-effects');
    await expect(page.getByRole('heading', { name: /Catálogo de Componentes \(5\)/i })).toBeVisible();

    await page.goto('/componentes/pixel-cursor-trail');
    await expect(page.getByRole('heading', { name: 'PixelCursorTrail' })).toBeVisible();
  });

  test('v1.3.0: categoría Media & Content (6) y categorías colapsadas por defecto en sidebar', async ({
    page,
  }) => {
    await page.goto('/componentes?cat=media');
    await expect(page.getByRole('heading', { name: /Catálogo de Componentes \(6\)/i })).toBeVisible();

    // Las categorías del sidebar arrancan colapsadas por defecto
    const mediaToggle = page.locator('.docs-sidebar-wrap .docs-sidebar-cat__btn', {
      hasText: 'Media & Content',
    });
    await expect(mediaToggle).toHaveAttribute('aria-expanded', 'false');
    await mediaToggle.click();
    await expect(mediaToggle).toHaveAttribute('aria-expanded', 'true');
    await expect(
      page.locator('.docs-sidebar-wrap .docs-sidebar-cat__list').getByText('PixelImageCompare'),
    ).toBeVisible();

    await page.goto('/componentes/pixel-image-compare');
    await expect(page.getByRole('heading', { name: 'PixelImageCompare' })).toBeVisible();
    await expect(page.getByRole('slider', { name: /Comparador antes y después/i }).first()).toBeVisible();
  });

  test('v1.4.0: categoría E-Commerce (6), ProductCard y Storefront con fotos reales', async ({
    page,
  }) => {
    await page.goto('/componentes?cat=ecommerce');
    await expect(page.getByRole('heading', { name: /Catálogo de Componentes \(6\)/i })).toBeVisible();

    await page.goto('/componentes/product-card');
    await expect(page.getByRole('heading', { name: 'ProductCard' })).toBeVisible();
    const cardImg = page.locator('.ms-prod-card__img').first();
    await expect(cardImg).toBeVisible();
    await cardImg.scrollIntoViewIfNeeded();
    await expect
      .poll(() => cardImg.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0), {
        message: 'Foto de ProductCard cargada',
      })
      .toBe(true);

    await page.goto('/ejemplos');
    await expect(page.getByRole('heading', { name: /Tienda E-Commerce Completa/i })).toBeVisible();
    const storefrontImgs = page.locator('.ms-prod-card__img');
    await expect(storefrontImgs.first()).toBeVisible();
    const count = await storefrontImgs.count();
    expect(count).toBeGreaterThanOrEqual(4);
    for (let i = 0; i < 4; i++) {
      const img = storefrontImgs.nth(i);
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0), {
          message: `Foto de producto #${i + 1} cargada`,
        })
        .toBe(true);
    }
  });

  test('v1.4.1: sección Agentes y Skill IA (/agentes + /SKILL.md + /llms.txt) y Recursos (/recursos)', async ({
    page,
    request,
  }) => {
    const skillRes = await request.get('/SKILL.md');
    expect(skillRes.status()).toBe(200);
    const skillText = await skillRes.text();
    expect(skillText).toContain('name: masitasui');
    expect(skillText).toContain('103 componentes');

    const llmsRes = await request.get('/llms.txt');
    expect(llmsRes.status()).toBe(200);
    expect(await llmsRes.text()).toContain('/SKILL.md');

    await page.goto('/agentes');
    await expect(page.getByRole('heading', { name: /Agentes de IA y Skill oficial/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Copiar SKILL\.md completo/i })).toBeVisible();

    await page.goto('/recursos');
    await expect(
      page.getByRole('heading', { name: /Fuentes, Paletas e Íconos recomendados/i }),
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Silkscreen + Quicksand' })).toBeVisible();

    await page.getByRole('tab', { name: /Paletas/i }).click();
    await expect(page.getByText('Carmesí Storefront')).toBeVisible();

    await page.getByRole('tab', { name: /Íconos/i }).click();
    await expect(page.getByRole('heading', { name: 'Pixelarticons' })).toBeVisible();
    await page.getByPlaceholder('Filtrar íconos…').fill('heart');
    await expect(page.getByRole('button', { name: 'heart' })).toBeVisible();
  });
});
