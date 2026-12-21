import type { ReactNode } from 'react';
import { Action } from './Action';

/** 集まりの読み込み状態。「0件」と「読めていない」を型で区別する */
export type Load<T> =
  | { status: 'loading' }
  | { status: 'failed'; retry: () => void | Promise<void> }
  | { status: 'ready'; items: readonly T[] };

export interface Column<T> {
  label: string;
  cell: (item: T) => ReactNode;
  /** 大小を比べる数値。右にそろえる */
  numeric?: boolean;
}

type CollectionProps<T> = {
  /** 何の集まりか（「貸し出し」）。空の時の文にも使う */
  noun: string;
  load: Load<T>;
  getKey: (item: T) => string;
  /** 絞り込み中なら渡す。0件の理由が「まだない」のか「条件に合わない」のかを分ける */
  clearFilter?: (() => void) | undefined;
  /** まだ1件もない時に勧める、最初の一歩 */
  first?: ReactNode;
} & ({ columns: readonly Column<T>[] } | { renderItem: (item: T) => ReactNode });

/** 同じ種類の物の集まり。項目を見比べるなら columns、1件ずつ読むなら renderItem */
export function Collection<T>(props: CollectionProps<T>) {
  const { noun, load, getKey, clearFilter, first } = props;

  if (load.status === 'loading') {
    return (
      <p className="br-collection-message" role="status">
        {noun}を読み込んでいます
      </p>
    );
  }
  if (load.status === 'failed') {
    return (
      <div className="br-collection-message" role="alert">
        <p>{noun}を読み込めませんでした。記録が消えたわけではありません。</p>
        <Action onAct={load.retry}>もう一度読み込む</Action>
      </div>
    );
  }
  if (load.items.length === 0) {
    return clearFilter ? (
      <div className="br-collection-message">
        <p>条件に合う{noun}はありません。</p>
        <Action onAct={clearFilter}>条件を外す</Action>
      </div>
    ) : (
      <div className="br-collection-message">
        <p>{noun}はまだありません。</p>
        {first}
      </div>
    );
  }
  if ('renderItem' in props) {
    return (
      <ul className="br-collection-list" aria-label={noun}>
        {load.items.map((item) => (
          <li key={getKey(item)}>{props.renderItem(item)}</li>
        ))}
      </ul>
    );
  }
  return (
    <div className="br-collection-scroll" role="region" aria-label={noun} tabIndex={0}>
      <table className="br-table">
        <thead>
          <tr>
            {props.columns.map((c) => (
              <th key={c.label} scope="col" data-numeric={c.numeric || undefined}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {load.items.map((item) => (
            <tr key={getKey(item)}>
              {props.columns.map((c) => (
                <td key={c.label} data-numeric={c.numeric || undefined}>
                  {c.cell(item)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
