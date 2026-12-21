/**
 * 状態を「いま誰の番か」で分ける。データの状態名がいくつあっても、この5つのどれかになる。
 * you: あなた／other: ほかの人／system: システムが処理中／nobody: 終わった／stuck: 止まっている
 */
export type Turn = 'you' | 'other' | 'system' | 'nobody' | 'stuck';

export const turnWords: Record<Turn, string> = {
  you: 'あなたの番',
  other: '相手の番',
  system: '処理中',
  nobody: '完了',
  stuck: '止まっています',
};

/** 番を表す印。色が見えなくても形で分かる */
export function TurnMark({ turn }: { turn: Turn }) {
  return (
    <svg className="br-turn-mark" data-turn={turn} viewBox="0 0 16 16" aria-hidden="true">
      {turn === 'you' && <circle cx="8" cy="8" r="6" className="br-mark-fill" />}
      {turn === 'other' && <circle cx="8" cy="8" r="5" />}
      {turn === 'system' && <path d="M8 3a5 5 0 1 1-5 5" />}
      {turn === 'nobody' && <path d="M3 8.5 6.5 12 13 4.5" />}
      {turn === 'stuck' && <path d="M4 4l8 8M12 4l-8 8" />}
    </svg>
  );
}

/** 物の状態。label は画面の言葉で書く（「返却待ち」。REQUESTED などは出さない） */
export function State({ turn, label }: { turn: Turn; label: string }) {
  return (
    <span className="br-state" data-turn={turn}>
      <TurnMark turn={turn} />
      <span>{label}</span>
      <span className="br-sr">（{turnWords[turn]}）</span>
    </span>
  );
}
