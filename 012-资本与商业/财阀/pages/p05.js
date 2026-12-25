/* p05 涨价：原价 3 元被红线划掉，下面跳出 5 元，配红色上涨箭头
 * 单笔节奏：① 价签框 → ② 3元 → ③ 划掉 → ④ 5元 → ⑤ 箭头/涨价 → ⑥ 猫 → ⑦ 标签 */
ENGINE.visual('p05', (P) => {
  const t0 = P.c(0);
  P.title('它一涨价你就多花钱');
  P.ground(1400, { at: t0 + 0.05, color: 'soft', height: 34 });

  P.box(150, 606, 380, 286, { r: 16, color: 'ink', at: t0 - 0.12, dur: 0.28 });
  P.text('面包 3 元', { x: 340, y: 646, w: 330, align: 'c', size: 54, color: 'soft', weight: 700, at: t0 + 0.40, cps: 14 });
  P.line(196, 712, 484, 686, { color: 'red', sw: 7, at: t0 + 1.30, dur: 0.14 });
  P.text('面包 5 元', { x: 340, y: 772, w: 330, align: 'c', size: 62, color: 'red', weight: 800, at: t0 + 1.52, cps: 999 });

  P.arrow(340, 588, 340, 452, { color: 'red', sw: 9, at: t0 + 1.78 });
  P.text('涨价', { x: 340, y: 356, w: 240, align: 'c', size: 74, color: 'red', weight: 800, at: t0 + 1.92, cps: 12 });

  P.cat(800, 1400, 400, { at: t0 + 0.55, dur: 0.45, apron: false });
  P.tag(790, 786, '钱不够用了', { color: 'red', bg: 'redF', size: 40, at: t0 + 2.75 });
});