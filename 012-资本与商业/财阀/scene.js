/* 项目级具现场景：火锅店门面、银行门面、小人、圆桌、椅子、台历、钞票、破蛋壳。
 * P.shop(cx, baseY, w, o{label})        火锅店（红招牌匾 + 遮阳篷 + 房体 + 玻璃门 + 两扇窗）
 * P.bank(cx, baseY, w, o{label})        银行（三角楣 + 檐板 + 实心墙 + 四柱 + 门楣招牌 + 双开玻璃门 + 台阶）
 * P.folk(cx, by, size, o{color})        完整小人（头 + 头发 + 脸 + 衣身 + 袖子 + 手 + 腿 + 鞋）
 * P.table(cx, cy, w, o)                 圆桌（厚台面 + 中心柱 + 圆底座）
 * P.chair(cx, cy, w, o)                 椅子（坐面 + 靠背 + 四条腿）
 * P.dateCard(cx, cy, w, label, o)       台历卡（红头 + 两个环 + 日期字）
 * P.cashBrick(cx, cy, w, o{label})      三叠钞票
 * P.eggShell(cx, cy, w, h, o)           开口向上的破蛋壳（下凸弧 + 壳壁厚度 + 不等高锯齿）
 */
(function () {
  const B = PV.Builder.prototype;

  B.shop = function (cx, baseY, w = 560, o = {}) {
    const at = o.at ?? 0, dur = o.dur ?? 0.6;
    const h = w * 0.56;
    const top = baseY - h;
    // 房体
    this.box(cx - w / 2, top, w, h, { r: 12, fill: 'orangeF', color: 'orange', sw: 5, at, dur });
    // 招牌牌匾
    this.box(cx - w * 0.44, top - w * 0.245, w * 0.88, w * 0.175, { r: 10, fill: 'red', color: 'ink', sw: 4, at: at + 0.25, dur: 0.3 });
    this.text(o.label || '老猫火锅', { x: cx, y: top - w * 0.212, w: w * 0.84, align: 'c', size: w * 0.118, color: 'paper', weight: 700, at: at + 0.5, cps: 8 });
    // 遮阳篷（锯齿边 + 底线）
    this.linearPath(
      Array.from({ length: 9 }, (_, i) => [cx - w * 0.55 + i * (w * 1.10 / 8), i % 2 ? top - 8 : top + w * 0.055]),
      { color: 'red', sw: 8, at: at + 0.6, dur: 0.4 }
    );
    this.line(cx - w * 0.55, top + w * 0.055, cx + w * 0.55, top + w * 0.055, { color: 'red', sw: 6, at: at + 0.85, dur: 0.2 });
    // 玻璃门（双开 + 把手）
    this.rect(cx - w * 0.17, baseY - h * 0.62, w * 0.34, h * 0.62, { fill: 'paper', color: 'ink', sw: 5, at: at + 0.95, dur: 0.3 });
    this.line(cx, baseY - h * 0.62, cx, baseY, { color: 'ink', sw: 4, at: at + 1.1, dur: 0.15 });
    this.circle(cx - w * 0.035, baseY - h * 0.30, 13, { fill: 'ink', at: at + 1.2, dur: 0.12 });
    this.circle(cx + w * 0.035, baseY - h * 0.30, 13, { fill: 'ink', at: at + 1.24, dur: 0.12 });
    // 两扇窗
    [cx - w * 0.37, cx + w * 0.37].forEach((wx, i) => {
      this.rect(wx - w * 0.115, baseY - h * 0.56, w * 0.23, h * 0.32, { fill: 'blueF', color: 'ink', sw: 4, at: at + 1.05 + i * 0.15, dur: 0.25 });
      this.line(wx, baseY - h * 0.56, wx, baseY - h * 0.24, { color: 'ink', sw: 3, at: at + 1.25 + i * 0.15, dur: 0.15 });
      this.line(wx - w * 0.115, baseY - h * 0.40, wx + w * 0.115, baseY - h * 0.40, { color: 'ink', sw: 3, at: at + 1.3 + i * 0.15, dur: 0.15 });
    });
  };

  B.bank = function (cx, baseY, w = 560, o = {}) {
    const at = o.at ?? 0, dur = o.dur ?? 0.6;
    const h = w * 0.48;
    const top = baseY - h;
    // 台阶
    this.line(cx - w * 0.64, baseY - 34, cx + w * 0.64, baseY - 34, { color: 'soft', sw: 5, at, dur: 0.2 });
    this.line(cx - w * 0.58, baseY - 10, cx + w * 0.58, baseY - 10, { color: 'soft', sw: 5, at: at + 0.1, dur: 0.2 });
    // 三角楣
    this.polygon([[cx - w * 0.56, top], [cx, top - w * 0.24], [cx + w * 0.56, top]], { fill: 'blueF', color: 'blue', sw: 5, at: at + 0.15, dur: 0.4 });
    // 檐板
    this.rect(cx - w * 0.58, top, w * 1.16, 30, { fill: 'paper', color: 'blue', sw: 4, at: at + 0.45, dur: 0.25 });
    // 实心墙体
    this.rect(cx - w * 0.50, top + 30, w * 1.0, h - 30, { fill: 'blueF', color: 'soft', sw: 3, at: at + 0.5, dur: 0.3 });
    // 四根柱
    [-0.44, -0.17, 0.17, 0.44].forEach((k, i) => {
      this.rect(cx + w * k - 17, top + 30, 34, h - 30, { fill: 'paper', color: 'blue', sw: 4, at: at + 0.6 + i * 0.1, dur: 0.22 });
    });
    // 门楣招牌
    this.box(cx - w * 0.21, top + w * 0.10, w * 0.42, w * 0.13, { r: 8, fill: 'blue', color: 'ink', sw: 3.5, at: at + 1.0, dur: 0.25 });
    this.text(o.label || '银行', { x: cx, y: top + w * 0.115, w: w * 0.40, align: 'c', size: w * 0.098, color: 'paper', weight: 700, at: at + 1.1, cps: 8 });
    // 双开玻璃门
    this.rect(cx - w * 0.16, top + w * 0.26, w * 0.32, h - w * 0.26, { fill: 'blueF', color: 'ink', sw: 4, at: at + 1.2, dur: 0.25 });
    this.line(cx, top + w * 0.26, cx, baseY - 34, { color: 'ink', sw: 3.5, at: at + 1.35, dur: 0.15 });
    this.circle(cx - w * 0.035, top + (h - w * 0.26) * 0.55, 12, { fill: 'ink', at: at + 1.45, dur: 0.12 });
    this.circle(cx + w * 0.035, top + (h - w * 0.26) * 0.55, 12, { fill: 'ink', at: at + 1.48, dur: 0.12 });
    // 两侧柜台窗（让墙面看着是营业厅）
    [-0.305, 0.305].forEach((k, i) => {
      this.rect(cx + w * k - w * 0.075, top + w * 0.28, w * 0.15, w * 0.14,
        { fill: 'blueF', color: 'blue', sw: 4, at: at + 1.5 + i * 0.1, dur: 0.22 });
    });
  };

  B.folk = function (cx, by, size = 220, o = {}) {
    const at = o.at ?? 0, dur = o.dur ?? 0.45, c = o.color || 'purple';
    const h = size, headD = h * 0.32, r = headD / 2;
    const hy = by - h * 0.80;          // 头心
    const shoulder = by - h * 0.60, hip = by - h * 0.26;
    // 腿
    this.line(cx - h * 0.10, hip, cx - h * 0.11, by - h * 0.07, { color: 'ink', sw: h * 0.055, at, dur: dur * 0.6 });
    this.line(cx + h * 0.10, hip, cx + h * 0.11, by - h * 0.07, { color: 'ink', sw: h * 0.055, at: at + 0.05, dur: dur * 0.6 });
    // 鞋
    this.ellipse(cx - h * 0.12, by - h * 0.035, h * 0.17, h * 0.07, { fill: 'ink', color: 'ink', sw: 2, at: at + 0.15, dur: 0.15 });
    this.ellipse(cx + h * 0.12, by - h * 0.035, h * 0.17, h * 0.07, { fill: 'ink', color: 'ink', sw: 2, at: at + 0.18, dur: 0.15 });
    // 身体（上窄下宽的衣身）
    this.path(
      `M${cx - h * 0.145} ${shoulder} L${cx + h * 0.145} ${shoulder} L${cx + h * 0.20} ${hip} L${cx - h * 0.20} ${hip} Z`,
      { fill: c + 'F', color: c, sw: 4.5, at: at + 0.1, dur }
    );
    // 衣领
    this.line(cx - h * 0.06, shoulder, cx, shoulder + h * 0.055, { color: c, sw: 3, at: at + 0.3, dur: 0.15 });
    this.line(cx + h * 0.06, shoulder, cx, shoulder + h * 0.055, { color: c, sw: 3, at: at + 0.33, dur: 0.15 });
    // 袖子 + 手
    this.line(cx - h * 0.145, shoulder + h * 0.02, cx - h * 0.225, hip + h * 0.01, { color: c, sw: h * 0.055, at: at + 0.28, dur: 0.25 });
    this.line(cx + h * 0.145, shoulder + h * 0.02, cx + h * 0.225, hip + h * 0.01, { color: c, sw: h * 0.055, at: at + 0.33, dur: 0.25 });
    this.circle(cx - h * 0.232, hip + h * 0.03, h * 0.075, { fill: 'paper', color: c, sw: 3, at: at + 0.45, dur: 0.15 });
    this.circle(cx + h * 0.232, hip + h * 0.03, h * 0.075, { fill: 'paper', color: c, sw: 3, at: at + 0.48, dur: 0.15 });
    // 头
    this.circle(cx, hy, headD, { fill: 'paper', color: c, sw: 4.5, at: at + 0.2, dur: dur * 0.8 });
    // 头发（顶部一撮）
    this.path(`M${cx - r * 0.95} ${hy - r * 0.36} Q${cx} ${hy - r * 1.35} ${cx + r * 0.95} ${hy - r * 0.36}`,
      { color: 'ink', sw: 5.5, at: at + 0.4, dur: 0.2 });
    // 眼睛 + 嘴
    this.circle(cx - r * 0.34, hy + r * 0.02, r * 0.19, { fill: 'ink', at: at + 0.45, dur: 0.12 });
    this.circle(cx + r * 0.34, hy + r * 0.02, r * 0.19, { fill: 'ink', at: at + 0.48, dur: 0.12 });
    this.curve([[cx - r * 0.30, hy + r * 0.46], [cx, hy + r * 0.60], [cx + r * 0.30, hy + r * 0.46]],
      { color: 'ink', sw: 2.8, at: at + 0.5, dur: 0.18 });
  };

  B.table = function (cx, cy, w = 300, o = {}) {
    const at = o.at ?? 0, dur = o.dur ?? 0.35;
    // 台面（双层表现厚度）
    this.ellipse(cx, cy + w * 0.055, w, w * 0.26, { fill: 'paper', color: 'ink', sw: 5, at, dur });
    this.ellipse(cx, cy, w, w * 0.24, { fill: 'orangeF', color: 'orange', sw: 4, at: at + 0.15, dur: 0.25 });
    // 中心柱 + 底座
    this.rect(cx - w * 0.045, cy + w * 0.10, w * 0.09, w * 0.42, { fill: 'soft', color: 'ink', sw: 3, at: at + 0.35, dur: 0.2 });
    this.ellipse(cx, cy + w * 0.55, w * 0.52, w * 0.14, { fill: 'paper', color: 'ink', sw: 4, at: at + 0.5, dur: 0.2 });
  };

  B.chair = function (cx, cy, w = 160, o = {}) {
    const at = o.at ?? 0;
    const sh = w * 0.14;               // 坐面厚
    const footY = cy + w * 0.60;       // 四腿踩同一条地面线
    const backTop = cy - w * 0.56;     // 靠背顶
    // 后腿＝靠背立柱：一条线从靠背顶贯到地面
    [-0.33, 0.33].forEach((k, i) => {
      this.line(cx + w * k, backTop, cx + w * k, footY, { color: 'ink', sw: 7, at: at + i * 0.03, dur: 0.13 });
    });
    // 靠背板
    this.box(cx - w * 0.36, backTop, w * 0.72, w * 0.14, { r: 6, fill: 'orangeF', color: 'ink', sw: 5, at: at + 0.07, dur: 0.12 });
    // 靠背下横档（填住靠背与坐面之间的空档）
    this.line(cx - w * 0.34, backTop + w * 0.30, cx + w * 0.34, backTop + w * 0.30, { color: 'ink', sw: 4, at: at + 0.16, dur: 0.1 });
    // 坐面
    this.box(cx - w * 0.46, cy, w * 0.92, sh, { r: 7, fill: 'orangeF', color: 'ink', sw: 5, at: at + 0.22, dur: 0.13 });
    // 前腿
    [-0.28, 0.28].forEach((k, i) => {
      this.line(cx + w * k, cy + sh, cx + w * k, footY, { color: 'ink', sw: 6, at: at + 0.33 + i * 0.04, dur: 0.1 });
    });
    // 脚垫
    [-0.28, 0.28].forEach((k, i) => {
      this.line(cx + w * k - w * 0.07, footY, cx + w * k + w * 0.07, footY, { color: 'ink', sw: 5, at: at + 0.42 + i * 0.03, dur: 0.08 });
    });
  };

  B.dateCard = function (cx, cy, w = 300, label = '一个月后', o = {}) {
    const at = o.at ?? 0, dur = o.dur ?? 0.5;
    const h = w * 0.92;
    this.box(cx - w / 2, cy - h / 2, w, h, { r: 16, fill: 'paper', color: 'ink', sw: 5, at, dur });
    this.box(cx - w / 2, cy - h / 2, w, h * 0.28, { r: 16, fill: 'red', color: 'red', sw: 3, at: at + 0.2, dur: 0.25 });
    [cx - w * 0.26, cx + w * 0.26].forEach((rx, i) => {
      this.circle(rx, cy - h / 2 + h * 0.06, 24, { fill: 'paper', color: 'ink', sw: 4, at: at + 0.35 + i * 0.1, dur: 0.15 });
    });
    this.text(label, { x: cx, y: cy + h * 0.02, w: w * 0.88, align: 'c', size: w * 0.19, color: 'ink', weight: 700, at: at + 0.5, cps: 6 });
    this.line(cx - w * 0.36, cy + h * 0.30, cx + w * 0.36, cy + h * 0.30, { color: 'faint', sw: 3, at: at + 0.8, dur: 0.2 });
  };

  B.cashBrick = function (cx, cy, w = 400, o = {}) {
    const at = o.at ?? 0, dur = o.dur ?? 0.35;
    const h = w * 0.30;
    [0, 1, 2].forEach((i) => {
      const wk = w - i * 22;
      const oy = cy - i * h * 0.66;
      this.box(cx - wk / 2, oy - h / 2, wk, h, { r: 6, fill: o.fill || 'greenF', color: o.color || 'green', sw: 4.5, at: at + i * 0.16, dur });
      // 一沓钞票的层线
      [0.30, 0.62].forEach((k, j) => {
        this.line(cx - wk * 0.42, oy - h / 2 + h * k, cx + wk * 0.42, oy - h / 2 + h * k,
          { color: o.color || 'green', sw: 2.6, at: at + 0.22 + i * 0.16 + j * 0.05, dur: 0.1 });
      });
      // 扎钞条（纸带）
      this.rect(cx - wk * 0.075, oy - h / 2 - 4, wk * 0.15, h + 8, { fill: 'yellowF', color: 'orange', sw: 3, at: at + 0.26 + i * 0.16, dur: 0.14 });
    });
    if (o.label) this.text(o.label, { x: cx, y: cy - h * 1.32 - h * 0.30, w: w * 0.9, align: 'c', color: o.color || 'green', weight: 700, size: w * 0.12, at: at + 0.6, cps: 6 });
  };

  B.eggShell = function (cx, cy, w = 520, h = 380, o = {}) {
    const at = o.at ?? 0, dur = o.dur ?? 0.7;
    // 破口就是壳的上边界：锯齿起伏直接构成壳口，而不是"碗口"上再插几根尖
    const hs = [0.10, 0.02, 0.24, 0.06, 0.34, 0.05, 0.26, 0.03, 0.12];
    const n = hs.length;
    const zx = hs.map((v, i) => [cx - w / 2 + i * (w / (n - 1)) + (i % 2 ? 6 : -6), cy - h * v]);
    const th = h * 0.055;
    const zig = (dy) => zx.map(p => `${p[0]} ${p[1] + dy}`).join(' L');
    const outer = `M${zig(0)} Q${cx + w * 0.44} ${cy + h * 1.02} ${cx} ${cy + h * 1.04} Q${cx - w * 0.44} ${cy + h * 1.02} ${zx[0][0]} ${zx[0][1]} Z`;
    const inner = `M${zig(th)} Q${cx + w * 0.40} ${cy + h * 0.93} ${cx} ${cy + h * 0.94} Q${cx - w * 0.40} ${cy + h * 0.93} ${zx[0][0]} ${zx[0][1] + th} Z`;
    // 外壳（实心橘）
    this.path(outer, { fill: 'orangeF', color: 'orange', sw: 8, at, dur, rough: 0.9 });
    // 挖空内壁，只留一层壳厚
    this.path(inner, { fill: 'paper', color: 'orange', sw: 3, at: at + 0.34, dur: 0.4, rough: 0.4, single: true });
  };
})();