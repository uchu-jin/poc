import { useId, useState, type ReactNode } from 'react';

export interface Variant {
  ask: string;
  data: string;
  ui: ReactNode;
}

export interface SpanDef {
  id: string;
  name: string;
  role: string;
  rule: string;
  /** ページの幅いっぱいで見せる部品 */
  wide?: boolean;
  variants: [Variant, ...Variant[]];
}

/** 部品ひとつ分の橋。データの側を選ぶと、問いと UI が変わる */
export function Span({ span }: { span: SpanDef }) {
  const [at, setAt] = useState(0);
  const group = useId();
  const now = span.variants[at] ?? span.variants[0];

  return (
    <article
      id={span.id}
      className="cat-span"
      data-wide={span.wide}
      data-spy
      aria-labelledby={`${span.id}-name`}
    >
      <header>
        <h3 id={`${span.id}-name`}>{span.name}</h3>
        <p>{span.rule}</p>
      </header>
      <p className="cat-ask">{now.ask}</p>
      <div className="cat-ui" key={at}>
        {now.ui}
      </div>
      <fieldset className="cat-data">
        <legend className="br-sr">{span.name}のデータを選ぶ</legend>
        {span.variants.map((v, i) => (
          <label key={v.data}>
            <input
              type="radio"
              className="br-sr"
              name={group}
              checked={i === at}
              onChange={() => setAt(i)}
            />
            <code>{v.data}</code>
          </label>
        ))}
      </fieldset>
    </article>
  );
}
