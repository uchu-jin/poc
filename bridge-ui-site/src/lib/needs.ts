/** 設計の困りごと。記事の lessons をここに結びつけ、トップの「困りごとから探す」に出す。並びもこの順 */
export const needs = [
  { id: 'choices', label: '選ぶものが多くて大変だ、と言われた' },
  { id: 'defaults', label: '最初の設定を、どう決めるか迷う' },
  { id: 'trust', label: '使う人を、不安にさせたくない' },
  { id: 'find', label: 'どこを直せばいいか、分からない' },
] as const;
export type NeedId = (typeof needs)[number]['id'];
export const needIds = needs.map((need) => need.id) as [NeedId, ...NeedId[]];

/** 困りごとごとに、記事の考え方を集める。考え方がまだない困りごとは出さない */
export function groupByNeed<T extends { data: { lessons: { need: NeedId; text: string }[] } }>(articles: T[]) {
  return needs
    .map((need) => ({
      ...need,
      lessons: articles.flatMap((article) =>
        article.data.lessons.filter((lesson) => lesson.need === need.id).map(({ text }) => ({ text, article })),
      ),
    }))
    .filter((need) => need.lessons.length > 0);
}
