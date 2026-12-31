import { Book, TOTAL_PAGES, expect, test } from './book';

const BOOK_SIZES = [
  [1240, 620], [1240, 700], [1280, 720], [1366, 650], [1366, 768], [1440, 900], [1920, 1080],
];
const TEXT_SIZES = [[320, 640], [390, 844], [820, 1180]];

test.describe('livro aberto', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  for (const [width, height] of BOOK_SIZES) {
    test(`${width}x${height}: nenhum texto é cortado`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const book = new Book(page);
      await book.goto();
      expect(await book.fitsWidth()).toBe(true);
      await book.open();
      expect(await book.fitsWidth() && await book.fitsHeight()).toBe(true);

      for (let left = 1; left <= TOTAL_PAGES; left += 2) {
        await book.expectSpread(left);
        const gaps: number[] = [];
        for (const index of [left - 1, left]) {
          const sheet = page.locator('.sheet').nth(index);
          await expect(sheet).toBeVisible();
          // espaço entre a última linha e o número da página
          gaps.push(await sheet.evaluate(el => {
            const last = el.querySelector('.sheet-inner')!.lastElementChild!;
            const folio = el.querySelector('.folio')!;
            return folio.getBoundingClientRect().top - last.getBoundingClientRect().bottom;
          }));
        }
        expect(Math.min(...gaps), `páginas ${left} e ${left + 1}`).toBeGreaterThan(6);
        if (left + 2 <= TOTAL_PAGES) await book.next.click();
      }
    });
  }
});

test.describe('texto corrido', () => {
  test.use({ isMobile: true, hasTouch: true });

  for (const [width, height] of TEXT_SIZES) {
    test(`${width}x${height}: cabe na largura`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const book = new Book(page);
      await book.goto();
      expect(await book.fitsWidth() && await book.fitsHeight()).toBe(true);
      await book.open();
      expect(await book.fitsWidth()).toBe(true);
    });
  }
});
