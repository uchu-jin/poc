import { useId, useState, type ReactNode } from 'react';
import { absenceWords, type Datum } from '../datum';

interface ValueProps<T> {
  datum: Datum<T>;
  format?: (value: T) => ReactNode;
  /** unset の時だけ出す、値を入れるための操作 */
  fill?: ReactNode;
}

/** 値ひとつ。確かさを線の種類と言葉で示す */
export function Value<T>({ datum, format = (v) => String(v), fill }: ValueProps<T>) {
  const [open, setOpen] = useState(false);
  const basisId = useId();

  switch (datum.kind) {
    case 'fact':
      return <span className="br-value">{format(datum.value)}</span>;
    case 'draft':
      return (
        <span className="br-value" data-kind="draft">
          {format(datum.value)}
          <span className="br-value-mark">未保存</span>
        </span>
      );
    case 'derived':
      return (
        <span className="br-value" data-kind="derived">
          <button
            type="button"
            className="br-value-basis-toggle"
            aria-expanded={open}
            aria-controls={basisId}
            onClick={() => setOpen(!open)}
          >
            {format(datum.value)}
          </button>
          <span id={basisId} className="br-value-basis" hidden={!open}>
            {datum.basis}
          </span>
        </span>
      );
    default:
      return (
        <span className="br-value" data-kind={datum.kind}>
          <span className="br-value-absence">{absenceWords[datum.kind]}</span>
          {datum.kind === 'unset' && fill}
        </span>
      );
  }
}

/** 属性の並び。Field を入れる */
export function Fields({ children }: { children: ReactNode }) {
  return <dl className="br-fields">{children}</dl>;
}

/** 属性ひとつ（読むため）。Fields の中で使う */
export function Field<T>({ label, ...value }: ValueProps<T> & { label: string }) {
  return (
    <div className="br-field">
      <dt>{label}</dt>
      <dd>
        <Value {...value} />
      </dd>
    </div>
  );
}
