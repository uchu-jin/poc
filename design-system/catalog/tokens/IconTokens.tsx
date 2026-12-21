import { Action, Icon } from '../../src';
import type { IconName } from '../../src/icons';
import iconSource from '../../tokens/icons.json';
import { Part, TokenName, TokenPage } from './parts';
import { tokensIn } from './tokenData';

const groupNotes: Record<string, string> = {
  操作: 'データに何をするか。押すと何かが変わるもの',
  移動: '見ている場所を変える。データは変わらない',
  物: 'どんなデータか。エンティティや属性の種類',
  状態: 'データがいまどうなっているか',
};

const sizes = tokensIn('icon').filter((t) => t.path !== 'icon.stroke');
const stroke = tokensIn('icon').find((t) => t.path === 'icon.stroke')!;
const total = iconSource.groups.reduce((sum, g) => sum + g.icons.length, 0);

export function IconTokens() {
  return (
    <TokenPage
      id="icon"
      title="アイコン"
      lead={`${total}個。絵柄の名前ではなく、意味の名前で呼びます（trash ではなく remove）。`}
    >
      {iconSource.groups.map((g) => (
        <Part key={g.name} title={g.name} text={groupNotes[g.name]!}>
          <ul className="cat-icons">
            {g.icons.map((icon) => (
              <li key={icon.name}>
                <Icon name={icon.name as IconName} size="large" />
                <div>
                  <TokenName name={icon.name} copy={`<Icon name="${icon.name}" />`} />
                  <p>{icon.use}</p>
                </div>
              </li>
            ))}
          </ul>
        </Part>
      ))}

      <Part title="大きさ" text="並べる文字に合わせて選びます。">
        <div className="cat-pair">
          {sizes.map((t) => (
            <div key={t.path}>
              <div className="cat-icon-size">
                <Icon
                  name="date"
                  size={t.path.replace('icon.', '') as 'small' | 'plain' | 'large'}
                />
              </div>
              <TokenName name={t.path} copy={t.cssVar} />
              <p className="cat-values">{t.value}</p>
              <p>{t.description}</p>
            </div>
          ))}
          <div>
            <div className="cat-icon-size">
              <Icon name="edit" size="large" />
            </div>
            <TokenName name={stroke.path} copy={stroke.cssVar} />
            <p className="cat-values">{stroke.value}</p>
            <p>{stroke.description}</p>
          </div>
        </div>
      </Part>

      <Part
        title="言葉と一緒に使う"
        text="アイコンだけのボタンは作れません。意味は言葉が伝え、アイコンは見つけやすくします。"
      >
        <div className="cat-row">
          <Action weight="main" icon="add" onAct={() => undefined}>
            工具を追加する
          </Action>
          <Action icon="filter" onAct={() => undefined}>
            絞り込む
          </Action>
          <Action weight="quiet" icon="undo" onAct={() => undefined}>
            元に戻す
          </Action>
        </div>
      </Part>
    </TokenPage>
  );
}
