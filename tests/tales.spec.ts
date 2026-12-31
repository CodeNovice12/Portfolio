import { Book, DESKTOP, PHONE, expect, test } from './book';

const TALES = [
  { id: 'plataforma-de-ingressos', title: 'O Assento Disputado', spread: 13 },
  { id: 'roteirizador', title: 'As Rotas do Dia', spread: 13 },
  { id: 'encomendas-confeitaria', title: 'Os Doces de Encomenda', spread: 15 },
];

test.describe('relatos no computador', () => {
  test.use({ viewport: DESKTOP, contextOptions: { reducedMotion: 'reduce' } });

  for (const { id, title, spread } of TALES) {
    test(`${title}: sai do livro e volta para a mesma página`, async ({ page }) => {
      const book = new Book(page);
      await book.goto();
      await book.open();
      await book.tab('Missões').click();
      const link = book.reader.locator(`a[href="/projetos/${id}/"]:visible`);
      while (!(await link.count())) await book.next.click();
      await book.expectSpread(spread);

      await link.click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
      await expect(page).toHaveTitle(new RegExp(title));

      await page.getByRole('link', { name: 'Voltar ao livro' }).click();
      await expect(book.close).toBeVisible();
      await book.expectSpread(spread);
    });
  }

  test('o botão voltar do navegador também volta para a página', async ({ page }) => {
    const book = new Book(page);
    await page.goto('/#roteirizador');
    await book.reader.locator('a[href="/projetos/roteirizador/"]:visible').click();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.goBack();
    await book.expectSpread(13);
  });

  test('um endereço que não existe abre a capa', async ({ page }) => {
    await page.goto('/#nada');
    await expect(new Book(page).cover).toBeVisible();
  });
});

test.describe('relatos no celular', () => {
  test.use({ viewport: PHONE, isMobile: true, hasTouch: true });

  for (const { id } of TALES) {
    test(`${id}: cabe na largura e volta ao projeto`, async ({ page }) => {
      const book = new Book(page);
      await page.goto(`/projetos/${id}/`);
      expect(await book.fitsWidth()).toBe(true);
      await page.getByRole('link', { name: 'Voltar ao livro' }).tap();
      await expect(book.reader.locator(`[data-projeto="${id}"]`)).toBeInViewport();
    });
  }
});
