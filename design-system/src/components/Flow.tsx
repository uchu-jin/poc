import { TurnMark, type Turn } from './State';

export interface FlowStep {
  id: string;
  label: string;
}

interface FlowProps {
  /** 何の流れか。読み上げに使う */
  label: string;
  steps: readonly FlowStep[];
  current: string;
  turn: Turn;
}

/** 状態の移り変わり。通った道は実線、これからの道は破線 */
export function Flow({ label, steps, current, turn }: FlowProps) {
  const at = steps.findIndex((s) => s.id === current);
  return (
    <ol className="br-flow" aria-label={label}>
      {steps.map((step, i) => {
        const place = i < at ? 'past' : i === at ? 'now' : 'ahead';
        return (
          <li key={step.id} data-place={place} aria-current={place === 'now' ? 'step' : undefined}>
            <span className="br-flow-mark">
              {place === 'past' && <TurnMark turn="nobody" />}
              {place === 'now' && <TurnMark turn={turn} />}
            </span>
            <span>{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
