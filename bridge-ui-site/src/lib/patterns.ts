import { getCollection, type CollectionEntry } from 'astro:content';
import { categories } from './categories';
import { isPreview } from './site';

export type Pattern = CollectionEntry<'patterns'>;

/** 置き場所だけで決まる。drafts/patterns/ にあるものが下書き */
export const isPatternDraft = (pattern: Pattern) => pattern.filePath?.startsWith('drafts/') ?? true;

export async function getPatterns(): Promise<Pattern[]> {
  const all = await getCollection('patterns', (pattern) => isPreview || !isPatternDraft(pattern));
  return all.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

/** ページのある種類だけを、決めた順に並べる */
export const groupByCategory = (patterns: Pattern[]) =>
  categories
    .map((c) => ({ ...c, patterns: patterns.filter((p) => p.data.category === c.id) }))
    .filter((c) => c.patterns.length > 0);

/** この記事に近い画面を紹介している画面パターン */
export const patternsFor = (articleId: string, patterns: Pattern[]) =>
  patterns.filter((p) => p.data.articles.some((a) => a.id === articleId));

/** ほかの画面パターン。同じ種類を先に、新しい順 */
export const nearPatterns = (pattern: Pattern, all: Pattern[], count = 3) =>
  all
    .filter((p) => p.id !== pattern.id)
    .sort((a, b) => Number(b.data.category === pattern.data.category) - Number(a.data.category === pattern.data.category))
    .slice(0, count);
