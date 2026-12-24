/* 项目级具象小猫：橘猫老板（三角耳 + 内耳 + 虎斑纹 + 眼鼻嘴胡须 + 胖身 + 腿脚 + 围裙 + 卷尾）。
 * P.cat(cx, by, size, o) — cx 中心、by 脚底基线，size 为总高。
 * o: { at, dur, color, apron }。
 * P.catHead(cx, cy, size, o) — 只画头（当顾客用）。
 */
(function () {
  const B = PV.Builder.prototype;

  B.catHead = function (cx, cy, size = 140, o = {}) {
    const at = o.at ?? 0, dur = o.dur ?? 0.45, c = o.color || 'orange';
    const r = size / 2;
    // 两只三角耳（略外撇，带粉色内耳）——左耳换成对比色，做「异色耳」的辨识度
    const earC = o.ear || 'purple';
    this.polygon([[cx - r * 1.00, cy - r * 0.20], [cx - r * 0.80, cy - r * 1.38], [cx - r * 0.06, cy - r * 0.84]],
      { fill: earC + 'F', color: earC, sw: 8, at, dur: dur * 0.6 });
    this.polygon([[cx + r * 1.00, cy - r * 0.20], [cx + r * 0.80, cy - r * 1.38], [cx + r * 0.06, cy - r * 0.84]],
      { fill: c + 'F', color: c, sw: 6, at: at + 0.1, dur: dur * 0.6 });
    this.polygon([[cx - r * 0.82, cy - r * 0.44], [cx - r * 0.74, cy - r * 1.14], [cx - r * 0.26, cy - r * 0.86]],
      { fill: 'redF', color: earC, sw: 3.2, at: at + 0.2, dur: 0.2 });
    this.polygon([[cx + r * 0.82, cy - r * 0.44], [cx + r * 0.74, cy - r * 1.14], [cx + r * 0.26, cy - r * 0.86]],
      { fill: 'redF', color: c, sw: 2.4, at: at + 0.25, dur: 0.2 });
    // 脸（近圆，略微纵向舒展）
    this.ellipse(cx, cy, size * 1.00, size * 1.00, { fill: c + 'F', color: c, sw: 6, at, dur });
    // 额头虎斑（向外斜的三道）
    this.line(cx - r * 0.22, cy - r * 0.56, cx - r * 0.10, cy - r * 0.46, { color: c, sw: 3.4, at: at + 0.2, dur: 0.15 });
    this.line(cx, cy - r * 0.62, cx, cy - r * 0.48, { color: c, sw: 3.4, at: at + 0.25, dur: 0.15 });
    this.line(cx + r * 0.22, cy - r * 0.56, cx + r * 0.10, cy - r * 0.46, { color: c, sw: 3.4, at: at + 0.3, dur: 0.15 });
    // 左眼（星星眼）
    this.ellipse(cx - r * 0.36, cy - r * 0.02, r * 0.44, r * 0.52, { fill: 'ink', color: 'ink', sw: 2, at: at + 0.3, dur: 0.2 });
    // 左眼：一颗五角星当高光
    const star = [];
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r * 0.20 : r * 0.085;
      star.push([cx - r * 0.37 + Math.cos(ang) * rad, cy - r * 0.09 + Math.sin(ang) * rad]);
    }
    this.polygon(star, { fill: 'yellow', color: 'ink', sw: 1.6, at: at + 0.44, dur: 0.14 });
    // 右眼（黑豆 + 两颗圆高光）
    this.ellipse(cx + r * 0.36, cy - r * 0.02, r * 0.44, r * 0.52, { fill: 'ink', color: 'ink', sw: 2, at: at + 0.34, dur: 0.2 });
    this.circle(cx + r * 0.25, cy - r * 0.14, r * 0.15, { fill: 'paper', color: 'paper', sw: 0, at: at + 0.44, dur: 0.12 });
    this.circle(cx + r * 0.44, cy + r * 0.12, r * 0.07, { fill: 'paper', color: 'paper', sw: 0, at: at + 0.48, dur: 0.12 });
    // 鼻子（实心小黑鼻头，小巧）
    this.polygon([[cx - r * 0.10, cy + r * 0.18], [cx + r * 0.10, cy + r * 0.18], [cx, cy + r * 0.30]],
      { fill: 'ink', color: 'ink', sw: 2, at: at + 0.4, dur: 0.12 });
    // 人中（极短，只负责把鼻子和嘴连上）
    this.line(cx, cy + r * 0.30, cx, cy + r * 0.38, { color: 'ink', sw: 2.6, at: at + 0.44, dur: 0.1 });
    // 嘴：标准的 ω 猫嘴——中心尖在鼻子正下方，两侧各一段下凹再上翘的小弧
    this.curve([[cx, cy + r * 0.38], [cx - r * 0.11, cy + r * 0.58], [cx - r * 0.32, cy + r * 0.42]],
      { color: 'ink', sw: 3.6, at: at + 0.46, dur: 0.16 });
    this.curve([[cx, cy + r * 0.38], [cx + r * 0.11, cy + r * 0.58], [cx + r * 0.32, cy + r * 0.42]],
      { color: 'ink', sw: 3.6, at: at + 0.50, dur: 0.16 });
    // 腮红
    this.ellipse(cx - r * 0.60, cy + r * 0.26, r * 0.26, r * 0.15, { fill: 'red', color: 'red', sw: 0, at: at + 0.55, dur: 0.15 });
    this.ellipse(cx + r * 0.60, cy + r * 0.26, r * 0.26, r * 0.15, { fill: 'red', color: 'red', sw: 0, at: at + 0.57, dur: 0.15 });
    // 胡须三对（从嘴角外侧起笔，不压嘴）
    [0.20, 0.40, 0.60].forEach((k, i) => {
      this.line(cx - r * 0.42, cy + r * (0.32 + i * 0.12), cx - r * 1.02, cy + r * (0.16 + i * 0.18),
        { color: 'soft', sw: 3.2, at: at + 0.52 + i * 0.06, dur: 0.15 });
      this.line(cx + r * 0.42, cy + r * (0.32 + i * 0.12), cx + r * 1.02, cy + r * (0.16 + i * 0.18),
        { color: 'soft', sw: 3.2, at: at + 0.52 + i * 0.06, dur: 0.15 });
    });
  };

  B.cat = function (cx, by, size = 300, o = {}) {
    const at = o.at ?? 0, dur = o.dur ?? 0.7, c = o.color || 'orange';
    const h = size, w = h * 0.54;
    const headD = h * 0.56;
    const hy = by - h * 0.74;
    const belly = by - h * 0.13;

    // 尾巴（从腰右侧探出，向上 S 形卷起）
    this.path(
      `M${cx + w * 0.30} ${by - h * 0.28} Q${cx + w * 0.66} ${by - h * 0.26} ${cx + w * 0.74} ${by - h * 0.46} Q${cx + w * 0.80} ${by - h * 0.62} ${cx + w * 0.66} ${by - h * 0.68}`,
      { color: c, sw: h * 0.05, at, dur: 0.4 }
    );
    // 两条后腿
    this.line(cx - w * 0.20, by - h * 0.20, cx - w * 0.21, by - h * 0.05, { color: c, sw: h * 0.065, at: at + 0.3, dur: 0.25 });
    this.line(cx + w * 0.20, by - h * 0.20, cx + w * 0.21, by - h * 0.05, { color: c, sw: h * 0.065, at: at + 0.34, dur: 0.25 });
    // 身体（上窄下圆的水滴形，不是方口袋）
    this.path(
      `M${cx - w * 0.28} ${by - h * 0.52} Q${cx - w * 0.54} ${by - h * 0.26} ${cx - w * 0.40} ${belly} Q${cx} ${by - h * 0.05} ${cx + w * 0.40} ${belly} Q${cx + w * 0.54} ${by - h * 0.26} ${cx + w * 0.28} ${by - h * 0.52} Z`,
      { fill: c + 'F', color: c, sw: 5.5, at: at + 0.08, dur: 0.5 }
    );
    // 身体虎斑（两侧各两道）
    [0, 1].forEach((i) => {
      this.line(cx - w * 0.28, by - h * (0.42 - i * 0.10), cx - w * 0.42, by - h * (0.34 - i * 0.10), { color: c, sw: 4, at: at + 0.35 + i * 0.08, dur: 0.15 });
      this.line(cx + w * 0.28, by - h * (0.42 - i * 0.10), cx + w * 0.42, by - h * (0.34 - i * 0.10), { color: c, sw: 4, at: at + 0.38 + i * 0.08, dur: 0.15 });
    });
    // 围裙（火锅店老板）
    if (o.apron !== false) {
      this.path(
        `M${cx - w * 0.25} ${by - h * 0.46} L${cx + w * 0.25} ${by - h * 0.46} L${cx + w * 0.32} ${by - h * 0.08} L${cx - w * 0.32} ${by - h * 0.08} Z`,
        { fill: 'paper', color: 'soft', sw: 4.5, at: at + 0.45, dur: 0.3 }
      );
      this.line(cx - w * 0.25, by - h * 0.46, cx + w * 0.25, by - h * 0.46, { color: 'soft', sw: 4, at: at + 0.62, dur: 0.2 });
      // 肩带
      this.line(cx - w * 0.21, by - h * 0.46, cx - w * 0.13, by - h * 0.56, { color: 'soft', sw: 4, at: at + 0.68, dur: 0.15 });
      this.line(cx + w * 0.21, by - h * 0.46, cx + w * 0.13, by - h * 0.56, { color: 'soft', sw: 4, at: at + 0.7, dur: 0.15 });
      // 口袋
      this.rect(cx - w * 0.12, by - h * 0.28, w * 0.24, h * 0.09, { r: 4, fill: 'paper', color: 'soft', sw: 3, at: at + 0.76, dur: 0.2 });
    }
    // 前爪（两只脚掌）
    this.ellipse(cx - w * 0.21, by - h * 0.03, w * 0.28, h * 0.075, { fill: c + 'F', color: c, sw: 4, at: at + 0.55, dur: 0.2 });
    this.ellipse(cx + w * 0.21, by - h * 0.03, w * 0.28, h * 0.075, { fill: c + 'F', color: c, sw: 4, at: at + 0.6, dur: 0.2 });
    // 头
    this.catHead(cx, hy, headD, { at: at + 0.25, dur: 0.5, color: c });
  };
})();
