/**
 * 画面に出す値と、その確かさ。
 * データでは同じ null でも、人にとっては「まだ」「ない」「分からない」「見せてもらえない」で
 * 次にすることが違う。だから null のまま部品に渡さず、どれなのかを決めてから渡す。
 */
export type Datum<T> =
  | { kind: 'fact'; value: T }
  | { kind: 'draft'; value: T }
  | { kind: 'derived'; value: T; basis: string }
  | { kind: 'unset' }
  | { kind: 'none' }
  | { kind: 'unknown' }
  | { kind: 'withheld' };

export type Absence = 'unset' | 'none' | 'unknown' | 'withheld';

/** 保存済みの記録 */
export const fact = <T>(value: T): Datum<T> => ({ kind: 'fact', value });
/** 入力したが、まだ保存していない */
export const draft = <T>(value: T): Datum<T> => ({ kind: 'draft', value });
/** ほかの値から計算した。basis に「何から出したか」を書く */
export const derived = <T>(value: T, basis: string): Datum<T> => ({
  kind: 'derived',
  value,
  basis,
});

/** null / undefined が来うる値を変換する。ない時の意味は呼ぶ側が必ず選ぶ */
export function fromNullable<T>(value: T | null | undefined, whenAbsent: Absence): Datum<T> {
  return value === null || value === undefined ? { kind: whenAbsent } : fact(value);
}

export const absenceWords: Record<Absence, string> = {
  unset: 'まだ入っていません',
  none: '該当なし',
  unknown: 'いま確認できません',
  withheld: '見る権限がありません',
};
