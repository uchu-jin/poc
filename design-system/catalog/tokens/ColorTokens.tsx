import { State, type Turn } from '../../src';
import { Part, TokenName, TokenPage } from './parts';
import { contrast, gradients, palette, token, type TokenInfo } from './tokenData';

const turns: [Turn, string, string][] = [
  ['you', '返却待ち', 'あなたが動く。いちばん目立つ色'],
  ['other', '承認待ち', 'ほかの人が動く。待つ間は黄色の印'],
  ['system', '処理中', 'システムが動く。記録の側の青'],
  ['stuck', '返却期限切れ', '止まっている。オレンジで気づかせる'],
  ['nobody', '返却済み', '終わった。色を失い、静かになる'],
];

const bases: [name: string, text: string][] = [
  ['act', '文字とボタン。いちばん強い色'],
  ['ground', '地。広くあける'],
  ['you-fill', '人の側。あなたの番・選択'],
  ['record-fill', '記録の側。つながり'],
];

const accents: [name: string, title: string, text: string][] = [
  ['caution-fill', '黄', '待つ・気をつける所'],
  ['trouble-fill', 'オレンジ', '止まっている所'],
];

/** グラデーションごとに、上に載せてよい文字の色。載せない時は書かない */
const textOn: Record<string, string | undefined> = {
  'gradient.bridge': 'color.on-deep',
  'gradient.bridge-deep': 'color.on-deep',
  'gradient.bridge-pale': 'color.on-fill',
};

const groups: [title: string, names: string[]][] = [
  ['面', ['ground', 'surface', 'sunken', 'night']],
  ['文字と線', ['ink', 'ink-soft', 'line', 'line-strong']],
  ['操作', ['act', 'act-strong', 'act-wash', 'on-act']],
  ['人の側', ['you', 'you-strong', 'you-fill', 'you-wash', 'on-you']],
  ['記録の側', ['record', 'record-fill', 'record-wash']],
  ['待つ・気をつける', ['caution', 'caution-fill', 'caution-wash']],
  ['止まっている', ['trouble', 'trouble-fill', 'trouble-fill-strong', 'trouble-wash']],
  ['塗りとグラデーションの上の文字', ['on-fill', 'on-deep']],
];

/** 読む文字として surface に載せる色。比率を表に出す */
const readable = ['ink', 'ink-soft', 'act', 'you', 'record', 'trouble', 'caution'];

const hueNames: Record<string, string> = {
  magenta: 'マゼンタ',
  blue: '青',
  yellow: '黄',
  orange: 'オレンジ',
  neutral: '白・灰・黒',
};

export function ColorTokens() {
  return (
    <TokenPage
      id="color"
      title="カラー"
      lead="色は「誰の番か」を表します。何色にするかではなく、誰が動く番かを決めれば色が決まります。"
    >
      <Part
        title="基本の色"
        text="sorano design のサイトの4色が土台です。黄色とオレンジは、状態を伝える所にだけ足しています。"
      >
        <ul className="cat-main-colors">
          {bases.map(([name, text]) => {
            const { value } = token(`color.${name}`);
            return (
              <li key={name}>
                <span style={{ background: value }} />
                <code>{value}</code>
                <p>{text}</p>
              </li>
            );
          })}
        </ul>
        <ul className="cat-main-colors cat-accents">
          {accents.map(([name, title, text]) => (
            <li key={name}>
              <span style={{ background: token(`color.${name}`).value }} />
              <code>{token(`color.${name}`).value}</code>
              <p>
                {title}。{text}
              </p>
            </li>
          ))}
        </ul>
      </Part>

      <Part
        title="グラデーション"
        text="人の側（マゼンタ）から記録の側（青）へ渡す橋です。メインビジュアル、見出しの線、いまいるページに使います。ボタンや状態の印には使いません。"
      >
        <ul className="cat-gradients">
          {gradients.map((g) => {
            const on = textOn[g.path];
            return (
              <li key={g.path}>
                <div style={{ background: g.cssVar, color: on && token(on).cssVar }}>
                  {on && '考えとデータに、橋を。'}
                </div>
                <TokenName name={g.path} copy={`background: ${g.cssVar};`} />
                <p className="cat-values">{g.value}</p>
                <p>{g.description}</p>
              </li>
            );
          })}
        </ul>
      </Part>

      <Part
        title="誰の番か"
        text="状態名がいくつあっても、次の5つのどれかに分けます。色が見分けにくくても、印の形で分かります。"
      >
        <dl className="cat-turns">
          {turns.map(([turn, label, text]) => (
            <div key={turn}>
              <dt>
                <State turn={turn} label={label} />
              </dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </Part>

      <Part
        title="役割の色"
        text="部品や PoC で使うのはこの色だけです。比率は surface に文字として載せた時のコントラスト（4.5以上で読みやすい）。"
      >
        <table className="cat-table cat-colors">
          <thead>
            <tr>
              <th scope="col">名前</th>
              <th scope="col">使う所</th>
              <th scope="col">明るい時</th>
              <th scope="col">暗い時</th>
            </tr>
          </thead>
          {groups.map(([title, names]) => (
            <tbody key={title}>
              <tr>
                <th colSpan={4} scope="rowgroup">
                  {title}
                </th>
              </tr>
              {names.map((name) => (
                <ColorRow key={name} info={token(`color.${name}`)} read={readable.includes(name)} />
              ))}
            </tbody>
          ))}
        </table>
      </Part>

      <Part
        title="元の色"
        text="役割の色の材料です。ここから直接は使いません。配色を変える時は、この色か、役割との対応を変えます。"
      >
        {palette.map(({ hue, steps }) => (
          <div key={hue} className="cat-hue">
            <p>
              {hueNames[hue] ?? hue}
              <code>{hue}</code>
            </p>
            <ol>
              {steps.map(({ step, hex }) => (
                <li key={step}>
                  <span style={{ background: hex }} />
                  <code>{step}</code>
                  <code>{hex}</code>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </Part>
    </TokenPage>
  );
}

const surface = token('color.surface');

function ColorRow({ info, read }: { info: TokenInfo; read: boolean }) {
  return (
    <tr>
      <td>
        <TokenName name={info.path} copy={info.cssVar} />
      </td>
      <td data-label="使う所">{info.description}</td>
      <td data-label="明るい時">
        <Swatch hex={info.value} source={info.ref} on={read ? surface.value : null} />
      </td>
      <td data-label="暗い時">
        <Swatch hex={info.dark} source={info.darkRef} on={read ? surface.dark : null} />
      </td>
    </tr>
  );
}

function Swatch(props: { hex: string; source: string | null; on: string | null }) {
  return (
    <div className="cat-swatch">
      <span style={{ background: props.hex }} />
      <div>
        <code>{props.hex}</code>
        <small>
          {props.source?.replace('palette.', '')}
          {props.on && `、比 ${contrast(props.hex, props.on).toFixed(1)}`}
        </small>
      </div>
    </div>
  );
}
