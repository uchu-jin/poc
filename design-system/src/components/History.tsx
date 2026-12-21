export interface HistoryEvent {
  id: string;
  /** ISO 8601 */
  at: string;
  /** 誰が（「佐藤さん」「システム」） */
  who: string;
  /** 何をした。過去形で書く（「返却しました」） */
  did: string;
  note?: string;
}

export function formatMoment(iso: string): string {
  return new Intl.DateTimeFormat('ja-JP', {
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

/** 起きたこと。新しい順に並べ、書き換えない */
export function History({ label, events }: { label: string; events: readonly HistoryEvent[] }) {
  const newestFirst = [...events].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return (
    <ol className="br-history" aria-label={label}>
      {newestFirst.map((e) => (
        <li key={e.id}>
          <time dateTime={e.at}>{formatMoment(e.at)}</time>
          <p>
            {e.who}が{e.did}
          </p>
          {e.note && <p className="br-hint">{e.note}</p>}
        </li>
      ))}
    </ol>
  );
}
