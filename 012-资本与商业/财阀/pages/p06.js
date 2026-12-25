/* p06 关厂：大工厂挂红叉封条 +「停工」，两只小猫在工厂旁
 * 单笔节奏：① 工厂 → ② 封条 → ③ 停工 → ④⑤ 两只猫 */
ENGINE.visual('p06', (P) => {
  const t0 = P.c(0);
  P.title('它一关厂你就没工作');
  P.ground(1400, { at: t0 - 0.10, color: 'soft', height: 34 });

  P.build(700, 1180, 'factory', { w: 460, h: 420, at: t0 - 0.18, dur: 0.55, k: 1.5, label: '工厂' });

  P.line(602, 930, 798, 1092, { color: 'red', sw: 14, at: t0 + 1.24, dur: 0.16 });
  P.line(798, 930, 602, 1092, { color: 'red', sw: 14, at: t0 + 1.48, dur: 0.16 });

  P.text('停工', { x: 700, y: 580, w: 300, align: 'c', size: 80, color: 'red', weight: 800, at: t0 + 1.76, cps: 12 });

  P.cat(180, 1400, 300, { at: t0 + 2.16, dur: 0.36, apron: false });
  P.cat(342, 1400, 272, { at: t0 + 2.56, dur: 0.36, apron: false });
});