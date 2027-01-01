import type { Page } from '@playwright/test';
import { Book, DESKTOP, expect, test } from './book';

test.use({ viewport: DESKTOP });

/* Pontos do livro em frações da página: -1 borda esquerda, 0 lombada, 1 borda direita. */
async function pages(page: Page) {
  const box = (await page.locator('.pages').boundingBox())!;
  const width = box.width / 2;
  return (x: number) => [box.x + width + x * width, box.y + box.height / 2] as const;
}

async function openAt(page: Page, tab?: string) {
  const book = new Book(page);
  await book.goto();
  await book.open();
  if (tab) await book.tab(tab).click();
  await expect(page.locator('.leaf')).toHaveCount(0);
  return { book, at: await pages(page) };
}

async function drag(page: Page, from: readonly [number, number], to: readonly [number, number]) {
  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move(...to, { steps: 12 });
  await page.mouse.move(...to); // para antes de soltar: não é um arremesso
  await page.mouse.up();
}

test('puxar a folha até o outro lado vira a página, nas duas direções', async ({ page }) => {
  const { book, at } = await openAt(page);
  await drag(page, at(0.98), at(-0.6));
  await book.expectSpread(3);
  await expect(page.locator('.leaf')).toHaveCount(0);
  await drag(page, at(-0.98), at(0.6));
  await book.expectSpread(1);
});

test('soltar a folha no começo devolve a página', async ({ page }) => {
  const { book, at } = await openAt(page);
  await drag(page, at(0.98), at(0.8));
  await expect(page.locator('.leaf')).toHaveCount(0);
  await book.expectSpread(1);
});

test('um clique na borda vira a página', async ({ page }) => {
  const { book, at } = await openAt(page);
  await page.mouse.click(...at(0.98));
  await book.expectSpread(3);
});

test('na primeira página não há o que puxar para trás', async ({ page }) => {
  const { book, at } = await openAt(page);
  await drag(page, at(-0.98), at(0.6));
  await expect(page.locator('.leaf')).toHaveCount(0);
  await book.expectSpread(1);
});

test('virar depressa não perde a conta nem deixa folha no ar', async ({ page }) => {
  const { book } = await openAt(page);
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowLeft');
  await book.expectSpread(9);
  await expect(page.locator('.leaf')).toHaveCount(0);
  await expect(page.locator('.pages > .sheet:visible')).toHaveCount(2);
});

test('fechar o livro com a folha na mão não quebra', async ({ page }) => {
  const { book, at } = await openAt(page, 'Missões');
  await page.mouse.move(...at(0.98));
  await page.mouse.down();
  await page.mouse.move(...at(0), { steps: 5 });
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(book.landing).toBeVisible();
  await book.open();
  await book.expectSpread(1);
});

test('pular capítulos vira folhas escritas, na ordem do livro', async ({ page }) => {
  const book = new Book(page);
  await book.goto();
  await book.open();
  // a primeira tira de cada folha tem a página inteira da frente e do verso
  const folios = () => page.locator('.leaf').evaluateAll(leaves => leaves.map(leaf =>
    [...leaf.firstElementChild!.querySelectorAll('.folio')].map(folio => Number(folio.textContent))));
  const jump = async (tab: number) => {
    await page.locator('#readerTabs button').nth(tab).click();
    return folios();
  };
  const check = (turning: number[][]) => {
    expect(turning).toHaveLength(3);
    turning.forEach(([front, back]) => expect(back).toBe(front! + 1));
    const fronts = turning.map(([front]) => front!);
    expect(fronts).toEqual([...new Set(fronts)].sort((a, b) => a - b));
    expect(fronts[0]).toBeLessThanOrEqual(4);
  };
  check(await jump(6));
  await expect(page.locator('.leaf')).toHaveCount(0);
  check(await jump(0));
});
