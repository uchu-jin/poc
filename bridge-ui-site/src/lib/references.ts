/** 参考ページ（/references/）に載せるもの。上から表示する順。足す時は、実際に開いて中身を確かめてから書く */
export interface Reference {
  name: string;
  url: string;
  /** 何が読めるか、どんな時に役立つか。1〜2文 */
  note: string;
  /** 日本語でない、一部有料など、開く前に知りたいこと */
  caution?: string;
}

export const referenceGroups: { title: string; lede: string; items: Reference[] }[] = [
  {
    title: '課題を見つける',
    lede: '使う人がどこで困っているかを、思い込みではなく調べて確かめたい時に。',
    items: [
      { name: 'U-Site（Alertbox 日本語訳）', url: 'https://u-site.jp/alertbox', note: 'ニールセン・ノーマン・グループのコラムの日本語訳です。ユーザー調査の進め方や、使いにくさの原因を学べます。' },
      { name: 'デジタル庁 サービスデザインポータル', url: 'https://design.digital.go.jp/', note: '調査や整理に使える方法と、印刷して使えるワークシートがあります。チームで課題を整理する時に役立ちます。' },
      { name: 'Baymard Institute', url: 'https://baymard.com/blog', note: 'ネット通販の使いやすさの調査結果を読めます。商品ページや購入手続きの課題を探す時に役立ちます。', caution: '英語' },
    ],
  },
  {
    title: '仮説を立てる',
    lede: '「なぜ困るのか」「どうすれば変わるのか」の根拠がほしい時に。',
    items: [
      { name: 'Laws of UX', url: 'https://lawsofux.com/', note: '選択肢の数や記憶の限界など、人の行動の傾向を一覧にしています。仮説の手がかりを探す入口になります。', caution: '英語' },
      { name: 'Growth.Design', url: 'https://growth.design/case-studies', note: '有名なサービスの体験を、心理学の原則と結びつけて解説しています。', caution: '英語' },
      { name: 'Built for Mars', url: 'https://builtformars.com/', note: '実際のサービスのUIが、なぜうまくいくのか、なぜ失敗するのかを読み解いています。', caution: '英語・一部有料' },
    ],
  },
  {
    title: '解き方を探す',
    lede: '仮説は決まったが、どんな画面にするか迷っている時に。',
    items: [
      { name: 'ソシオメディア UIデザインパターン', url: 'https://www.sociomedia.co.jp/category/uidesignpatterns', note: 'UI設計の定石を、パターンとしてまとめています。画面の形を決める前の考え方の整理に役立ちます。' },
      { name: '縁の下のUIデザイン', url: 'https://gihyo.jp/design/serial/01/ui-design-unsung', note: '保存の方法の使い分けなど、迷いやすい設計をテーマごとに解説した連載です。' },
      { name: 'ヒューマンインターフェイスガイドライン', url: 'https://developer.apple.com/jp/design/human-interface-guidelines/', note: 'Appleの設計の指針です。部品をいつ使い、いつ使わないかを確かめられます。' },
      { name: 'UI Pocket', url: 'https://www.ui-pocket.com/mobile', note: '国内外のアプリの画面を、部品や流れごとに探せます。同じ課題を他のサービスがどう解いているかを見比べられます。' },
    ],
  },
];
