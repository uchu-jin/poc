import { useId } from 'react';

export interface ChoiceOption {
  value: string;
  label: string;
  note?: string;
}

type ChoiceProps = {
  label: string;
  options: readonly ChoiceOption[];
  required?: boolean;
} & (
  | { pick: 'one'; value: string | null; onChange: (value: string) => void }
  | { pick: 'many'; value: readonly string[]; onChange: (value: string[]) => void }
);

/** これより多い「1つ選ぶ」は、並べず開いて選ぶ形にする */
export const LISTED_AT_MOST = 6;

/**
 * 決まった候補から選ぶ。見た目は指定せず、データの形で決まる。
 * 1つ・少ない → 並べる／1つ・多い → 開いて選ぶ／いくつでも → チェック
 */
export function Choice(props: ChoiceProps) {
  const { label, options, required = false } = props;
  const id = useId();
  const mark = required && <span className="br-required">必須</span>;

  if (props.pick === 'one' && options.length > LISTED_AT_MOST) {
    return (
      <div className="br-choice">
        <div className="br-label-row">
          <label htmlFor={id}>{label}</label>
          {mark}
        </div>
        <select
          id={id}
          className="br-input"
          required={required}
          value={props.value ?? ''}
          onChange={(e) => props.onChange(e.target.value)}
        >
          <option value="" disabled>
            選んでください
          </option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.note ? `${o.label}（${o.note}）` : o.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  const isPicked = (value: string) =>
    props.pick === 'one' ? props.value === value : props.value.includes(value);

  const toggle = (value: string) => {
    if (props.pick === 'one') props.onChange(value);
    else if (props.value.includes(value)) props.onChange(props.value.filter((v) => v !== value));
    else props.onChange([...props.value, value]);
  };

  return (
    <fieldset className="br-choice">
      <legend className="br-label-row">
        {label}
        {mark}
        {props.pick === 'many' && <span className="br-hint">いくつでも</span>}
      </legend>
      <div className="br-choice-list">
        {options.map((o) => (
          <label key={o.value} className="br-choice-option">
            <input
              type={props.pick === 'one' ? 'radio' : 'checkbox'}
              name={id}
              value={o.value}
              required={required && props.pick === 'one'}
              checked={isPicked(o.value)}
              onChange={() => toggle(o.value)}
            />
            <span>
              {o.label}
              {o.note && <span className="br-hint">{o.note}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
