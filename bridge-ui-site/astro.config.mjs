import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import editor from './editor/index.mjs';
import { bold } from './src/lib/bold.mjs';

export default defineConfig({
  site: 'https://bridgeui.sorano-design.com',
  trailingSlash: 'always',
  markdown: { processor: satteri({ mdastPlugins: [bold] }) },
  integrations: [mdx(), sitemap(), editor()],
  vite: { server: { fs: { allow: ['.', '../design-system'] } } },
});
