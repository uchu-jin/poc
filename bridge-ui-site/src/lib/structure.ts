/** 変更前を確かめられた記事は「改善」、今の画面から読み取っただけの記事は「工夫」と呼ぶ */
export const changeLabel = (beforeKnown: boolean) => (beforeKnown ? '改善' : '工夫');
/** 記事の本文に必要な見出し。この順に書く。要約・調べた範囲・出典は frontmatter から出す */
export const requiredHeadings = (beforeKnown: boolean) => ['課題', '仮説', changeLabel(beforeKnown), '結果', '良いところ', '議論が分かれそうなところ', 'まとめ'];
export const missingHeadings = (headings: string[], beforeKnown: boolean) =>
  requiredHeadings(beforeKnown).filter((required) => !headings.includes(required));
