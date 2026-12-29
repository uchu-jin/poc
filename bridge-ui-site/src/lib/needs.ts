/** 設計の課題。どれも、ユーザーがつまずく場面の言葉で書く（作る側の課題を混ぜない）。記事の lessons をここに結びつけ、トップの「課題から探す」に出す。並びもこの順 */
export const needs = [
  { id: 'choices', label: '選択肢が多くて、選べない' },
  { id: 'start', label: '何から始めればいいか分からない' },
  { id: 'worry', label: '申し込みや料金が不安' },
  { id: 'ai', label: 'AIに任せるのが不安' },
  { id: 'stuck', label: '途中で止まってしまう' },
] as const;
export type NeedId = (typeof needs)[number]['id'];
export const needIds = needs.map((need) => need.id) as [NeedId, ...NeedId[]];

/** 課題ごとに、記事の考え方を集める。考え方がまだない課題は出さない */
export function groupByNeed<T extends { data: { lessons: { need: NeedId; text: string; example: string; section?: string }[] } }>(articles: T[]) {
  return needs
    .map((need) => ({
      ...need,
      lessons: articles.flatMap((article) =>
        article.data.lessons.filter((lesson) => lesson.need === need.id).map((lesson) => ({ ...lesson, article })),
      ),
    }))
    .filter((need) => need.lessons.length > 0);
}
