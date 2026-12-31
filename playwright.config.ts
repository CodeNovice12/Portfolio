import { defineConfig } from '@playwright/test';

const PORT = 4321;

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    browserName: 'chromium',
    trace: 'off',
    // Desenha as letras do mesmo jeito em qualquer máquina: sem isso, as imagens não são comparáveis.
    launchOptions: { args: ['--font-render-hinting=none', '--disable-lcd-text'] },
  },
  expect: {
    // Tolera a diferença de suavização entre máquinas, não uma mudança de layout.
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled' },
  },
  snapshotPathTemplate: '{testDir}/referencias/{arg}{ext}',
  webServer: {
    command: `npm run preview -- --port ${PORT}`,
    // Testa o site pronto: rode "npm run build" antes.
    port: PORT,
    stderr: 'ignore',
    reuseExistingServer: !process.env.CI,
  },
});
