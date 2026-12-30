import { Book, DESKTOP, PHONE, expect, test } from './book';

test.describe('sem JavaScript', () => {
  test.use({ viewport: DESKTOP, javaScriptEnabled: false });

  test('o livro inteiro aparece como texto', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'As Origens' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'O Assento Disputado' })).toBeVisible();
    await expect(page.getByRole('button')).toHaveCount(0);
  });
});

test.describe('sem a biblioteca de virar página', () => {
  test.use({ viewport: DESKTOP });

  test('o livro abre em texto corrido', async ({ page }) => {
    await page.route('**/page-flip*.js', r => r.abort());
    const book = new Book(page);
    await book.goto();
    await book.open();
    await expect(book.reader).toHaveClass(/is-scroll/);
  });
});

/* Limites do que o visitante baixa ao entrar. Passou? Veja o que cresceu antes de aumentar. */
for (const [device, viewport, limit] of [['computador', DESKTOP, 400], ['celular', PHONE, 350]] as const) {
  test.describe(`peso no ${device}`, () => {
    test.use({ viewport });

    test(`até ${limit} KB`, async ({ page }) => {
      const sizes: Record<string, number> = {};
      page.on('response', async r => { sizes[r.url()] = (await r.body()).length; });
      await new Book(page).goto();
      const total = Object.values(sizes).reduce((a, b) => a + b, 0) / 1024;
      console.log(`${device}: ${total.toFixed(0)} KB`);
      expect(total, JSON.stringify(sizes, null, 2)).toBeLessThan(limit);
    });
  });
}
