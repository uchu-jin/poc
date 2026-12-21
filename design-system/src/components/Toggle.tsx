import { useId } from 'react';

interface ToggleProps {
  label: string;
  on: boolean;
  onChange: (on: boolean) => void;
  /** それぞれの時にどうなるかを書く。「オン／オフ」だけにしない */
  whenOn: string;
  whenOff: string;
}

/** 二択で、切り替えた瞬間に効くもの。保存を待つ二択には Choice を使う */
export function Toggle({ label, on, onChange, whenOn, whenOff }: ToggleProps) {
  const id = useId();
  return (
    <div className="br-toggle">
      <button
        type="button"
        role="switch"
        className="br-toggle-switch"
        aria-checked={on}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-meaning`}
        onClick={() => onChange(!on)}
      />
      <div>
        <div id={`${id}-label`} className="br-toggle-label">
          {label}
        </div>
        <div id={`${id}-meaning`} className="br-hint">
          {on ? whenOn : whenOff}
        </div>
      </div>
    </div>
  );
}
