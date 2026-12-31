import mdx from '@astrojs/mdx';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://portfolio-six-coral-yk866rtign.vercel.app',
  integrations: [mdx()],
  // código em tinta sobre o papel, sem o tema escuro padrão
  markdown: { syntaxHighlight: false },
  devToolbar: { enabled: false },
});
