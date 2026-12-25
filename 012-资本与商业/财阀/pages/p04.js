/* p04 真相：三家招牌各不相同的店，每家店门口站着一只小狐狸（招牌不同，老板相同）
 * 单笔节奏：① 银行+狐 → ② 超市+狐 → ③ 工厂+狐 */
ENGINE.visual('p04', (P) => {
  const t0 = P.c(0);
  P.title('招牌不同，老板相同');
  P.ground(1400, { at: t0 + 0.05, color: 'soft', height: 34 });

  const SHOPS = [
    { x: 230, type: 'bank' },
    { x: 540, type: 'store' },
    { x: 850, type: 'factory' },
  ];
  SHOPS.forEach((s, i) => {
    const at = t0 - 0.15 + i * 0.80;
    P.build(s.x, 1062, s.type, { w: 244, h: 302, at: at, dur: 0.42, k: 1.6 });
    P.fox(s.x, 1400, 258, { at: at + 0.46, rich: false, sp: 0.80 });
  });
});