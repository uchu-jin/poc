import type { ReactNode } from 'react';

interface ThingProps {
  /** 何の種類か（「貸し出し」「工具」）。エンティティ名を画面の言葉にしたもの */
  kind: string;
  /** 人がその物を呼ぶ名前。ID ではない */
  name: string;
  /** 人が照合に使う番号。内部 ID しかないなら渡さない */
  code?: string;
  state?: ReactNode;
  /** 属性（Fields）・つながり（Relation） */
  children?: ReactNode;
  actions?: ReactNode;
  headingLevel?: 2 | 3 | 4;
}

/** 物ひとつ = エンティティの1件。名前 → 状態 → 属性 → できること の順で並ぶ */
export function Thing({
  kind,
  name,
  code,
  state,
  children,
  actions,
  headingLevel = 3,
}: ThingProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <article className="br-thing">
      <header className="br-thing-head">
        <div>
          <p className="br-thing-kind">
            {kind}
            {code && <span className="br-code">{code}</span>}
          </p>
          <Heading className="br-thing-name">{name}</Heading>
        </div>
        {state}
      </header>
      {children && <div className="br-thing-body">{children}</div>}
      {actions && <footer className="br-thing-actions">{actions}</footer>}
    </article>
  );
}
