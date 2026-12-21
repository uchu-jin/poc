// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  Action,
  Choice,
  Collection,
  Field,
  Fields,
  Hero,
  Relation,
  SiteHeader,
  TextField,
  Works,
  derived,
  fromNullable,
  type ChoiceOption,
  type Load,
} from '../src';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root;
let host: HTMLDivElement;

beforeEach(() => {
  // jsdom は showModal を持たないため、開閉だけを代わりに行う
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const render = (ui: ReactNode) => act(() => root.render(ui));
const buttons = (text: string) =>
  [...host.querySelectorAll('button')].filter((b) => b.textContent === text);
const click = (el: Element | undefined) =>
  act(async () => {
    (el as HTMLElement).click();
  });

describe('Field', () => {
  it('同じ null でも、意味ごとに違う言葉を出す', () => {
    const words = (['unset', 'none', 'unknown', 'withheld'] as const).map((kind) => {
      render(
        <Fields>
          <Field label="返す日" datum={fromNullable<string>(null, kind)} />
        </Fields>,
      );
      return host.querySelector('dd')?.textContent;
    });
    expect(new Set(words).size).toBe(4);
  });

  it('0 と空文字は「ない」にしない', () => {
    expect(fromNullable(0, 'unset')).toEqual({ kind: 'fact', value: 0 });
    expect(fromNullable('', 'unset')).toEqual({ kind: 'fact', value: '' });
  });

  it('導き出した値は、押すと根拠が開く', async () => {
    render(
      <Fields>
        <Field label="残り" datum={derived('あと3日', '返す日から今日を引いた日数')} />
      </Fields>,
    );
    const basis = host.querySelector<HTMLElement>('.br-value-basis');
    expect(basis?.hidden).toBe(true);
    await click(buttons('あと3日')[0]);
    expect(basis?.hidden).toBe(false);
  });
});

describe('Action', () => {
  it('元に戻せる操作は、すぐ実行する', async () => {
    const onAct = vi.fn();
    render(<Action onAct={onAct}>返却する</Action>);
    await click(buttons('返却する')[0]);
    expect(onAct).toHaveBeenCalledOnce();
  });

  it('元に戻せない操作は、失うものを見せて確かめてから実行する', async () => {
    const onAct = vi.fn();
    render(
      <Action effect="irreversible" consequence="記録12件が消えます。" onAct={onAct}>
        削除する
      </Action>,
    );
    const dialog = host.querySelector('dialog');
    await click(buttons('削除する')[0]);
    expect(dialog?.open).toBe(true);
    expect(dialog?.textContent).toContain('記録12件が消えます。');
    expect(onAct).not.toHaveBeenCalled();

    await click(buttons('やめておく')[0]);
    expect(dialog?.open).toBe(false);
    expect(onAct).not.toHaveBeenCalled();

    await click(buttons('削除する')[0]);
    await click(buttons('削除する')[1]);
    expect(onAct).toHaveBeenCalledOnce();
    expect(dialog?.open).toBe(false);
  });

  it('押せない時は実行せず、理由を結びつける', async () => {
    const onAct = vi.fn();
    render(
      <Action blockedBy="ほかの人が借りています" onAct={onAct}>
        借りる
      </Action>,
    );
    const button = buttons('借りる')[0]!;
    await click(button);
    expect(onAct).not.toHaveBeenCalled();
    const why = document.getElementById(button.getAttribute('aria-describedby')!);
    expect(why?.textContent).toBe('ほかの人が借りています');
  });

  it('実行中に続けて押しても1回しか実行しない', async () => {
    let finish = () => {};
    const onAct = vi.fn(() => new Promise<void>((done) => (finish = done)));
    render(<Action onAct={onAct}>保存する</Action>);
    await click(buttons('保存する')[0]);
    await click(buttons('保存する')[0]);
    expect(onAct).toHaveBeenCalledOnce();
    await act(async () => finish());
    await click(buttons('保存する')[0]);
    expect(onAct).toHaveBeenCalledTimes(2);
  });
});

describe('Choice', () => {
  const options = (n: number): ChoiceOption[] =>
    Array.from({ length: n }, (_, i) => ({ value: `${i}`, label: `候補${i}` }));

  it.each([
    [6, 'input[type=radio]'],
    [7, 'select'],
  ])('1つ選ぶ・候補%i個なら %s', (n, selector) => {
    render(
      <Choice label="部署" pick="one" options={options(n)} value={null} onChange={() => {}} />,
    );
    expect(host.querySelector(selector)).not.toBeNull();
  });

  it('いくつでも選べるならチェックになり、押すたびに足し引きする', async () => {
    const onChange = vi.fn();
    render(
      <Choice label="付属品" pick="many" options={options(7)} value={['1']} onChange={onChange} />,
    );
    const boxes = host.querySelectorAll('input[type=checkbox]');
    expect(boxes).toHaveLength(7);
    await click(boxes[2]);
    expect(onChange).toHaveBeenLastCalledWith(['1', '2']);
    await click(boxes[1]);
    expect(onChange).toHaveBeenLastCalledWith([]);
  });
});

describe('Collection', () => {
  const show = (load: Load<string>, clearFilter?: () => void) =>
    render(
      <Collection
        noun="貸し出し"
        load={load}
        getKey={(s) => s}
        renderItem={(s) => s}
        clearFilter={clearFilter}
      />,
    );

  it('まだない・条件に合わない・読めていない を言い分ける', () => {
    show({ status: 'ready', items: [] });
    expect(host.textContent).toContain('貸し出しはまだありません');
    show({ status: 'ready', items: [] }, () => {});
    expect(host.textContent).toContain('条件に合う貸し出しはありません');
    show({ status: 'failed', retry: () => {} });
    expect(host.textContent).toContain('記録が消えたわけではありません');
  });
});

describe('Relation', () => {
  it('はじめは一部だけ見せ、残りの数を伝える', async () => {
    const items = ['葵', '陸', '凛', '湊', '紬'].map((name) => ({ id: name, name }));
    render(<Relation label="借りた人" holds="many" items={items} whenEmpty="いません" />);
    expect(host.querySelectorAll('li')).toHaveLength(3);
    await click(buttons('ほか2件を見る')[0]);
    expect(host.querySelectorAll('li')).toHaveLength(5);
  });
});

describe('TextField', () => {
  it('保存済みの値と違う間だけ「未保存」を示す', () => {
    const show = (value: string) =>
      render(<TextField label="目的" value={value} saved="棚の修理" onChange={() => {}} />);
    show('棚の修理');
    expect(host.textContent).not.toContain('未保存');
    show('ドアの修理');
    expect(host.textContent).toContain('未保存');
  });
});

describe('ページの部品', () => {
  it('ロゴを出しても、名前を読み上げられる', () => {
    render(
      <Hero name="sorano design" logo={<img src="logo.svg" alt="" />}>
        説明
      </Hero>,
    );
    expect(host.querySelector('h1')?.textContent).toBe('sorano design');
  });

  it('メニューは開閉を伝え、いまいるページを示す', async () => {
    render(
      <SiteHeader
        name="sorano design"
        pages={[
          { label: 'About', href: '/about/' },
          { label: 'Logo', href: '/logo/', current: true },
        ]}
      />,
    );
    const menu = host.querySelector('button')!;
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    await click(menu);
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    expect(host.querySelector('[aria-current="page"]')?.textContent).toBe('Logo');
  });

  it('実績の名前は、重ねなくても文字で出ている', () => {
    render(<Works items={[{ id: '1', name: '惑星のロゴ', href: '#', image: 'a.svg' }]} />);
    expect(host.querySelector('.br-work-name')?.textContent).toBe('惑星のロゴ');
  });
});
