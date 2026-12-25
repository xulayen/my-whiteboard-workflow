/* p02 转折：两只小猫其乐融融 → 有钱的狐狸家族走进小镇
 * 单笔节奏：① 猫1 → ② 猫2 → ③ 狐狸 → ④ 名牌 */
ENGINE.visual('p02', (P) => {
  const t0 = P.c(0), t1 = P.c(1);
  P.title('直到狐狸家族来了');
  P.ground(1400, { at: t0 + 0.05, color: 'soft', height: 34 });

  P.cat(222, 1400, 320, { at: t0 + 0.05, dur: 0.38, apron: false });
  P.cat(455, 1400, 300, { at: t0 + 0.52, dur: 0.38, apron: false });

  P.fox(800, 1400, 620, { at: t1 + 0.15, rich: true, sp: 0.68 });
  P.tag(540, 330, '很有钱的狐狸家族', { color: 'purple', bg: 'paper', size: 40, at: t1 + 1.90 });
});