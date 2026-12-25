import { createSatteriMarkdownProcessor } from '@astrojs/markdown-satteri';
import { expect, it } from 'vitest';
import { bold } from '../src/lib/bold.mjs';

const html = async (text: string) => (await (await createSatteriMarkdownProcessor({ mdastPlugins: [bold] })).render(text)).code.trim();

it('カギカッコや句点の隣で閉じても、太字になる', async () => {
  expect(await html('前**「あ」**と後')).toBe('<p>前<strong>「あ」</strong>と後</p>');
  expect(await html('前**あ。**後')).toBe('<p>前<strong>あ。</strong>後</p>');
});

it('1つの段落に2か所あっても、間の文字は太字にならない', async () => {
  expect(await html('**「あ」**と**「い」**は')).toBe('<p><strong>「あ」</strong>と<strong>「い」</strong>は</p>');
});

it('閉じ忘れは、そのまま見せる', async () => {
  expect(await html('前**「あ」と後')).toBe('<p>前**「あ」と後</p>');
});
