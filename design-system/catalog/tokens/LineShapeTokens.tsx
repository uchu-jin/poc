import { Action, Field, Fields, Heading, Icon, derived, draft, fact } from '../../src';
import { Part, TokenName, TokenPage } from './parts';
import { tokensIn } from './tokenData';

const inUse: Record<string, React.ReactNode> = {
  'line.fact': <Field label="返す日" datum={fact('12月18日（金）')} />,
  'line.open': <Field label="返す日" datum={draft('12月25日（金）')} />,
  'line.derived': (
    <Field
      label="残り"
      datum={derived('あと3日', '返す日（12月18日）から今日（12月15日）を引いた日数')}
    />
  ),
};

const shapes = tokensIn('shape').filter((t) => !/line-width|bridge/.test(t.path));
const bridges = tokensIn('shape').filter((t) => t.path.includes('bridge'));
const widths = tokensIn('shape').filter((t) => t.path.includes('line-width'));

export function LineShapeTokens() {
  return (
    <TokenPage
      id="line"
      title="線と形"
      lead="線は「どれだけ確かか」、形は「物か、操作か、しるしか」を表します。"
    >
      <Part title="線の種類">
        <table className="cat-table">
          <thead>
            <tr>
              <th scope="col">名前</th>
              <th scope="col">線</th>
              <th scope="col">意味</th>
              <th scope="col">使うと</th>
            </tr>
          </thead>
          <tbody>
            {tokensIn('line').map((t) => (
              <tr key={t.path}>
                <td>
                  <TokenName name={t.path} copy={t.cssVar} />
                </td>
                <td data-label="線">
                  <span className="cat-line" style={{ borderTopStyle: t.value as 'solid' }} />
                </td>
                <td data-label="意味">{t.description}</td>
                <td data-label="使うと">
                  <Fields>{inUse[t.path]}</Fields>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Part>

      <Part title="線の太さ">
        <div className="cat-pair">
          {widths.map((t) => (
            <div key={t.path}>
              <span className="cat-line" style={{ borderTopWidth: t.cssVar }} />
              <TokenName name={t.path} copy={t.cssVar} />
              <p className="cat-values">{t.value}</p>
              <p>{t.description}</p>
            </div>
          ))}
        </div>
      </Part>

      <Part title="橋の線" text="見出しの下に架ける、グラデーションの短い線です。">
        <Heading level={3} align="start">
          Service
        </Heading>
        <div className="cat-pair cat-bridges">
          {bridges.map((t) => (
            <div key={t.path}>
              <TokenName name={t.path} copy={t.cssVar} />
              <p className="cat-values">{t.value}</p>
              <p>{t.description}</p>
            </div>
          ))}
        </div>
      </Part>

      <Part
        title="角の丸み"
        text="四角は物、角が丸ければ押せる操作、円はしるしです。状態や分類を丸いラベルにはしません。"
      >
        <div className="cat-pair">
          {shapes.map((t) => (
            <div key={t.path}>
              {t.path === 'shape.act' ? (
                <Action weight="main" onAct={() => undefined}>
                  返却する
                </Action>
              ) : t.path === 'shape.mark' ? (
                <span className="br-service-mark cat-mark">
                  <Icon name="logo" size="large" />
                </span>
              ) : (
                <div className="cat-shape">充電式ドリル</div>
              )}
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
