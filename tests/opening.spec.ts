import type { Page } from '@playwright/test';
import { Book, DESKTOP, expect, test } from './book';

test.use({ viewport: DESKTOP });

/* Para a capa no meio do giro. Perto de quem olha, ela fica mais alta que o livro; por trás, mais baixa. */
async function coverAtHalfTurn(page: Page) {
  return page.evaluate(async () => {
    const cover = document.querySelector('.tome-cover')!;
    let turning: Animation | undefined;
    while (!turning) {
      await new Promise(requestAnimationFrame);
      turning = cover.getAnimations()[0];
    }
    const { delay, duration } = turning.effect!.getComputedTiming();
    turning.pause();
    turning.currentTime = delay! + Number(duration) * 0.45;
    const ratio = cover.getBoundingClientRect().height
      / document.querySelector('.tome-back')!.getBoundingClientRect().height;
    turning.play();
    return ratio;
  });
}

test('a capa gira pela frente do livro, na ida e na volta', async ({ page }) => {
  const book = new Book(page);
  await book.goto();
  await book.cover.click();
  expect(await coverAtHalfTurn(page)).toBeGreaterThan(1.05);
  await expect(book.close).toBeVisible();
  await book.close.click();
  expect(await coverAtHalfTurn(page)).toBeGreaterThan(1.05);
});

test('o livro fecha com a dupla que estava aberta e não deixa cópias', async ({ page }) => {
  const book = new Book(page);
  await book.goto();
  await book.open();
  await book.next.click();
  await book.expectSpread(3);
  await book.close.click();
  // a da direita e, folha por folha, frente e verso; a folha de rosto não tem número
  await expect(page.locator('.tome-page .folio')).toHaveText(['4', '2', '3', '1']);
  await expect(page.locator('.tome-page')).toHaveCount(0);
  await expect(book.reader).toBeHidden();
  await expect(page.locator('body')).not.toHaveClass(/is-reading|is-turning/);
});

test('dá para reabrir enquanto o livro fecha', async ({ page }) => {
  const book = new Book(page);
  await book.goto();
  await book.open();
  for (const wait of [60, 700]) { // antes e depois de o livro aberto sair
    await book.close.click();
    await page.waitForTimeout(wait);
    await page.keyboard.press('Enter'); // o foco já voltou para "Abrir o livro"
    await expect(page.locator('.tome-page')).toHaveCount(0);
    await expect(book.close).toBeVisible();
    await expect(book.close).toBeFocused();
    await page.waitForTimeout(1900); // nada do fechamento anterior pode sobrar
    await expect(book.close).toBeVisible();
    await expect(page.locator('body')).toHaveClass(/is-reading/);
  }
});

test('o texto já está nas páginas enquanto o livro abre', async ({ page }) => {
  const book = new Book(page);
  await book.goto();
  await book.cover.click();
  const faces = page.locator('.tome-page');
  await expect(faces).toHaveText([/Ao longo dessa caminhada/, /Crônicas de um Desenvolvedor\s*Lucas Medeiros/, /Toda grande história/]);

  // ao fim da virada, cada página está onde a leitura vai mostrar a mesma página
  await page.evaluate(async () => {
    await new Promise(requestAnimationFrame);
    document.querySelector('.tome')!.getAnimations({ subtree: true }).forEach(a => { if (a instanceof CSSTransition) a.finish(); });
  });
  const title = (root: string) => page.locator(`${root} .page-title`).first().evaluate(el => {
    const { left, top, width } = el.getBoundingClientRect();
    return [left, top, width];
  });
  const before = await title('.tome-page');
  await expect(book.close).toBeVisible();
  const after = await title('#reader');
  before.forEach((value, i) => expect(Math.abs(value - after[i]!)).toBeLessThan(3));
});
