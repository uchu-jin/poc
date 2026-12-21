import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Action, Field, Fields, State, derived, fact } from '../src';

type Key = 'what' | 'turn' | 'due' | 'left' | 'next';

const questions: [Key, string][] = [
  ['what', 'これは何だっけ？'],
  ['turn', 'いま、誰の番？'],
  ['due', 'いつまでに返す？'],
  ['left', 'あと何日ある？'],
  ['next', '次に何をすればいい？'],
];

interface Line {
  id: string;
  key: Key;
  side: 'you' | 'record';
  d: string;
}

/** 1件の貸し出しを例に、考え・UI・データを線で結んで見せる */
export function HeroBridge() {
  const [returned, setReturned] = useState(false);
  const [active, setActive] = useState<Key | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const lines = useBridgeLines(root, returned);

  const record: [Key, string, string][] = [
    ['what', 'tool_id', '17 → "充電式ドリル"'],
    ['turn', 'state', returned ? '"RETURNED"' : '"LENT"'],
    ['due', 'due_on', '"2026-12-18"'],
    ['left', returned ? 'due_on − returned_at' : 'due_on − 今日', '3'],
    ['next', 'returned_at', returned ? '"2026-12-15"' : 'null'],
  ];

  const end = (key: Key, side: 'think' | 'ui' | 'data') => ({
    'data-end': side,
    'data-key': key,
    'data-active': active === key || undefined,
    onPointerEnter: () => setActive(key),
    onPointerLeave: () => setActive(null),
  });
  const part = (key: Key, children: ReactNode) => (
    <div className="cat-hero-part" {...end(key, 'ui')}>
      {children}
    </div>
  );

  return (
    <div className="cat-hero" ref={root}>
      <svg className="cat-hero-lines" aria-hidden="true">
        {lines.map((l) => (
          <path
            key={l.id}
            d={l.d}
            data-side={l.side}
            data-derived={l.key === 'left' || undefined}
            data-active={active === l.key || undefined}
          />
        ))}
      </svg>

      <div className="cat-hero-think">
        <h2>人が思うこと</h2>
        <ul>
          {questions.map(([key, text]) => (
            <li key={key}>
              <span {...end(key, 'think')}>{text}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="cat-hero-ui">
        <h2>UI</h2>
        <div className="br-thing">
          <div className="cat-hero-head">
            {part('what', <p className="br-thing-name">充電式ドリル</p>)}
            {part(
              'turn',
              returned ? (
                <State turn="nobody" label="返却済み" />
              ) : (
                <State turn="you" label="返却待ち" />
              ),
            )}
          </div>
          <div className="cat-hero-body">
            {part(
              'due',
              <Fields>
                <Field label="返す日" datum={fact('12月18日（金）')} />
              </Fields>,
            )}
            {part(
              'left',
              <Fields>
                <Field
                  label={returned ? '返却' : '残り'}
                  datum={
                    returned
                      ? derived(
                          '3日早く返却',
                          '返す日（12月18日）から返した日（12月15日）を引いた日数',
                        )
                      : derived('あと3日', '返す日（12月18日）から今日（12月15日）を引いた日数')
                  }
                />
              </Fields>,
            )}
            {part(
              'next',
              returned ? (
                <Action weight="quiet" onAct={() => setReturned(false)}>
                  例を最初に戻す
                </Action>
              ) : (
                <Action weight="main" onAct={() => setReturned(true)}>
                  返却する
                </Action>
              ),
            )}
          </div>
        </div>
      </div>

      <div className="cat-hero-data">
        <h2>データが持つこと</h2>
        <dl>
          {record.map(([key, name, value]) => (
            <div key={key}>
              <div {...end(key, 'data')}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function useBridgeLines(root: React.RefObject<HTMLDivElement | null>, version: unknown): Line[] {
  const [lines, setLines] = useState<Line[]>([]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setLines(measure(el)));
    observer.observe(el);
    el.querySelectorAll('[data-end]').forEach((e) => observer.observe(e));
    return () => observer.disconnect();
  }, [root, version]);

  return lines;
}

function measure(root: HTMLElement): Line[] {
  const base = root.getBoundingClientRect();
  const box = (side: string, key: Key) =>
    root.querySelector(`[data-end='${side}'][data-key='${key}']`)?.getBoundingClientRect();

  return questions.flatMap(([key]) => {
    const think = box('think', key);
    const ui = box('ui', key);
    const data = box('data', key);
    if (!think || !ui || !data) return [];
    return [
      { id: `${key}-you`, key, side: 'you' as const, d: curve(think, ui, base) },
      { id: `${key}-record`, key, side: 'record' as const, d: curve(ui, data, base) },
    ];
  });
}

function curve(from: DOMRect, to: DOMRect, base: DOMRect): string {
  const gap = 8;
  const x1 = from.right - base.left + gap;
  const y1 = from.top + from.height / 2 - base.top;
  const x2 = to.left - base.left - gap;
  const y2 = to.top + to.height / 2 - base.top;
  const mid = (x1 + x2) / 2;
  return `M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`;
}
