/* 口播脚本 —— 什么是财阀（竖屏 1080×1920）
 * 依据 012-资本与商业/什么是财阀.md（2026-12-25 更新版 321 字），文案逐句照搬原文。
 * 抖音留存改造（针对上一支 2s 跳出 50% / 5s 完播 17.6% 的复盘）：
 *   1) p00 首帧就有完整视觉主体（大字瞬间到位 + 店铺快速成形），不做空白起笔
 *   2) 不设「什么是财阀？」点题页，「财阀」一词留到结尾定义才亮出
 *   3) 第一句就是反常识短句（几十个老板 → 只剩一家）
 *   4) 结尾给可复述结论
 */
(function (root) {
  const META = {
    style: 'warm-story',
    portrait: true,
    title: '几十个老板，最后只剩一家',
    name: '财阀',
    gap: 0.16,
    voice: true,
    look: {
      palette: {
        ink: '#3A2E28', soft: '#6B5A4E', muted: '#A08E7E', faint: '#D8CBB8',
        red: '#CC4B2F', orange: '#E8892B', green: '#5E9455',
        blue: '#2F6E72', purple: '#9A5B72', yellow: '#F0B429',
        redF: '#F6D2C4', orangeF: '#FAE0BE', greenF: '#D8E8CE',
        blueF: '#CFE2DF', purpleF: '#EED6DC', yellowF: '#FCEFC0',
        paper: '#FBF4E8',
      },
    },
    extras: [
      'engine/lib/warm.js', 'engine/lib/gauges.js', 'engine/lib/notes.js',
      'engine/lib/switches.js', 'engine/lib/debris.js', 'engine/lib/tower.js',
      'engine/lib/receipt.js', 'engine/lib/cells.js',
      './cat.js', './scene.js', './props.js',
    ],
  };
  const PAGES = [
    { id: 'p00', section: '钩子', title: '什么是财阀', after: 0.02, cues: [
      { t: '什么是财阀，我们来一句话讲清楚。', hold: 0.15 },
      { t: '在猫咪小镇，原本有几十个老板，', hold: 0.15 },
      { t: '后来却只剩下了一个家族。', hold: 0.30 },
    ] },

    { id: 'p01', section: '铺陈', title: '各有各的生意', after: -0.20, cues: [
      { t: '这里有的小猫开银行，有的小猫开超市，还有的小猫开面包厂、猫砂厂和猫条厂。', hold: 0.05 },
    ] },

    { id: 'p02', section: '转折', title: '直到狐狸家族来了', after: -0.05, cues: [
      { t: '大家各做各的生意，生活其乐融融。', hold: 0.15 },
      { t: '直到有一天，一个非常有钱的狐狸家族来到了小镇。', hold: 0.20 },
    ] },

    { id: 'p03', section: '收购', title: '一家一家买下来', after: 0.02, cues: [
      { t: '它们买下了银行，又陆续买下了超市、公交公司和各家工厂。', hold: 0.15 },
    ] },

    { id: 'p04', section: '真相', title: '招牌不同，老板相同', after: 0.02, cues: [
      { t: '渐渐地，小镇上的店铺虽然挂着不同的招牌，背后的老板却都是狐狸家族。', hold: 0.12 },
    ] },

    { id: 'p05', section: '涨价', title: '它一涨价你就多花钱', after: 0.02, cues: [
      { t: '如果狐狸家族提高商品价格，小猫们就要多花钱。', hold: 0.18 },
    ] },

    { id: 'p06', section: '关厂', title: '它一关厂你就没工作', after: 0.02, cues: [
      { t: '如果狐狸家族关闭几家工厂，许多小猫就会失去工作。', hold: 0.18 },
    ] },

    { id: 'p07', section: '影响', title: '一个家族决定一个镇', after: 0.02, cues: [
      { t: '就这样，一个家族的决定，便能影响整个小镇的经济和生活。', hold: 0.20 },
    ] },

    { id: 'p08', section: '定义', title: '这就叫财阀', tail: 0.7, cues: [
      { t: '这种拥有大量财富、控制多个行业，并具有巨大经济影响力的家族企业集团，', hold: 0.06 },
      { t: '就叫作财阀。', hold: 0.7 },
    ] },
  ];
  root.SCRIPT = { META, PAGES };
})(typeof window !== 'undefined' ? window : globalThis);
