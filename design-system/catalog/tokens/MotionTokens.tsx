import { useState } from 'react';
import { Action } from '../../src';
import { Part, TokenName, TokenPage } from './parts';
import { tokensIn } from './tokenData';

export function MotionTokens() {
  const [moved, setMoved] = useState(false);
  return (
    <TokenPage
      id="motion"
      title="動きと重なり"
      lead="動きは「応えたこと」を伝える時だけ、影は「いまの文脈を覆っている」時だけ使います。"
    >
      <Part title="動きの長さ">
        <div className="cat-motion">
          <Action icon="play" onAct={() => setMoved(!moved)}>
            動かして比べる
          </Action>
          {tokensIn('motion').map((t) => (
            <div key={t.path}>
              <div className="cat-track" data-moved={moved || undefined}>
                <span style={{ transitionDuration: t.cssVar }} />
              </div>
              <TokenName name={t.path} copy={t.cssVar} />
              <p className="cat-values">{t.value}</p>
              <p>{t.description}</p>
            </div>
          ))}
        </div>
      </Part>

      <Part title="影" text="カードには影を付けません。ふだんの重なりは、面の色と線で見せます。">
        <div className="cat-lift">
          {tokensIn('lift').map((t) => (
            <div key={t.path}>
              <div className="cat-lift-sample" style={{ boxShadow: t.cssVar }}>
                工具を削除する
              </div>
              <TokenName name={t.path} copy={t.cssVar} />
              <p className="cat-values">{t.value}</p>
              <p>{t.description}</p>
            </div>
          ))}
        </div>
      </Part>
    </TokenPage>
  );
}
