/** 記事と画面パターンのカテゴリ（作る画面の種類）。両方で同じものを使う。サイトもアプリも、使う人が何をする場かで分ける。1本に1つだけ付ける。並びもこの順。
 *  アプリも入るので、名前に「サイト」と付けない。
 *  emoji は「画面から探す」で名前の前に付ける絵文字。
 *  操作の形（会話、比較表など）は種類ではないので、下の tags に入れる。足す時は、その種類の記事を書く時に足す */
export const categories = [
  { id: 'compare', label: '比較', emoji: '⚖️', note: '商品や会社を見比べて選ぶ' },
  { id: 'ec', label: 'EC', emoji: '🛒', note: '商品を選んで買う' },
  { id: 'apply', label: '申し込み', emoji: '📝', note: '見積もる、申し込む、契約する' },
  { id: 'assistant', label: 'AIアシスタント', emoji: '🤖', note: 'AIに相談する、任せる' },
] as const;
export type CategoryId = (typeof categories)[number]['id'];
export const categoryIds = categories.map((c) => c.id) as [CategoryId, ...CategoryId[]];
export const categoryLabel = (id: CategoryId) => categories.find((c) => c.id === id)!.label;

/** タグ（画面の工夫）を画面に出すか。記事が少ない間は出さない。true にすると、絞り込み・一覧・記事ページに出る */
export const showTags: boolean = false;
export const tagIds = ['narrow', 'side-by-side', 'price', 'default', 'form', 'chat', 'confirm'] as const;
export type TagId = (typeof tagIds)[number];
/** 記事のタグ（画面の工夫）。1本に3つまで。本文でくわしく書いた工夫だけを付ける。
 *  growing は、これから記事を増やすもの。1本でも絞り込みに出す */
export const tags: readonly { id: TagId; label: string; growing?: boolean }[] = [
  { id: 'narrow', label: '候補の絞り込み' },
  { id: 'side-by-side', label: '比較の見せ方' },
  { id: 'price', label: '料金の見せ方' },
  { id: 'default', label: '初期設定' },
  { id: 'form', label: '入力フォーム' },
  { id: 'chat', label: '会話形式', growing: true },
  { id: 'confirm', label: '確認画面' },
];
export const tagLabel = (id: TagId) => tags.find((t) => t.id === id)!.label;

/** 1本しかないタグは、選んでも同じ記事が出るだけなので、絞り込みにもリンクにも出さない */
const TAG_FROM = 2;

type Sorted = { data: { category: CategoryId; tags: TagId[] } };
/** 記事のあるカテゴリと、その本数 */
export const usedCategories = (articles: Sorted[]) =>
  categories
    .map((c) => ({ ...c, count: articles.filter((a) => a.data.category === c.id).length }))
    .filter((c) => c.count > 0);
/** 2本以上の記事に付いているタグと、これから増やすタグ */
export const usedTags = (articles: Sorted[]) =>
  tags.filter((t) => articles.filter((a) => a.data.tags.includes(t.id)).length >= (t.growing ? 1 : TAG_FROM));
