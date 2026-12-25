import { expect, it } from 'vitest';
import { readTexts, writeTexts } from '../editor/text.mjs';

const source = `---
title: もとの題
lessons:
  - need: stuck
    text: 考え方
    example: 例
    section: 見出しA
references:
  - kind: official
    title: 出典の題
---

import A from './A.astro';

書き出し。

<Wire
  title="図の題"
  notes={[
    '説明1',
  ]}
>
  <A />
</Wire>

## 見出しA

<Official source="出典の題">

引用の段落。

</Official>

一つめ。

二つめ。
`;
const id = (value: string) => readTexts(source).find((t) => t.value === value)!.id;

it('文章だけを取り出し、コードと出典の題は出さない', () => {
  expect(readTexts(source).map((t) => t.value)).toEqual([
    'もとの題', '考え方', '例', '書き出し。', '図の題', '説明1', '見出しA', '引用の段落。', '一つめ。\n\n二つめ。',
  ]);
});

it('何も変えなければ、ファイルは1文字も変わらない', () => {
  const all = Object.fromEntries(readTexts(source).map((t) => [t.id, t.value]));
  expect(writeTexts(source, all).source).toBe(source);
});

it('見出しを変えると、トップからのリンク先も一緒に変わる', () => {
  const result = writeTexts(source, { [id('見出しA')]: '見出しB' }).source;
  expect(result).toContain('## 見出しB');
  expect(result).toContain('section: 見出しB');
});

it('記号を含む文も、読み直すと同じ文になる', () => {
  const next = { [id('もとの題')]: '「A」: B # C', [id('考え方')]: '2026', [id('説明1')]: "it's \\ ok" };
  const texts = readTexts(writeTexts(source, next).source!);
  for (const [key, value] of Object.entries(next)) expect(texts.find((t) => t.id === Number(key))!.value).toBe(value);
});

it('ページが壊れる文は保存しない', () => {
  for (const [value, bad] of [['書き出し。', 'a < b'], ['引用の段落。', ''], ['もとの題', 'あ'.repeat(61)], ['図の題', 'a"b']]) {
    const result = writeTexts(source, { [id(value)]: bad });
    expect(result.errors).toHaveLength(1);
    expect(result.source).toBeUndefined();
  }
});
