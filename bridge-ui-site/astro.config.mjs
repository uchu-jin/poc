import { satteri } from '@astrojs/markdown-satteri';
import { readFileSync } from 'node:fs';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import editor from './editor/index.mjs';
import { bold } from './src/lib/bold.mjs';

const outDir = process.env.PUBLIC_PREVIEW ? 'dist-preview' : 'dist';
// 検索に出さないページ（noindex）は、サイトマップにも載せない
const indexable = (page) =>
  !readFileSync(`${outDir}${decodeURI(new URL(page).pathname)}index.html`, 'utf8').includes('<meta name="robots" content="noindex"');

export default defineConfig({
  site: 'https://bridgeui.sorano-design.com',
  trailingSlash: 'always',
  markdown: { processor: satteri({ mdastPlugins: [bold] }) },
  integrations: [mdx(), sitemap({ filter: indexable }), editor()],
  vite: { server: { fs: { allow: ['.', '../design-system'] } } },
});
