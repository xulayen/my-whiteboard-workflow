/* p00 钩子：标题点题 + 反常识结论，一页三段，严格跟 cue 走
 * cue0「什么是财阀，我们来一句话讲清楚」→ 点亮题两行 + 银行
 * cue1「在猫咪小镇，原本有几十个老板」→ 亮「几十个老板」+ 超市
 * cue2「后来却只剩下了一个家族」→ 亮「只剩一家」+ 工厂
 * 首帧就有字有店，不做空白起笔 */
ENGINE.visual('p00', (P) => {
  const t0 = P.c(0);
  const t1 = P.c(1);
  const t2 = P.c(2);

  P.ground(1400, { at: t0 - 0.10, color: 'soft', height: 34 });

  P.text('什么是财阀？', { x: 540, y: 284, w: 880, align: 'c', size: 108, color: 'ink', weight: 900, at: t0, cps: 999 });
  P.text('一句话讲清楚', { x: 540, y: 424, w: 880, align: 'c', size: 58, color: 'muted', weight: 700, at: t0 + 0.22, cps: 26 });
  P.line(320, 540, 760, 540, { color: 'muted', sw: 4, at: t0 + 0.50 });

  P.build(235, 1400, 'bank', { w: 252, h: 400, at: t0 - 0.28, dur: 0.58, k: 1.2 });

  P.text('几十个老板', { x: 540, y: 596, w: 880, align: 'c', size: 86, color: 'soft', weight: 800, at: t1, cps: 999 });
  P.build(540, 1400, 'store', { w: 252, h: 400, at: t1 + 0.06, dur: 0.58, k: 1.2 });

  P.text('只剩一家', { x: 540, y: 716, w: 880, align: 'c', size: 148, color: 'red', weight: 900, at: t2, cps: 999 });
  P.build(845, 1400, 'factory', { w: 252, h: 400, at: t2 + 0.06, dur: 0.58, k: 1.2 });
});