import { Book, DESKTOP, PHONE, TABS, TOTAL_PAGES, expect, test } from './book';

test.describe('no computador', () => {
  test.use({ viewport: DESKTOP });

  test('abre como livro e vira a página por botão e teclado', async ({ page }) => {
    const book = new Book(page);
    await book.goto();
    await book.open();
    await expect(book.reader).toHaveClass(/is-flip/);
    await book.expectSpread(1);
    await expect(book.previous).toBeDisabled();

    await book.next.click();
    await book.expectSpread(3);
    await book.expectTab('Origens');

    await page.keyboard.press('ArrowLeft');
    await book.expectSpread(1);
  });

  test('cada aba leva ao seu capítulo, e a última encerra o livro', async ({ page }) => {
    const book = new Book(page);
    await book.goto();
    await book.open();
    for (const name of TABS) {
      await book.tab(name).click();
      await book.expectTab(name);
    }
    await book.expectSpread(TOTAL_PAGES - 1);
    await expect(book.next).toBeDisabled();
  });

  test('os links dentro da página funcionam', async ({ page, context }) => {
    await context.route('https://github.com/**', r => r.fulfill({ body: 'ok' }));
    const book = new Book(page);
    await book.goto();
    await book.open();
    await book.tab('Contato').click();
    const popup = page.waitForEvent('popup');
    await book.reader.getByRole('link', { name: 'GitHub' }).click();
    expect((await popup).url()).toContain('github.com');
  });

  test('Esc fecha o livro e devolve o foco, mesmo durante a abertura', async ({ page }) => {
    const book = new Book(page);
    await book.goto();
    await book.open();
    await page.keyboard.press('Escape');
    await expect(book.landing).toBeVisible();
    await expect(book.cover).toBeFocused();

    await book.cover.click();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(2300); // mais que a abertura inteira
    await expect(book.landing).toBeVisible();
    await expect(book.reader).toBeHidden();
  });

  test('um clique pula a abertura', async ({ page }) => {
    const book = new Book(page);
    await book.goto();
    await book.cover.click();
    await page.waitForTimeout(300);
    await page.mouse.click(300, 60);
    await expect(book.close).toBeVisible({ timeout: 900 });
  });

  test('mudar o tamanho da janela troca o modo e guarda a posição', async ({ page }) => {
    const book = new Book(page);
    await book.goto();
    await book.open();
    await book.tab('Guildas').click();
    await page.setViewportSize({ width: 800, height: 768 });
    await expect(book.reader).toHaveClass(/is-scroll/);
    await page.setViewportSize(DESKTOP);
    await expect(book.reader).toHaveClass(/is-flip/);
    await book.expectTab('Guildas');
  });

  test('a Versão rápida mostra três projetos e o contato', async ({ page }) => {
    const book = new Book(page);
    await book.goto();
    await book.quick.click();
    const dialog = page.getByRole('dialog', { name: 'Versão rápida' });
    await expect(dialog.locator('.project')).toHaveCount(3);
    await expect(dialog.getByRole('link', { name: 'GitHub' })).toBeVisible();
    await expect(dialog.getByRole('link', { name: 'LinkedIn' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });
});

test.describe('com movimento reduzido', () => {
  test.use({ viewport: DESKTOP, contextOptions: { reducedMotion: 'reduce' } });

  test('abre e troca de página sem animação', async ({ page }) => {
    const book = new Book(page);
    await book.goto();
    await book.cover.click();
    await expect(book.close).toBeVisible({ timeout: 900 });
    await book.next.click();
    await book.expectSpread(3);
  });
});

test.describe('no celular', () => {
  test.use({ viewport: PHONE, isMobile: true, hasTouch: true });

  test('lê em texto corrido, com as abas acompanhando', async ({ page }) => {
    const book = new Book(page);
    await book.goto();
    await book.cover.tap();
    await expect(book.reader).toHaveClass(/is-scroll/);
    for (const name of TABS) {
      await book.tab(name).tap();
      await book.expectTab(name);
    }
    await book.close.tap();
    await expect(book.landing).toBeVisible();
  });
});
