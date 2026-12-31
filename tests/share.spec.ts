import { SITE } from '../src/config/site';
import { expect, test } from './book';

test('o link compartilhado leva título, descrição e imagem', async ({ page }) => {
  await page.goto('/');
  const meta = (name: string) =>
    page.locator(`meta[property="${name}"], meta[name="${name}"]`).getAttribute('content');

  expect(await meta('og:title')).toContain(SITE.author);
  expect(await meta('og:description')).toBeTruthy();

  const image = new URL((await meta('og:image'))!);
  expect(image.protocol).toBe('https:');
  // o arquivo existe e tem o tamanho anunciado
  const size = await page.evaluate(async src => {
    const img = new Image();
    img.src = src;
    await img.decode();
    return [img.naturalWidth, img.naturalHeight];
  }, image.pathname);
  expect(size.map(String)).toEqual([await meta('og:image:width'), await meta('og:image:height')]);
});
