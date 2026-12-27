import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { isPreview } from './site';

export type Article = CollectionEntry<'articles'>;
export type Service = CollectionEntry<'services'>;

/** 置き場所だけで決まる。drafts/ にあるものが下書き */
export const isDraft = (article: Article) => article.filePath?.startsWith('drafts/') ?? true;

export async function getArticles(): Promise<Article[]> {
  const all = await getCollection('articles', (article) => isPreview || !isDraft(article));
  return all.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

export async function getService(article: Article): Promise<Service> {
  const service = await getEntry(article.data.service);
  if (!service) throw new Error(`${article.id}: サービス「${article.data.service.id}」がありません`);
  return service;
}

/** 同じサービス、同じカテゴリ、同じ工夫の順に近い記事を選ぶ */
export function relatedTo(article: Article, all: Article[], count = 3): Article[] {
  const near = (other: Article) =>
    (other.data.service.id === article.data.service.id ? 10 : 0) +
    (other.data.category === article.data.category ? 5 : 0) +
    other.data.tags.filter((t) => article.data.tags.includes(t)).length;
  return all
    .filter((other) => other.id !== article.id && near(other) > 0)
    .sort((a, b) => near(b) - near(a))
    .slice(0, count);
}

/** 2本以上の記事があるサービスが、1つでもあるか */
export async function hasServiceGroups(): Promise<boolean> {
  const ids = (await getArticles()).map((article) => article.data.service.id);
  return new Set(ids).size < ids.length;
}
