# Bridge UI

UI を「メンタルモデル（人の考え）とデータモデルをつなぐ橋」と定義した、PoC 用のデザインシステム。

どの部品も、人が思うことを1つ、データが持つことを1つ引き受けて、その2つをつなぐ。つなげないもの（飾りだけの部品）は入れない。

## 4つの約束

| 見た目 | 意味                       | 使い方                                                                                                                                                        |
| ------ | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 色     | **誰の番か**               | マゼンタ＝人の側 `you`／青＝記録・システム `record`／黄＝待つ・気をつける `caution`／オレンジ＝止まっている `trouble`。操作は黒 `act`。終わったものは色を失う |
| 線     | **どれだけ確かか**         | 実線＝確定、破線＝まだ確定していない、点線＝導き出した（根拠を開ける）                                                                                        |
| 形     | **物か、操作か、しるしか** | 四角＝物、角が丸い（10px）＝押せる操作、円＝しるし。状態や分類を丸いラベルにしない                                                                            |
| 余白   | **データの近さ**           | `near.word` → `part` → `attribute` → `thing` → `group` → `context` の順に離れる                                                                               |

マゼンタから青へのグラデーション（`gradient.bridge`）は、人の側と記録の側をつなぐ「橋」。メインビジュアル、見出しの下の線、いまいるページに使う。

見た目は [sorano design](https://sorano-design.com/) のサイトをもとにしている。サイトから変えた所は次の4つ。

- 本文の和文は Noto Sans JP（サイトは游ゴシック）
- ボタンを重ねた時の灰は `#595959`（サイトの `#999` は、白い文字が読みにくい）
- 実績の名前は、画像の下にいつも出す（サイトは画像だけ）
- 状態を伝えるための黄色とオレンジ、濃いマゼンタと濃い青を足した

## カタログを見る

```bash
npm --prefix design-system install
npm --prefix design-system run dev
```

前半はデザイントークンの一覧（カラー、タイポグラフィ、余白、線と形、動きと重なり、アイコン）。名前を押すと、CSS で使う形をコピーできる。値は `tokens/tokens.json` から直接読んでいるので、書き写しのずれは起きない。

後半は部品の一覧（仕事の画面の部品と、紹介ページをつくる「ページの部品」）。「人が思うこと ｜ UI ｜ データが持つこと」の3列で並び、右のデータを選ぶと UI が変わる。

## PoC で使う

### React + Vite

1. `package.json` に足して `npm install`（`design-system` 側の `npm install` も済ませておく）

   ```json
   "dependencies": { "bridge-ui": "file:../design-system" }
   ```

2. `vite.config.ts` に足す。React を2重に読み込まないことと、PoC の外のファイルを開発サーバーに許可するための設定

   ```ts
   resolve: { dedupe: ['react', 'react-dom'] },
   server: { fs: { allow: ['.', '../design-system'] } },
   ```

3. 入口で読み込み、`<body class="br">` にする

   ```tsx
   import 'bridge-ui/styles.css';
   import { Action, Field, Fields, State, Thing, fact, fromNullable } from 'bridge-ui';

   <Thing
     kind="貸し出し"
     name={loan.tool.name}
     state={<State turn="you" label="返却待ち" />}
     actions={
       <Action weight="main" onAct={giveBack}>
         返却する
       </Action>
     }
   >
     <Fields>
       <Field label="借りた日" datum={fact(loan.lentOn)} />
       <Field label="返す日" datum={fromNullable(loan.dueOn, 'none')} />
     </Fields>
   </Thing>;
   ```

### React を使わない PoC

`bridge-ui/styles.css` だけを読み込み、`br-*` クラスと `data-*` 属性を付ける（構造はカタログの HTML を参照）。色や余白だけ使うなら `bridge-ui/tokens.css`。

### PoC 側の CSS を書く時

- 値は `var(--br-near-thing)` のようにトークンで書く。`--br-palette-*` は直接使わない
- 要素のリセットは `:where(p, ul) { margin: 0 }` のように `:where()` で包む。包まないと部品の余白を打ち消すことがある
- 配色の土台は黒・白・マゼンタ `#FF17FF`・青 `#008CFF`。鮮やかな2色（`you-fill`・`record-fill`）は印や線に使い、文字には濃い `you`・`record` を使う
- ボタンは黒（`act`）。色を付けたボタンは、元に戻せない操作（オレンジ）だけ
- 黄色とオレンジは塗り（`*-fill`）で使い、上の文字は `on-fill`（黒）にする。白い文字は読めない
- グラデーションの上の文字は、`bridge` に `on-deep`（20px 以上の太字だけ）、`bridge-deep` に `on-deep`、`bridge-pale` に `on-fill`。ボタン・状態・知らせの地には使わない
- 書体は、見出しの欧文が Open Sans、そのほかは Noto Sans JP。`bridge-ui/styles.css` が同梱のフォントも読み込む。1ファイルにまとめる PoC では容量が増えるので、`bridge-ui/tokens.css` と `bridge-ui/components.css` だけを読み込む（端末にある書体で表示される）
- 文字は `font: var(--br-type-name)` のように、大きさ・太さ・行の高さをまとめて渡す
- 配色は端末に合わせて切り替わる。固定するなら `<html data-theme="light">`（または `dark`）

## 画面をつくる順番

1. 人が思うことを、話し言葉の問いで書き出す（「いつまでに返す？」）
2. それぞれに答えるデータを対応させる。答えられない問いはデータの不足、問いのないデータは画面に出さない候補
3. 下の表で部品を選ぶ

| 人が思うこと                  | データ            | 部品               |
| ----------------------------- | ----------------- | ------------------ |
| これは何？                    | エンティティの1件 | `Thing`            |
| どんなもの？                  | 属性              | `Fields` / `Field` |
| 私の番？                      | 状態の列挙値      | `State`            |
| いまどこ？ あと何がある？     | 状態遷移          | `Flow`             |
| 誰の？ 何の？                 | 関連・外部キー    | `Relation`         |
| どれがある？                  | 集合              | `Collection`       |
| 前に何があった？              | イベント          | `History`          |
| 押したらどうなる？            | コマンド          | `Action`           |
| 何を書けばいい？              | 自由な値の属性    | `TextField`        |
| どれにしよう？                | 列挙・多対多      | `Choice`           |
| オンにすると何が起きる？      | すぐ効く真偽値    | `Toggle`           |
| もう保存された？              | 手元と記録の差    | `Sync`             |
| 何が起きた？ どうすればいい？ | 処理の結果        | `Notice`           |

紹介ページや読み物をつくる時は、ページの部品を使う。

| 人が思うこと         | データ             | 部品                        |
| -------------------- | ------------------ | --------------------------- |
| どこに何がある？     | ページの一覧       | `SiteHeader` / `SiteFooter` |
| ここは何の場所？     | サイトの名前と説明 | `Hero`                      |
| ここから何の話？     | 節の題             | `Heading`                   |
| 何をしてもらえる？   | サービスの一覧     | `Services`                  |
| どんなものを作った？ | 実績の一覧         | `Works`                     |
| いつの？ 何の仕事？  | 日付・分類         | `Label`                     |
| 最初に戻るには？     | スクロール位置     | `PageTop`                   |

### 部品が守らせること

- **null を null のまま出せない。** `Field` は「まだ入っていない `unset`／該当なし `none`／確認できない `unknown`／権限がない `withheld`」のどれかを選ばないと渡せない
- **理由なしで押せなくできない。** `Action` に `disabled` はなく、`blockedBy` に理由を書く
- **元に戻せない操作は、失うものを書かないと型エラーになる。** `effect="irreversible"` には `consequence` が必須
- **選ぶ見た目は指定できない。** `Choice` は「いくつ選べるか」と「候補の数」で形が決まる
- **0件の理由を区別する。** `Collection` は、まだない・条件に合わない・読めていない、を言い分ける

## 変える・足す

- トークン：`tokens/tokens.json`（W3C Design Tokens 形式。ダーク用の値は `$extensions["bridge.dark"]`）を直し、`npm run tokens`。`src/tokens.css` と `src/tokens.ts` は自動生成なので直接編集しない
- アイコン：`tokens/icons.json` に「意味の名前・Lucide の名前・使う所」を足し、`npm run icons`（ネットワークが要る）。図形は [Lucide](https://lucide.dev)（ISC ライセンス、`src/icons.LICENSE`）
- 部品：`src/components/` に作り、`src/index.ts` から出し、`catalog/spans.tsx` に「問い・データ・UI」の組を足す。問いとデータの両方を1つずつ言えない部品は作らない
- 確認：`npm test -- --run`（全配色のコントラスト、トークンの参照切れ、部品の動き）、`npm run lint`、`npm run build`

## 前の版

青を基調にした版は `archive/blue-2026-12-21.tar.gz` に残してある。
