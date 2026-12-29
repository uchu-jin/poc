import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { forgetSources, stampFound } from '../src/lib/firstSeen';
import { feedTitle, isPageFeed, parseFeed } from '../src/lib/parseFeed';
import type { Source } from '../src/types';
import { extractArticles, pageToFeed } from '../worker/page';

const html = readFileSync(resolve('tests/fixtures/no-rss.html'), 'utf8');
const URL_ = 'https://www.example.com/news/';
const NOW = Date.parse('2026-11-05T00:00:00Z');
const source: Source = {
  id: 'u-1',
  name: 'Example',
  url: URL_,
  category: 'uiux',
  lang: 'ja',
  custom: true,
};

describe('extractArticles', () => {
  it('記事のリンクだけを、題名と日付を付けて読み取る', () => {
    const items = extractArticles(html, URL_, NOW);
    expect(items.map((i) => [i.path, i.date])).toEqual([
      ['/news/first', '2026-11-03'],
      ['/news/detail', '2026-11-01T00:00:00.000Z'],
      ['/news/2026/10/20/event', '2026-10-20'],
      ['/news/undated', ''],
    ]);
  });

  it('リンク1つに日付・分類・題名がまとまっていれば、題名だけを取り出す', () => {
    const row = (n: number, title: string) =>
      `<li><a href="/info/${n}"><time>2026.10.0${n}</time><span>お知らせ</span><p>${title}</p></a></li>`;
    const list = `<ul>${row(1, '新しいサービスを公開しました')}${row(2, '本社を移転しました(7月1日)')}${row(3, '年末年始の休業について')}</ul>`;
    expect(
      extractArticles(list, 'https://example.com/', NOW).map((i) => [i.title, i.date]),
    ).toEqual([
      ['新しいサービスを公開しました', '2026-10-01'],
      ['本社を移転しました(7月1日)', '2026-10-02'],
      ['年末年始の休業について', '2026-10-03'],
    ]);
  });

  it('日付をリンクのあとに書くサイトでも、となりの記事の日付と取り違えない', () => {
    const card = (n: number) =>
      `<div><h2><a href="/blog/post-${n}">Article number ${n}</a></h2><span>${n} Oct 2026</span></div>`;
    const items = extractArticles(card(1) + card(2) + card(3), 'https://example.com/blog', NOW);
    expect(items.map((i) => i.date)).toEqual(['2026-10-01', '2026-10-02', '2026-10-03']);
  });

  it('先の日付(イベントの開催日など)は記事の日付にしない', () => {
    const card = (n: number) => `<h2><a href="/e/${n}">Event number ${n}</a></h2> 2027-01-0${n}`;
    const items = extractArticles(card(1) + card(2) + card(3), 'https://example.com/', NOW);
    expect(items.map((i) => i.date)).toEqual(['', '', '']);
  });
});

describe('pageToFeed', () => {
  it('画面側の parseFeed でそのまま読める RSS を作る', () => {
    const xml = pageToFeed(html, URL_, NOW)!;
    expect(isPageFeed(xml)).toBe(true);
    expect(feedTitle(xml)).toBe('Example & Co');
    const articles = parseFeed(xml, source);
    expect(articles[0]).toMatchObject({
      title: 'AI & デザインの新しい関係',
      image: 'https://www.example.com/img/1.png?a=1&b=2',
      date: '2026-11-03T00:00:00.000Z',
    });
    expect(articles[0]!.summary).toContain('三つの事例');
    // ?id= で記事を分けるサイトでも、別の記事として扱う
    expect(articles[1]!.id).toBe('https://www.example.com/news/detail?id=2');
    expect(articles[3]!.date).toBeNull();
  });

  it('記事が読み取れないページは null', () => {
    expect(pageToFeed('<div id="root"></div>', URL_, NOW)).toBeNull();
    expect(pageToFeed('<a href="/about">会社案内のページです</a>', URL_, NOW)).toBeNull();
  });
});

describe('stampFound', () => {
  beforeEach(() => localStorage.clear());
  const articles = parseFeed(pageToFeed(html, URL_, NOW)!, source);
  const now = new Date('2026-11-06T00:00:00Z');

  it('登録したときからある記事は日付なしのまま、あとから増えた記事に見つけた日時を付ける', () => {
    expect(stampFound('u-1', articles, now)[3]).toEqual(articles[3]);
    const added = { ...articles[3]!, id: 'new', title: '新しい記事' };
    const later = stampFound('u-1', [added, ...articles], now);
    expect(later[0]).toMatchObject({ date: now.toISOString(), found: true });
    expect(later[4]!.date).toBeNull();
    // もう一度読み込んでも、最初に見つけた日時のまま
    const again = stampFound('u-1', [added], new Date('2026-12-01T00:00:00Z'));
    expect(again[0]!.date).toBe(now.toISOString());
  });

  it('記事に日付があれば、見つけた日時で置き換えない', () => {
    stampFound('u-1', [], now);
    expect(stampFound('u-1', articles, now)[0]).toEqual(articles[0]);
  });

  it('削除した媒体の記録は消す', () => {
    stampFound('u-1', articles, now);
    forgetSources(new Set(['other']));
    expect(localStorage.getItem('firstSeen')).toBe('{}');
  });
});
