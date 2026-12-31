import mdx from '@astrojs/mdx';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://portfolio-six-coral-yk866rtign.vercel.app',
  integrations: [mdx()],
  devToolbar: { enabled: false },
});
