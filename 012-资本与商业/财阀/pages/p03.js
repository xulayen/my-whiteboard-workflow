/* p03 收购：左边狐狸，右边四行收购清单逐个盖章（银行 / 超市 / 公交 / 工厂，按原文顺序）
 * 单笔节奏：每行 框 → 图标 → 名称 → 章，四行错开 1.05s */
ENGINE.visual('p03', (P) => {
  const t0 = P.c(0);
  P.title('一家一家买下来');
  P.fox(224, 1400, 470, { at: t0 - 0.30, rich: true, sp: 0.55 });

  const ROWS = [
    { name: '银行', icon: 'stack', color: 'green' },
    { name: '超市', icon: 'box3d', color: 'orange' },
    { name: '公交', icon: 'wheel', color: 'blue' },
    { name: '工厂', icon: 'gear', color: 'purple' },
  ];
  const TOP = 420, H = 160, STEP = 186;
  ROWS.forEach((r, i) => {
    const y = TOP + i * STEP;
    const at = t0 - 0.10 + i * 1.05;
    P.box(392, y, 566, H, { r: 18, color: r.color, at: at, dur: 0.30 });
    P.icon(r.icon, 470, y + 80, 100, { at: at + 0.24, color: r.color });
    P.text(r.name, { x: 618, y: y + 44, w: 180, align: 'l', size: 50, color: 'ink', weight: 700, at: at + 0.32, cps: 12 });
    P.seal(856, y + 80, '已买下', { w: 190, h: 86, size: 38, at: at + 0.46 });
  });
});