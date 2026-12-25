/* p07 影响：大狐狸压在镇子上方，三根线牵住银行/超市/工厂（一个家族决定一个镇）
 * 单笔节奏：① 三栋 → ② 狐狸 → ③ 三根牵引线 */
ENGINE.visual('p07', (P) => {
  const t0 = P.c(0);
  P.title('一个家族决定一个镇');
  P.ground(1400, { at: t0 - 0.10, color: 'soft', height: 34 });

  const TGT = [240, 540, 840];
  const TYPE = ['bank', 'store', 'factory'];
  TGT.forEach((x, i) => {
    P.build(x, 1400, TYPE[i], { w: 244, h: 336, at: t0 - 0.08 + i * 0.62, dur: 0.42, k: 1.7 });
  });

  P.fox(540, 946, 404, { at: t0 + 1.82, rich: true, sp: 0.58 });

  P.line(440, 958, 240, 1086, { color: 'ink', sw: 7, at: t0 + 2.82 });
  P.line(640, 958, 840, 1086, { color: 'ink', sw: 7, at: t0 + 3.12 });
  P.line(540, 952, 540, 1086, { color: 'ink', sw: 7, at: t0 + 3.42 });
});