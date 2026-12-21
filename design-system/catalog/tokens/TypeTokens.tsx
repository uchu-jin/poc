import { Part, TokenName, TokenPage } from './parts';
import { tokensIn, typeStyles } from './tokenData';

const samples: Record<string, string> = {
  display: '考えとデータに、橋を。',
  title: '迷わない画面は、問いから始まる',
  name: '「いつまで？」に答える日付',
  lead: 'データは事実を、人は問いを。その間を、すらすら読める言葉でつなぎます。',
  body: '人は問いを持ち、データは事実を持っています。画面の仕事は、その2つを同じ言葉で結ぶことです。',
  act: 'この内容で進める',
  label: 'いま動く人',
  note: '12月15日 14:02 に保存しました',
};

const fontSamples: Record<string, string> = {
  heading: 'Service & Works　橋を架ける',
  voice: '人の言葉は、やわらかく。 Aa 0123456789',
  record: 'K-0O1lI  due_on  2026-12-18',
};

export function TypeTokens() {
  return (
    <TokenPage
      id="type"
      title="タイポグラフィ"
      lead="見出しの欧文は Open Sans、和文は Noto Sans JP です。大きさは「何を読むか」で選びます。"
    >
      <Part
        title="文字の組み合わせ"
        text="大きさ・太さ・行の高さをまとめたもの。font: にそのまま渡します。"
      >
        <ul className="cat-type-list">
          {typeStyles.map((t) => (
            <li key={t.path}>
              <p className="cat-type-sample" style={{ font: t.cssVar }}>
                {samples[t.path.replace('type.', '')]}
              </p>
              <div>
                <TokenName name={t.path} copy={`font: ${t.cssVar};`} />
                <p className="cat-values">
                  {t.px}、太さ {t.weight}、行の高さ {t.leading}
                </p>
                <p>{t.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Part>

      <Part title="書体">
        <ul className="cat-type-list">
          {tokensIn('font').map((t) => (
            <li key={t.path}>
              <p className="cat-type-sample cat-font-sample" style={{ fontFamily: t.cssVar }}>
                {fontSamples[t.path.replace('font.', '')]}
              </p>
              <div>
                <TokenName name={t.path} copy={t.cssVar} />
                <p className="cat-values">{t.value}</p>
                <p>{t.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Part>

      <Part title="字間" text="主な操作だけ、字間を広くあけます。">
        <div className="cat-pair">
          {tokensIn('tracking').map((t) => (
            <div key={t.path}>
              <p className="cat-weight" style={{ letterSpacing: t.cssVar }}>
                橋を架ける
              </p>
              <TokenName name={t.path} copy={t.cssVar} />
              <p className="cat-values">{t.value}</p>
              <p>{t.description}</p>
            </div>
          ))}
        </div>
      </Part>

      <Part title="太さと行の高さ">
        <div className="cat-pair">
          {tokensIn('weight').map((t) => (
            <div key={t.path}>
              <p className="cat-weight" style={{ fontWeight: t.cssVar }}>
                橋を架ける
              </p>
              <TokenName name={t.path} copy={t.cssVar} />
              <p className="cat-values">{t.value}</p>
              <p>{t.description}</p>
            </div>
          ))}
          {tokensIn('leading').map((t) => (
            <div key={t.path}>
              <p className="cat-leading" style={{ lineHeight: t.cssVar }}>
                次に何をすればいいか、迷わない。それだけで、データは役に立ちはじめます。
              </p>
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
