import { describe, expect, it } from 'vitest';
import { matches, paginate, type Entry, type Filters } from '../src/lib/filter';
import { usedCategories, usedTags } from '../src/lib/categories';
import { groupByNeed } from '../src/lib/needs';
import { missingHeadings } from '../src/lib/structure';

const entry: Entry = { category: 'ec', tags: ['form'], text: 'ＵＩの Button 設計' };
const none: Filters = { q: '', category: '', tag: '' };

describe('matches', () => {
  it('全角・大文字の違いを無視し、すべての語を含むものだけを残す', () => {
    expect(matches(entry, { ...none, q: 'ui　button' })).toBe(true);
    expect(matches(entry, { ...none, q: 'ui 色' })).toBe(false);
  });
  it('カテゴリと、画面の工夫で絞る', () => {
    expect(matches(entry, { ...none, category: 'ec', tag: 'form' })).toBe(true);
    expect(matches(entry, { ...none, category: 'compare' })).toBe(false);
    expect(matches(entry, { ...none, category: 'ec', tag: 'chat' })).toBe(false);
  });
});

it('範囲外や不正なページ番号を直す', () => {
  expect(paginate(25, 12, 9)).toMatchObject({ page: 3, pages: 3, start: 24 });
  expect(paginate(0, 12, NaN)).toMatchObject({ page: 1, pages: 1 });
});

it('足りない見出しを挙げる', () => {
  const body = ['課題', '仮説', '結果', '良いところ', '議論が分かれそうなところ', 'まとめ'];
  expect(missingHeadings([...body, '改善'], true)).toEqual([]);
  expect(missingHeadings([...body, '工夫'], false)).toEqual([]);
  expect(missingHeadings(body, true)).toEqual(['改善']);
  // 変更前を確かめていない記事で「改善」と呼んでいたら止める
  expect(missingHeadings([...body, '改善'], false)).toEqual(['工夫']);
});

it('考え方を課題ごとに集め、まだない課題は出さない', () => {
  const article = (id: string, lessons: { need: 'choices' | 'worry'; text: string; example: string }[]) => ({ id, data: { lessons } });
  const a = article('a', [{ need: 'worry', text: '1', example: '' }, { need: 'choices', text: '2', example: '' }]);
  const b = article('b', [{ need: 'choices', text: '3', example: '' }]);
  const groups = groupByNeed([a, b]);
  expect(groups.map((g) => g.id)).toEqual(['choices', 'worry']);
  expect(groups[0].lessons.map((l) => [l.text, l.article.id])).toEqual([['2', 'a'], ['3', 'b']]);
  expect(groupByNeed([])).toEqual([]);
});

it('記事のあるカテゴリと、2本以上に付いた工夫だけを出す。これから増やす工夫は1本でも出す', () => {
  const articles = [
    { data: { category: 'apply' as const, tags: ['price' as const, 'form' as const] } },
    { data: { category: 'ec' as const, tags: ['price' as const, 'chat' as const] } },
  ];
  expect(usedCategories(articles).map((c) => [c.id, c.count])).toEqual([['ec', 1], ['apply', 1]]);
  expect(usedTags(articles).map((t) => t.id)).toEqual(['price', 'chat']);
});
