import { expect, test } from '@playwright/test';

test.describe('MasitasUI Docs — E2E en navegador real', () => {
  test('carga inicio, alterna modo claro/oscuro y abre búsqueda Ctrl+K', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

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
    await expect(page.getByRole('heading', { name: /Bordes redondeados Pixel Art/i })).toBeVisible();
    await page.getByRole('button', { name: /Pixel\+ \(2 escalones\)/i }).click();
    await expect(page.locator('.ms-corners-pixel-lg').first()).toBeVisible();

    await page.goto('/temas');
    await expect(page.getByRole('heading', { name: /Exportador de Temas/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Descargar tokens\.override\.css/i })).toBeVisible();
    await expect(page.getByText('MODO CLARO', { exact: true })).toBeVisible();
    await expect(page.getByText('MODO OSCURO', { exact: true })).toBeVisible();
  });

  test('muestra el roadmap con foco v0.7.0 y carga LiveEditor sandbox en un componente', async ({
    page,
  }) => {
    await page.goto('/roadmap');
    await expect(page.getByRole('heading', { name: /Roadmap y pendientes/i })).toBeVisible();
    await expect(page.locator('main').getByText('PRÓXIMA: v0.7.0')).toBeVisible();

    await page.goto('/componentes/pixel-crafting-grid');
    await expect(page.getByRole('heading', { name: 'PixelCraftingGrid' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Craftear' }).first()).toBeVisible();
  });
});
