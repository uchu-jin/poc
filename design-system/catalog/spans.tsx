import {
  Action,
  Collection,
  Field,
  Fields,
  Flow,
  History,
  Notice,
  Relation,
  State,
  Sync,
  Thing,
  derived,
  draft,
  fact,
  type Column,
  type Turn,
} from '../src';
import type { SpanDef } from './Span';
import {
  ActionDemo,
  ChoiceManyDemo,
  ChoiceOneDemo,
  TextFieldDemo,
  ToggleDemo,
  wait,
} from './demos';

interface Loan {
  id: string;
  tool: string;
  who: string;
  days: number;
  turn: Turn;
  state: string;
}

const loans: Loan[] = [
  { id: '1', tool: '充電式ドリル', who: '佐藤', days: 3, turn: 'you', state: '返却待ち' },
  { id: '2', tool: '高枝切りばさみ', who: '鈴木', days: 12, turn: 'other', state: '承認待ち' },
  { id: '3', tool: '脚立', who: '高橋', days: 7, turn: 'nobody', state: '返却済み' },
];

const columns: Column<Loan>[] = [
  { label: '工具', cell: (l) => l.tool },
  { label: '借りている人', cell: (l) => l.who },
  { label: '日数', numeric: true, cell: (l) => l.days },
  { label: '状態', cell: (l) => <State turn={l.turn} label={l.state} /> },
];

const steps = [
  { id: 'requested', label: '申請' },
  { id: 'approved', label: '承認' },
  { id: 'lent', label: '貸し出し' },
  { id: 'returned', label: '返却' },
];

const people = ['佐藤 葵', '鈴木 陸', '高橋 凛', '田中 湊', '伊藤 紬'].map((name, i) => ({
  id: String(i),
  name,
  onOpen: () => undefined,
}));

const getKey = (l: Loan) => l.id;

export const spans: SpanDef[] = [
  {
    id: 'thing',
    name: 'Thing',
    role: '物',
    rule: 'エンティティの1件。名前、状態、属性、できることの順に並べます。',
    variants: [
      {
        ask: 'これは何？ いまどうなってる？',
        data: `Loan {\n  code: "K-1042"\n  tool → Tool\n  state: "LENT"\n}`,
        ui: (
          <Thing
            kind="貸し出し"
            code="K-1042"
            name="充電式ドリル"
            state={<State turn="you" label="返却待ち" />}
            actions={
              <>
                <Action weight="main" onAct={() => undefined}>
                  返却する
                </Action>
                <Action onAct={() => undefined}>延長を申し込む</Action>
              </>
            }
          >
            <Fields>
              <Field label="借りた日" datum={fact('12月11日（金）')} />
              <Field label="返す日" datum={fact('12月18日（金）')} />
            </Fields>
            <Relation
              label="借りている人"
              holds="one"
              items={people.slice(0, 1)}
              whenEmpty="いまは誰も借りていません"
            />
          </Thing>
        ),
      },
      {
        ask: 'この工具、いま借りられる？',
        data: `Tool {\n  name: "脚立"\n  loans: []\n}`,
        ui: (
          <Thing
            kind="工具"
            name="脚立"
            state={<State turn="you" label="借りられます" />}
            actions={
              <Action weight="main" onAct={() => undefined}>
                借りる
              </Action>
            }
          />
        ),
      },
    ],
  },
  {
    id: 'field',
    name: 'Field',
    role: '属性',
    rule: '値と、その確かさ。データでは同じ null でも、人にとっての意味ごとに言葉を分けます。',
    variants: [
      {
        ask: 'いつまでに返す？',
        data: `due_on: "2026-12-18"`,
        ui: <FieldDemo label="返す日" datum={fact('12月18日（金）')} />,
      },
      {
        ask: '「あと3日」って、どこから数えて？',
        data: `due_on − 今日`,
        ui: (
          <FieldDemo
            label="残り"
            datum={derived('あと3日', '返す日（12月18日）から今日（12月15日）を引いた日数')}
          />
        ),
      },
      {
        ask: 'いま直したところ、もう保存された？',
        data: `due_on: "2026-12-18"\n手元: "2026-12-25"`,
        ui: <FieldDemo label="返す日" datum={draft('12月25日（金）')} />,
      },
      {
        ask: '入れ忘れてる？',
        data: `due_on: null  // 未入力`,
        ui: (
          <FieldDemo
            label="返す日"
            datum={{ kind: 'unset' }}
            fill={
              <Action weight="quiet" onAct={() => undefined}>
                返す日を決める
              </Action>
            }
          />
        ),
      },
      {
        ask: 'もともと無いもの？',
        data: `due_on: null  // 期限なしの貸し出し`,
        ui: <FieldDemo label="返す日" datum={{ kind: 'none' }} />,
      },
      {
        ask: '消えちゃった？',
        data: `due_on: ?  // 取得に失敗`,
        ui: <FieldDemo label="返す日" datum={{ kind: 'unknown' }} />,
      },
      {
        ask: '私が見ちゃだめなもの？',
        data: `due_on: ×  // 403`,
        ui: <FieldDemo label="返す日" datum={{ kind: 'withheld' }} />,
      },
    ],
  },
  {
    id: 'state',
    name: 'State',
    role: '状態',
    rule: '列挙値を、誰の番かに置き換えます。印の形でも見分けられます。',
    variants: [
      {
        ask: '私、何かしないといけない？',
        data: `state: "LENT"`,
        ui: <State turn="you" label="返却待ち" />,
      },
      {
        ask: '待っていればいい？',
        data: `state: "REQUESTED"`,
        ui: <State turn="other" label="鈴木さんの承認待ち" />,
      },
      {
        ask: 'ちゃんと動いてる？',
        data: `state: "SYNCING"`,
        ui: <State turn="system" label="在庫に反映しています" />,
      },
      {
        ask: 'なんで進まないの？',
        data: `state: "OVERDUE"`,
        ui: <State turn="stuck" label="返却期限切れ" />,
      },
      {
        ask: 'もう終わった？',
        data: `state: "RETURNED"`,
        ui: <State turn="nobody" label="返却済み" />,
      },
    ],
  },
  {
    id: 'flow',
    name: 'Flow',
    role: '状態の移り変わり',
    rule: '通った道は実線、これからの道は破線。いまいる所だけに番の色が付きます。',
    variants: [
      {
        ask: 'いまどこ？ あと何がある？',
        data: `state: "APPROVED"\nnext: ["LENT"]`,
        ui: <Flow label="貸し出しの流れ" steps={steps} current="approved" turn="you" />,
      },
      {
        ask: 'ぜんぶ済んだ？',
        data: `state: "RETURNED"\nnext: []`,
        ui: <Flow label="貸し出しの流れ" steps={steps} current="returned" turn="nobody" />,
      },
    ],
  },
  {
    id: 'relation',
    name: 'Relation',
    role: 'つながり',
    rule: '外部キーを関係の言葉にします。「ユーザー」ではなく「借りている人」と書きます。',
    variants: [
      {
        ask: '誰が借りてる？',
        data: `Tool 1 ── 0..1 User`,
        ui: (
          <Relation
            label="借りている人"
            holds="one"
            items={people.slice(0, 1)}
            whenEmpty="いまは誰も借りていません"
          />
        ),
      },
      {
        ask: 'これまで誰が使った？',
        data: `Tool 1 ── 0..* User`,
        ui: (
          <Relation
            label="これまでに借りた人"
            holds="many"
            items={people}
            whenEmpty="まだ誰も借りていません"
          />
        ),
      },
      {
        ask: 'いまは空いてる？',
        data: `borrower_id: null`,
        ui: (
          <Relation
            label="借りている人"
            holds="one"
            items={[]}
            whenEmpty="いまは誰も借りていません"
            connect={<Action onAct={() => undefined}>借りる</Action>}
          />
        ),
      },
    ],
  },
  {
    id: 'collection',
    name: 'Collection',
    role: '集まり',
    rule: '「0件」には3つの意味があります。まだない、条件に合わない、読めていない。',
    variants: [
      {
        ask: 'どれが返ってきてない？',
        data: `loans: [ … 3件 ]`,
        ui: (
          <Collection
            noun="貸し出し"
            load={{ status: 'ready', items: loans }}
            getKey={getKey}
            columns={columns}
          />
        ),
      },
      {
        ask: '最初に何をすればいい？',
        data: `loans: []`,
        ui: (
          <Collection
            noun="貸し出し"
            load={{ status: 'ready', items: [] }}
            getKey={getKey}
            columns={columns}
            first={
              <Action weight="main" onAct={() => undefined}>
                工具を借りる
              </Action>
            }
          />
        ),
      },
      {
        ask: 'あれ、あったはずなのに？',
        data: `loans: []\nfilter: { state: "OVERDUE" }`,
        ui: (
          <Collection
            noun="貸し出し"
            load={{ status: 'ready', items: [] }}
            getKey={getKey}
            columns={columns}
            clearFilter={() => undefined}
          />
        ),
      },
      {
        ask: '全部消えた？',
        data: `GET /loans → 500`,
        ui: (
          <Collection
            noun="貸し出し"
            load={{ status: 'failed', retry: () => wait(600) }}
            getKey={getKey}
            columns={columns}
          />
        ),
      },
    ],
  },
  {
    id: 'history',
    name: 'History',
    role: '起きたこと',
    rule: 'イベントを「誰が、何をした」の文にします。状態は変わっても、起きたことは変わりません。',
    variants: [
      {
        ask: '前に何があった？',
        data: `LoanEvent[]\n  { at, actor, type }`,
        ui: (
          <History
            label="貸し出しの記録"
            events={[
              { id: '1', at: '2026-12-10T10:12:00+09:00', who: '佐藤さん', did: '申請しました' },
              {
                id: '2',
                at: '2026-12-10T15:40:00+09:00',
                who: '鈴木さん',
                did: '承認しました',
                note: '「棚の修理に使うなら大きいビットも持っていって」',
              },
              { id: '3', at: '2026-12-11T09:05:00+09:00', who: '佐藤さん', did: '受け取りました' },
            ]}
          />
        ),
      },
    ],
  },
  {
    id: 'action',
    name: 'Action',
    role: '操作',
    rule: '元に戻せない操作は失うものを、押せない操作は理由を、書かないと使えません。',
    variants: [
      {
        ask: '押したらどうなる？',
        data: `LENT → RETURNED\n// 戻せる`,
        ui: <ActionDemo kind="reversible" />,
      },
      {
        ask: '押しても大丈夫？',
        data: `DELETE Tool\n// Loan 12件も消える`,
        ui: <ActionDemo kind="irreversible" />,
      },
      {
        ask: 'なんで押せないの？',
        data: `tool.state: "LENT"\n// 借りられる条件を満たさない`,
        ui: <ActionDemo kind="blocked" />,
      },
    ],
  },
  {
    id: 'textfield',
    name: 'TextField',
    role: '書く属性',
    rule: '保存済みの値と違う間は、枠が破線になります。',
    variants: [
      {
        ask: '直したところ、もう保存された？',
        data: `purpose: "棚の修理"\n手元: "棚とドアの修理"`,
        ui: <TextFieldDemo saved="棚の修理" initial="棚とドアの修理" />,
      },
      {
        ask: 'どこを直せばいい？',
        data: `purpose: text NOT NULL\n手元: ""`,
        ui: <TextFieldDemo initial="" />,
      },
    ],
  },
  {
    id: 'choice',
    name: 'Choice',
    role: '選ぶ属性',
    rule: '見た目は指定しません。いくつ選べて、候補がいくつあるかで決まります。',
    variants: [
      {
        ask: 'どっちにしよう？',
        data: `pickup: enum(2)\n// 1つ選ぶ・少ない`,
        ui: (
          <ChoiceOneDemo
            label="受け取り方"
            options={[
              { value: 'counter', label: '窓口で受け取る', note: '平日 9時から17時' },
              { value: 'locker', label: 'ロッカーで受け取る', note: 'いつでも' },
            ]}
          />
        ),
      },
      {
        ask: 'うちの部署はどれ？',
        data: `dept_id → Dept(8)\n// 1つ選ぶ・多い`,
        ui: (
          <ChoiceOneDemo
            label="使う部署"
            options={['総務', '経理', '人事', '営業', '開発', '製造', '品質管理', '物流'].map(
              (d) => ({ value: d, label: d }),
            )}
          />
        ),
      },
      {
        ask: 'あれもこれも付けたい',
        data: `Loan *──* Accessory\n// いくつでも`,
        ui: (
          <ChoiceManyDemo
            label="一緒に借りる物"
            options={[
              { value: 'bit', label: 'ビットセット' },
              { value: 'battery', label: '予備の電池' },
              { value: 'glasses', label: '保護めがね' },
            ]}
          />
        ),
      },
    ],
  },
  {
    id: 'toggle',
    name: 'Toggle',
    role: '二択の属性',
    rule: 'オンとオフではなく、そうするとどうなるかを書きます。',
    variants: [
      {
        ask: 'オンにすると何が来るの？',
        data: `remind: true`,
        ui: <ToggleDemo initial />,
      },
      {
        ask: 'オフだと何も来ない？',
        data: `remind: false`,
        ui: <ToggleDemo initial={false} />,
      },
    ],
  },
  {
    id: 'sync',
    name: 'Sync',
    role: '届いたか',
    rule: '手元と記録のあいだの線。つながれば実線になります。',
    variants: [
      {
        ask: 'このまま閉じたら消える？',
        data: `手元 ≠ 記録`,
        ui: <Sync state={{ status: 'draft' }} />,
      },
      {
        ask: 'いま閉じても平気？',
        data: `PUT /loans/1042 …`,
        ui: <Sync state={{ status: 'saving' }} />,
      },
      {
        ask: '保存できた？',
        data: `手元 = 記録\nupdated_at: 14:02`,
        ui: <Sync state={{ status: 'saved', at: '2026-12-15T14:02:00+09:00' }} />,
      },
      {
        ask: '書いたもの、消えた？',
        data: `PUT → 通信エラー`,
        ui: <Sync state={{ status: 'failed', retry: () => wait(600) }} />,
      },
      {
        ask: '誰かの変更を消しちゃう？',
        data: `PUT → 409\nversion: 4 ≠ 5`,
        ui: <Sync state={{ status: 'conflict', who: '鈴木さん', review: () => undefined }} />,
      },
    ],
  },
  {
    id: 'notice',
    name: 'Notice',
    role: '知らせ',
    rule: '起きたこと、いまの状態、次の一手の順に書きます。謝るより、何が無事かを伝えます。',
    variants: [
      {
        ask: '何が起きた？ どうすればいい？',
        data: `POST /loans → 409\n// 先に借りられた`,
        ui: (
          <Notice
            tone="trouble"
            happened="充電式ドリルは、先に高橋さんが借りました"
            now="あなたの申請は送られていません。入力した内容は残っています。"
            next={<Action onAct={() => undefined}>ほかのドリルを探す</Action>}
          />
        ),
      },
      {
        ask: 'ほっといて大丈夫？',
        data: `due_on − 今日 = 1`,
        ui: (
          <Notice
            tone="caution"
            happened="返す日は明日です"
            now="次に借りる人が待っています。延長はできません。"
          />
        ),
      },
      {
        ask: '何か変わった？',
        data: `location: "A棟" → "B棟"`,
        ui: (
          <Notice
            tone="record"
            happened="返却場所がB棟1階に変わりました"
            now="12月14日から。A棟では受け付けていません。"
          />
        ),
      },
    ],
  },
];

function FieldDemo(props: React.ComponentProps<typeof Field<string>>) {
  return (
    <Fields>
      <Field {...props} />
    </Fields>
  );
}
