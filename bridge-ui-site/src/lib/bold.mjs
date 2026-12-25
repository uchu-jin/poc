// 「**」で挟んだ所を、必ず太字にする。
// Markdown の決まりでは、**「あ」**と のように、カギカッコや句点の隣で閉じて文字が続くと太字にならない。
// さらに **「あ」**と**「い」** だと、間の「と」が太字になる。段落の文字を「**」付きに戻し、前から2つずつ組にし直す。
const PAIR = /\*\*(?=\S)([^*]*[^*\s])\*\*/g;
const isPlainStrong = (node) => node.type === 'strong' && node.children.every((child) => child.type === 'text');

export const bold = {
  name: 'bold-next-to-brackets',
  paragraph(node, ctx) {
    const children = [...node.children];
    // 「**」がそのまま残っている段落だけを直す。リンクなどが混ざる段落は触らない
    if (!children.some((child) => child.type === 'text' && child.value.includes('**'))) return;
    if (!children.every((child) => child.type === 'text' || isPlainStrong(child))) return;

    const text = children
      .map((child) => (child.type === 'text' ? child.value : `**${child.children.map((c) => c.value).join('')}**`))
      .join('');
    const next = [];
    let at = 0;
    for (const m of text.matchAll(PAIR)) {
      if (m.index > at) next.push({ type: 'text', value: text.slice(at, m.index) });
      next.push({ type: 'strong', children: [{ type: 'text', value: m[1] }] });
      at = m.index + m[0].length;
    }
    if (at === 0) return;
    if (at < text.length) next.push({ type: 'text', value: text.slice(at) });
    ctx.replaceNode(node, { type: 'paragraph', children: next });
  },
};
