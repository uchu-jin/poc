import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { categoryIds, tagIds } from './lib/categories';
import { needIds } from './lib/needs';
import { isPreview } from './lib/site';

// 下書きは Git に入れない drafts/ に置く。公開ビルドは drafts/ を読まない
const withDrafts = (published: string, drafts: string) => (isPreview ? [published, drafts] : [published]);

const articles = defineCollection({
  loader: glob({
    base: '.',
    pattern: withDrafts('src/content/articles/*/index.mdx', 'drafts/*/index.mdx'),
    generateId: ({ entry }) => entry.split('/').at(-2)!,
  }),
  schema: ({ image }) => z.object({
    title: z.string().max(60),
    /** 冒頭の文。気になった点から始め、見た画面を具体的に書く。終わり方はほかの記事と変える（「〜を考えました」ばかりにしない）。「〜の記事です」とは書かない（取材記事に見えるため）。meta description にも使う */
    description: z.string().min(30).max(140),
    /** 作る画面の種類。1つだけ。一覧は src/lib/categories.ts */
    category: z.enum(categoryIds),
    /** 画面の工夫。本文でくわしく書いたものだけを、3つまで */
    tags: z.array(z.enum(tagIds)).min(1).max(3),
    service: reference('services'),
    publishedAt: z.coerce.date(),
    /** 事実と出典を最後に確かめた日 */
    checkedAt: z.coerce.date(),
    /** 画面を見た筆者の読み解きとして、文章で書く形。見出しは自由。冒頭は学べることだけを出し、公式の説明は枠で囲まない。false にすると、課題・仮説・改善の見出しで区切る前の形になる */
    essay: z.boolean().default(true),
    /** 話題の雰囲気が伝わる絵（横長、幅1200以上）。記事の先頭、一覧、共有用の画像に使う */
    thumbnail: z.object({ image: image(), alt: z.string(), note: z.string().optional() }).optional(),
    /** 記事の要約。冒頭と一覧に、課題 → 仮説 → 改善（工夫）の順で出す。冒頭では最後に「この記事で学べること」も出す */
    background: z.object({
      problem: z.string(),
      hypothesis: z.string(),
      /** サービス側が経緯を公開している時だけ official。それ以外は「仮説（筆者の考察）」と出る */
      hypothesisBy: z.enum(['author', 'official']).default('author'),
      change: z.string(),
      /** 変更前を確かめたか。false なら「改善」ではなく「工夫」と出る。本文の見出しも「工夫」にする */
      beforeKnown: z.boolean().default(true),
      /** この記事で学べること。ほかの設計でも使える形で、1文で書く */
      takeaway: z.string().max(80),
    }),
    /** ほかの設計でも使える考え方（3つまで）。トップの「課題から探す」にだけ出す。記事の気づきは、本文の最後に1つだけ書く。記事を読んでいない人にも分かる1文で書く。
     *  example は、そのサービスが実際にどうしたか。トップにだけ出す。
     *  section は、その話が書いてある節の見出し。トップのリンクがそこへ飛ぶ。書き出しに書いてある時は省く */
    lessons: z.array(z.object({ need: z.enum(needIds), text: z.string().max(60), example: z.string().max(60), section: z.string().optional() })).max(3).default([]),
    /** 調べた範囲。本文のあとに出す */
    subject: z.object({
      screen: z.string(),
      observedAt: z.coerce.date(),
      environment: z.string(),
      /** 記事が扱うページ。記事の冒頭にリンクで出る */
      target: z.object({ title: z.string(), url: z.url() }),
    }),
    /** 操作の流れ。本文の「改善」で <Flow> に渡す。branch には分岐や戻り道を書く */
    flow: z
      .array(z.object({ step: z.string(), note: z.string().optional(), branch: z.string().optional() }))
      .min(2),
    /** 出典。使った順に並べる */
    references: z
      .array(
        z.object({
          kind: z.enum(['official', 'original', 'introduction']),
          title: z.string(),
          url: z.url().optional(),
        }),
      )
      .min(1),
  }),
});

const services = defineCollection({
  loader: glob({
    base: '.',
    pattern: withDrafts('src/content/services/*.json', 'drafts/services/*.json'),
    generateId: ({ entry }) => entry.split('/').at(-1)!.replace('.json', ''),
  }),
  schema: z.object({ name: z.string(), summary: z.string(), url: z.url().optional() }),
});

/** 画面パターン。サービスの種類ごとに、よく見かける画面だけを紹介する。サービスごとの違いは記事に書く。記事一覧とは別のコーナー（/patterns/） */
const patterns = defineCollection({
  loader: glob({
    base: '.',
    pattern: withDrafts('src/content/patterns/*/index.mdx', 'drafts/patterns/*/index.mdx'),
    generateId: ({ entry }) => entry.split('/').at(-2)!,
  }),
  schema: z.object({
    title: z.string().max(60),
    description: z.string().min(30).max(140),
    /** 作る画面の種類。1つだけ。記事と同じ src/lib/categories.ts */
    category: z.enum(categoryIds),
    /** どの画面の話か。短く */
    scene: z.string().max(30),
    publishedAt: z.coerce.date(),
    checkedAt: z.coerce.date(),
    /** 要点。冒頭の枠に出る */
    summary: z.string().min(150).max(200),
    /** 近い画面を、よくある形と違うものにしているサービスの記事（1本以上）。記事の側にも、ここへのリンクが自動で出る */
    articles: z.array(reference('articles')).min(1),
    environment: z.string(),
    /** 出典。文章で引用した時だけ書く。見たサイトの名前は environment に書く */
    references: z.array(z.object({ kind: z.enum(['official', 'original', 'introduction']), title: z.string(), url: z.url() })).default([]),
  }),
});

export const collections = { articles, services, patterns };
