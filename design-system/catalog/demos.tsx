import { useState } from 'react';
import { Action, Choice, TextField, Toggle, type ChoiceOption } from '../src';

export const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

export function ActionDemo({ kind }: { kind: 'reversible' | 'irreversible' | 'blocked' }) {
  const [said, setSaid] = useState('');
  const act = async (word: string) => {
    await wait(600);
    setSaid(word);
  };
  return (
    <div className="cat-stack">
      {kind === 'reversible' && (
        <Action weight="main" onAct={() => act('返却しました')}>
          返却する
        </Action>
      )}
      {kind === 'irreversible' && (
        <Action
          effect="irreversible"
          consequence="「充電式ドリル」と、これまでの貸し出し記録12件が消えます。"
          onAct={() => act('削除しました（見本なので何も消えていません）')}
        >
          工具を削除する
        </Action>
      )}
      {kind === 'blocked' && (
        <Action
          weight="main"
          blockedBy="佐藤さんが返却するまで借りられません"
          onAct={() => undefined}
        >
          借りる
        </Action>
      )}
      <p role="status">{said}</p>
    </div>
  );
}

export function TextFieldDemo({ saved, initial }: { saved?: string; initial: string }) {
  const [value, setValue] = useState(initial);
  const error =
    value.trim() === '' && saved === undefined ? '使う目的を入力してください' : undefined;
  return (
    <TextField
      label="使う目的"
      hint="承認する人が見ます"
      required
      value={value}
      onChange={setValue}
      error={error}
      {...(saved === undefined ? {} : { saved })}
    />
  );
}

export function ChoiceOneDemo({ label, options }: { label: string; options: ChoiceOption[] }) {
  const [value, setValue] = useState<string | null>(null);
  return (
    <Choice label={label} pick="one" required options={options} value={value} onChange={setValue} />
  );
}

export function ChoiceManyDemo({ label, options }: { label: string; options: ChoiceOption[] }) {
  const [value, setValue] = useState<string[]>(['bit']);
  return <Choice label={label} pick="many" options={options} value={value} onChange={setValue} />;
}

export function ToggleDemo({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial);
  return (
    <Toggle
      label="返却日のお知らせ"
      on={on}
      onChange={setOn}
      whenOn="前日の朝9時にメールが届きます"
      whenOff="メールは届きません"
    />
  );
}
