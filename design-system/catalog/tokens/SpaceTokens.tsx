import type { ReactNode } from 'react';
import { State } from '../../src';
import { Part, TokenName, TokenPage } from './parts';
import { token, tokensIn } from './tokenData';

export function SpaceTokens() {
  return (
    <TokenPage
      id="space"
      title="余白"
      lead="余白は「データの近さ」を表します。2つの物の関係が決まれば、あける幅も決まります。"
    >
      <Part title="近い順">
        <table className="cat-table">
          <thead>
            <tr>
              <th scope="col">名前</th>
              <th scope="col">値</th>
              <th scope="col">幅</th>
              <th scope="col">あける所</th>
            </tr>
          </thead>
          <tbody>
            {tokensIn('near').map((t) => (
              <tr key={t.path}>
                <td>
                  <TokenName name={t.path} copy={t.cssVar} />
                </td>
                <td data-label="値">
                  <code>{t.value}</code>
                </td>
                <td data-label="幅">
                  <span className="cat-ruler" style={{ width: t.cssVar }} />
                </td>
                <td data-label="あける所">{t.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Part>

      <Part
        title="画面での使い方"
        text="色の付いた所が余白です。中の物どうしが近いほど、狭くなっています。"
      >
        <div className="cat-anatomy">
          <p className="cat-anatomy-title">今週返ってくる工具</p>
          <Gap name="near.group" note="見出しと、物の集まり" />
          <Card name="充電式ドリル" state={<State turn="you" label="返却待ち" />} detailed />
          <Gap name="near.thing" note="物と、次の物" />
          <Card name="高枝切りばさみ" state={<State turn="other" label="承認待ち" />} />
        </div>
      </Part>

      <Part title="押せる大きさ" text="余白を詰めても、押せる範囲はこれより小さくしません。">
        <ul className="cat-reach">
          {tokensIn('reach').map((t) => (
            <li key={t.path}>
              <span style={{ width: t.cssVar, height: t.cssVar }} />
              <div>
                <TokenName name={t.path} copy={t.cssVar} />
                <p className="cat-values">{t.value}</p>
                <p>{t.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Part>
    </TokenPage>
  );
}

function Card(props: { name: string; state: ReactNode; detailed?: boolean }) {
  return (
    <div className="cat-anatomy-card">
      <p className="cat-anatomy-name">{props.name}</p>
      {props.state}
      {props.detailed && (
        <>
          <Gap name="near.thing" note="名前と、属性のまとまり" />
          <p className="cat-anatomy-label">返す日</p>
          <Gap name="near.word" note="ラベルと、その値" />
          <p>12月18日（金）</p>
          <Gap name="near.attribute" note="属性と、次の属性" />
          <p className="cat-anatomy-label">借りている人</p>
          <Gap name="near.word" note="ラベルと、その値" />
          <p>佐藤 葵</p>
        </>
      )}
    </div>
  );
}

function Gap({ name, note }: { name: string; note: string }) {
  const t = token(name);
  return (
    <div className="cat-gap" style={{ height: t.cssVar }}>
      <span>
        <code>{name}</code> {t.value}
        <i>{note}</i>
      </span>
    </div>
  );
}
