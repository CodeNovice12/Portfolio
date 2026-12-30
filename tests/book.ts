import { test as base, expect, type Page } from '@playwright/test';

export { expect };

export const TOTAL_PAGES = 28;
export const TABS = ['Origens', 'Arsenal', 'Missões', 'Em curso', 'Guildas', 'Estudos', 'Contato'];

export const DESKTOP = { width: 1366, height: 768 };
export const PHONE = { width: 390, height: 844 };

/* Todo teste falha se a página soltar um erro ou pedir um arquivo que não existe. */
export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on('pageerror', e => problems.push(`erro: ${e.message}`));
      page.on('response', r => r.status() >= 400 && problems.push(`${r.status()}: ${r.url()}`));
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

/* O livro usado como um visitante usaria: só botões, abas e teclado. */
export class Book {
  constructor(readonly page: Page) {}

  get cover() { return this.page.getByRole('button', { name: 'Abrir o livro' }); }
  get quick() { return this.page.getByRole('button', { name: 'Versão rápida' }); }
  get next() { return this.page.getByRole('button', { name: 'Próxima página' }); }
  get previous() { return this.page.getByRole('button', { name: 'Página anterior' }); }
  get close() { return this.page.getByRole('button', { name: 'Fechar o livro' }); }
  get reader() { return this.page.locator('#reader'); }
  get landing() { return this.page.locator('#landing'); }
  get status() { return this.page.locator('#pageStatus'); }

  tab = (name: string) => this.page.getByRole('navigation').getByRole('button', { name, exact: true });

  async goto() {
    await this.page.goto('/', { waitUntil: 'networkidle' });
    await this.page.evaluate(() => document.fonts.ready);
  }

  async open() {
    await this.cover.click();
    await expect(this.close).toBeVisible();
    await expect(this.landing).toBeHidden();
  }

  async expectTab(name: string) {
    await expect(this.tab(name)).toHaveAttribute('aria-current', 'true');
  }

  async expectSpread(left: number) {
    await expect(this.status).toHaveText(`${left} e ${left + 1} de ${TOTAL_PAGES}`);
  }

  fitsWidth = () => this.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  fitsHeight = () => this.page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight);
}
