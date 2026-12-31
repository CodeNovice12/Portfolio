import { Book, DESKTOP, PHONE, expect, test } from './book';

/* Compara com as imagens de tests/referencias. Mudou o visual de propósito?
   Rode "npm run test:update" e confira as imagens novas no PR. */
test.describe('visual no computador', () => {
  test.use({ viewport: DESKTOP, contextOptions: { reducedMotion: 'reduce' } });

  test('capa', async ({ page }) => {
    await new Book(page).goto();
    await expect(page).toHaveScreenshot('computador-capa.png');
  });

  test('relato', async ({ page }) => {
    await page.goto('/projetos/roteirizador/', { waitUntil: 'networkidle' });
    await expect(page).toHaveScreenshot('computador-relato.png');
  });

  // um capítulo com capitular e uma dupla de projetos: juntas, usam todas as peças
  for (const [name, tab, forward] of [['capitulo', 'Origens', 0], ['projetos', 'Missões', 2]] as const) {
    test(`páginas: ${name}`, async ({ page }) => {
      const book = new Book(page);
      await book.goto();
      await book.open();
      await book.tab(tab).click();
      for (let i = 0; i < forward; i++) await book.next.click();
      await expect(page).toHaveScreenshot(`computador-${name}.png`);
    });
  }
});

test.describe('visual no celular', () => {
  test.use({ viewport: PHONE, isMobile: true, hasTouch: true, contextOptions: { reducedMotion: 'reduce' } });

  test('capa', async ({ page }) => {
    await new Book(page).goto();
    await expect(page).toHaveScreenshot('celular-capa.png');
  });

  test('leitura', async ({ page }) => {
    const book = new Book(page);
    await book.goto();
    await book.open();
    await book.tab('Origens').tap();
    await expect(page).toHaveScreenshot('celular-capitulo.png');
  });
});
