import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://bridgeui.sorano-design.com',
  trailingSlash: 'always',
  integrations: [mdx(), sitemap()],
  vite: { server: { fs: { allow: ['.', '../design-system'] } } },
});
