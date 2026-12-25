/* p01 铺陈：三家店各站一只猫老板，节奏跟着旁白念到哪家出哪家（银行 → 超市 → 面包厂）
 * 单笔节奏：① 银行+猫 → ② 超市+猫 → ③ 面包厂+猫；讲完立刻切页（after 负值） */
ENGINE.visual('p01', (P) => {
  const t0 = P.c(0);
  P.title('各有各的生意');
  P.ground(1400, { at: t0 - 0.10, color: 'soft', height: 34 });

  P.build(230, 1170, 'bank', { w: 240, h: 360, at: t0 - 0.15, dur: 0.40, k: 1.8 });
  P.cat(230, 1400, 300, { at: t0 + 0.32, dur: 0.30, apron: false });

  P.build(540, 1170, 'store', { w: 240, h: 360, at: t0 + 1.55, dur: 0.40, k: 1.8 });
  P.cat(540, 1400, 300, { at: t0 + 2.02, dur: 0.30, apron: false });

  P.build(850, 1170, 'factory', { w: 240, h: 360, at: t0 + 3.20, dur: 0.40, k: 1.8 });
  P.cat(850, 1400, 300, { at: t0 + 3.68, dur: 0.30, apron: false });
});