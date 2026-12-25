/* 3 只猫一排：happy / smile / sad */
ENGINE.visual('p00', (P) => {
  const t0 = P.c(0);
  const EXPS = [
    ['happy', '开心'], ['smile', '微笑'], ['sad', '难过'],
  ];
  const XS = [280, 540, 800];

  P.text('开心 · 微笑 · 难过', { x: 540, y: 420, w: 880, align: 'c', size: 76, color: 'ink', weight: 900, at: t0, cps: 999 });

  EXPS.forEach((e, i) => {
    const cx = XS[i];
    const at = t0 + 0.15 + i * 0.40;
    P.cat(cx, 1320, 300, { at, dur: 0.50, apron: false, exp: e[0] });
    P.text(e[1], { x: cx, y: 1352, w: 300, align: 'c', size: 42, color: 'soft', weight: 700, at: at + 0.55, cps: 999 });
  });
});