import { useState, type ReactNode } from 'react';
import { Heading, Icon } from '../../src';

export function TokenPage(props: { id: string; title: string; lead: string; children: ReactNode }) {
  return (
    <section id={props.id} className="cat-page" data-spy>
      <Heading align="start">{props.title}</Heading>
      <p className="cat-lead">{props.lead}</p>
      {props.children}
    </section>
  );
}

export function Part({
  title,
  text,
  children,
}: {
  title: string;
  text?: string;
  children: ReactNode;
}) {
  return (
    <section className="cat-part">
      <h3>{title}</h3>
      {text && <p className="cat-part-text">{text}</p>}
      {children}
    </section>
  );
}

/** トークンの名前。押すと CSS で使う形をコピーする */
export function TokenName({ name, copy }: { name: string; copy: string }) {
  const [result, setResult] = useState<'copied' | 'failed' | null>(null);

  const press = async () => {
    try {
      await navigator.clipboard.writeText(copy);
      setResult('copied');
    } catch {
      setResult('failed');
    }
    setTimeout(() => setResult(null), 1600);
  };

  return (
    <button type="button" className="cat-name" title={`${copy} をコピー`} onClick={press}>
      <code>{name}</code>
      <Icon name={result === 'copied' ? 'done' : 'copy'} size="small" />
      <span role="status" className="cat-name-result">
        {result === 'copied' && 'コピーしました'}
        {result === 'failed' && 'コピーできませんでした'}
      </span>
    </button>
  );
}
