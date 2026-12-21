import { useState, type ReactNode } from 'react';

export interface RelatedThing {
  id: string;
  name: string;
  note?: string;
  href?: string;
  onOpen?: () => void;
}

interface RelationProps {
  /** つながりを関係の言葉で書く（「借りている人」）。テーブル名（「ユーザー」）にしない */
  label: string;
  /** one: 相手は1つまで／many: いくつでも */
  holds: 'one' | 'many';
  items: readonly RelatedThing[];
  whenEmpty: string;
  /** つなぐための操作 */
  connect?: ReactNode;
  /** many の時、はじめに見せる数 */
  showAtFirst?: number;
}

/** ほかの物とのつながり */
export function Relation({
  label,
  holds,
  items,
  whenEmpty,
  connect,
  showAtFirst = 3,
}: RelationProps) {
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, showAtFirst);
  const rest = items.length - shown.length;
  return (
    <div className="br-relation">
      <p className="br-relation-label">
        {label}
        {holds === 'many' && items.length > 0 && (
          <span className="br-relation-count">{items.length}件</span>
        )}
      </p>
      {items.length === 0 && <p className="br-value-absence">{whenEmpty}</p>}
      {items.length > 0 && (
        <ul>
          {shown.map((item) => (
            <li key={item.id}>
              <RelatedLink item={item} />
              {item.note && <span className="br-hint">{item.note}</span>}
            </li>
          ))}
        </ul>
      )}
      {rest > 0 && (
        <button
          type="button"
          className="br-action"
          data-weight="quiet"
          onClick={() => setAll(true)}
        >
          ほか{rest}件を見る
        </button>
      )}
      {connect}
    </div>
  );
}

function RelatedLink({ item }: { item: RelatedThing }) {
  if (item.href) {
    return (
      <a className="br-link" href={item.href} onClick={item.onOpen}>
        {item.name}
      </a>
    );
  }
  if (item.onOpen) {
    return (
      <button type="button" className="br-link" onClick={item.onOpen}>
        {item.name}
      </button>
    );
  }
  return <span>{item.name}</span>;
}
