import AxeBuilder from '@axe-core/playwright';
import { Book, DESKTOP, PHONE, expect, test } from './book';

for (const [device, viewport] of [['computador', DESKTOP], ['celular', PHONE]] as const) {
  test.describe(`acessibilidade no ${device}`, () => {
    test.use({ viewport, contextOptions: { reducedMotion: 'reduce' } });

    const scan = async (page: ConstructorParameters<typeof AxeBuilder>[0]['page']) => {
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      return violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join(' | ')}`);
    };

    test('capa', async ({ page }) => {
      await new Book(page).goto();
      expect(await scan(page)).toEqual([]);
    });

    test('Versão rápida', async ({ page }) => {
      const book = new Book(page);
      await book.goto();
      await book.quick.click();
      expect(await scan(page)).toEqual([]);
    });

    test('relato', async ({ page }) => {
      await page.goto('/projetos/plataforma-de-ingressos/');
      expect(await scan(page)).toEqual([]);
    });

    test('leitura', async ({ page }) => {
      const book = new Book(page);
      await book.goto();
      await book.open();
      await book.tab('Missões').click();
      expect(await scan(page)).toEqual([]);
    });
  });
}
