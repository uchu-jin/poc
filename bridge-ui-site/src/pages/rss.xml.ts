import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getArticles, isDraft } from '../lib/content';
import { categoryLabel, showTags, tagLabel } from '../lib/categories';
import { getPatterns, isPatternDraft } from '../lib/patterns';
import { site } from '../lib/site';

/** このサイトの記事を購読するための RSS。購読先に届くと取り消せないので、確認用のビルドでも下書きは入れない */
export async function GET(context: APIContext) {
  const articles = (await getArticles()).filter((article) => !isDraft(article));
  const patterns = (await getPatterns()).filter((pattern) => !isPatternDraft(pattern));
  return rss({
    title: site.name,
    description: site.description,
    site: context.site!,
    customData: '<language>ja</language>',
    items: [...articles.map(({ id, data }) => ({
      title: data.title,
      description: data.description,
      link: `/articles/${id}/`,
      pubDate: data.publishedAt,
      categories: [categoryLabel(data.category), ...(showTags ? data.tags.map(tagLabel) : [])],
    })), ...patterns.map(({ id, data }) => ({
      title: data.title,
      description: data.description,
      link: `/patterns/${id}/`,
      pubDate: data.publishedAt,
      categories: ['画面パターン', categoryLabel(data.category)],
    }))].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime()),
  });
}
