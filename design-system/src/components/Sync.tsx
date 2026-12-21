import { Action } from './Action';
import { formatMoment } from './History';

export type SyncState =
  | { status: 'draft' }
  | { status: 'saving' }
  | { status: 'saved'; at: string }
  | { status: 'failed'; retry: () => void | Promise<void> }
  | { status: 'conflict'; who: string; review: () => void };

/** 手元の入力が記録に届いたか。保存できる画面には必ず1つ置く */
export function Sync({ state }: { state: SyncState }) {
  return (
    <div className="br-sync" data-status={state.status}>
      <span className="br-sync-line" aria-hidden="true" />
      <p role="status">{syncWords(state)}</p>
      {state.status === 'failed' && <Action onAct={state.retry}>もう一度保存する</Action>}
      {state.status === 'conflict' && <Action onAct={state.review}>違いを見比べる</Action>}
    </div>
  );
}

function syncWords(state: SyncState): string {
  switch (state.status) {
    case 'draft':
      return 'まだ保存していません';
    case 'saving':
      return '保存しています';
    case 'saved':
      return `${formatMoment(state.at)}に保存しました`;
    case 'failed':
      return '保存できませんでした。入力はこの画面に残っています';
    case 'conflict':
      return `${state.who}が先に更新しました。入力はまだ保存していません`;
  }
}
