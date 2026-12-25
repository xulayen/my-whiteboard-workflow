/* 3 只猫一排：worry / angry / surprised */
ENGINE.visual('p01', (P) => {
  const t0 = P.c(0);
  const EXPS = [
    ['worry', '发愁'], ['angry', '生气'], ['surprised', '惊讶'],
  ];
  const XS = [280, 540, 800];

  P.text('发愁 · 生气 · 惊讶', { x: 540, y: 420, w: 880, align: 'c', size: 76, color: 'ink', weight: 900, at: t0, cps: 999 });

  EXPS.forEach((e, i) => {
    const cx = XS[i];
    const at = t0 + 0.15 + i * 0.40;
    P.cat(cx, 1320, 300, { at, dur: 0.50, apron: false, exp: e[0] });
    P.text(e[1], { x: cx, y: 1352, w: 300, align: 'c', size: 42, color: 'soft', weight: 700, at: at + 0.55, cps: 999 });
  });
});