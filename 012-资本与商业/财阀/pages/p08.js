/* p08 定义：大字「财阀」压场 + 三枚关键词 + 可复述结论
 * 单笔节奏：① 框 → ② 财阀 → ③④⑤ 三枚 tag → ⑥ 结论句 */
ENGINE.visual('p08', (P) => {
  const t0 = P.c(0), t1 = P.c(1);
  P.title('这就叫财阀');

  P.box(180, 480, 720, 264, { r: 26, color: 'purple', sw: 8, at: t0 - 0.12, dur: 0.32 });
  P.text('财 阀', { x: 540, y: 486, w: 680, align: 'c', size: 186, color: 'purple', weight: 900, at: t0 + 0.42, cps: 5 });

  P.tag(276, 862, '大量财富', { color: 'yellow', bg: 'yellowF', size: 46, at: t0 + 1.42 });
  P.tag(540, 862, '控制多行业', { color: 'green', bg: 'greenF', size: 46, at: t0 + 1.86 });
  P.tag(804, 862, '影响全局', { color: 'red', bg: 'redF', size: 46, at: t0 + 2.30 });

  P.text('一个家族，决定一个镇', { x: 540, y: 1050, w: 860, align: 'c', size: 88, color: 'ink', weight: 800, at: t1 + 0.15, cps: 12 });
});