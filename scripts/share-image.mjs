/* Gera public/compartilhar.jpg, a imagem que aparece ao mandar o link.
   Fotografa a própria capa do livro: "npm run build", "npm run preview" e, em outro
   terminal, "node scripts/share-image.mjs". */
import { chromium } from '@playwright/test';

const url = process.argv[2] ?? 'http://localhost:4321';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
await page.goto(url, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.addStyleTag({ content: '#landing button { visibility: hidden; }' });
await page.screenshot({ path: 'public/compartilhar.jpg', type: 'jpeg', quality: 86 });
await browser.close();
