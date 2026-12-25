/* 财阀 —— 项目级具象组件
 * build(cx,baseY,type,{w,h,label,at,dur,k}) 小楼：bank 银行 / store 超市 / factory 工厂 / busstop 公交站
 *   k 是内部子笔触的时间压缩系数（默认 1；k=0.45 时约 0.6s 画完）
 * fox(cx,by,size,{at,dur,rich}) 狐狸：尖耳、笑眼、狐鼻、袍子、腰带、大尾；size ≈ 身高（耳尖 = size*1.18）
 * cashBox / bread / bus / catstrip / seal
 * 纪律：组件内部子笔触顺序推进；调用处 at 错开 ≥0.6s。注意 circle 收直径、ellipse 收宽高。
 */
(function () {
  const B = PV.Builder.prototype;

  B.build = function (cx, baseY, type, o = {}) {
    const at = o.at ?? 0, k = o.k ?? 1, kd = o.dur ?? 0.5;
    const A = (d) => at + d * k, D = (d) => Math.max(0.12, d * (k < 1 ? 0.7 : 1));
    const w = o.w ?? 260, h = o.h ?? 340;
    const top = baseY - h, x0 = cx - w / 2;
    const lab = o.label ?? { bank: '银行', store: '超市', factory: '工厂', busstop: '公交' }[type];
    const fs = Math.min(46, Math.max(30, w * 0.15));

    if (type === 'bank') {
      // 三角楣
      this.polygon([[x0, top + h * 0.20], [cx, top], [x0 + w, top + h * 0.20]], { fill: 'blueF', color: 'blue', sw: 4, at, dur: kd * 0.55 });
      // 檐口横梁
      this.rect(x0, top + h * 0.19, w, h * 0.10, { fill: 'paper', color: 'blue', sw: 3.5, at: A(0.22), dur: D(0.2) });
      // 房体
      this.box(x0 + 4, top + h * 0.29, w - 8, h * 0.71, { r: 4, fill: 'blueF', color: 'soft', sw: 3.5, at: A(0.36), dur: kd * 0.3 });
      // 两根立柱
      [-0.34, 0.34].forEach((kk, i) => {
        this.rect(cx + w * kk - w * 0.075, top + h * 0.31, w * 0.15, h * 0.62, { fill: 'paper', color: 'blue', sw: 3, at: A(0.5 + i * 0.12), dur: D(0.2) });
        this.line(cx + w * kk - w * 0.075, top + h * 0.36, cx + w * kk + w * 0.075, top + h * 0.36, { color: 'blue', sw: 2.5, at: A(0.62 + i * 0.12), dur: 0.12 });
      });
      // 中间大门
      this.rect(cx - w * 0.15, top + h * 0.44, w * 0.30, h * 0.52, { fill: 'paper', color: 'ink', sw: 3.5, at: A(0.86), dur: D(0.2) });
      this.line(cx, top + h * 0.44, cx, baseY, { color: 'ink', sw: 3, at: A(0.98), dur: 0.15 });
      // 招牌
      this.box(cx - w * 0.30, top + h * 0.30, w * 0.60, 54, { r: 8, fill: 'blue', color: 'ink', sw: 3, at: A(1.1), dur: D(0.2) });
      this.text(lab, { x: cx, y: top + h * 0.30 + 6, w: w * 0.58, align: 'c', size: fs, color: 'paper', weight: 700, at: A(1.24), cps: 12 });
      // 台阶
      this.line(x0 - 10, baseY, x0 + w + 10, baseY, { color: 'soft', sw: 5, at: A(1.36), dur: D(0.2) });
    } else if (type === 'store') {
      // 房体
      this.box(x0, top + 42, w, h - 42, { r: 8, fill: 'orangeF', color: 'orange', sw: 4, at, dur: kd * 0.6 });
      // 门头招牌
      this.box(x0 + 6, top, w - 12, 58, { r: 8, fill: 'red', color: 'ink', sw: 3, at: A(0.2), dur: D(0.25) });
      this.text(lab, { x: cx, y: top + 8, w: w - 24, align: 'c', size: fs, color: 'paper', weight: 700, at: A(0.38), cps: 12 });
      // 遮阳棚
      this.polygon([[x0 + 6, top + 62], [x0 + w - 6, top + 62], [x0 + w - 18, top + 104], [x0 + 18, top + 104]],
        { fill: 'red', color: 'ink', sw: 3, at: A(0.56), dur: D(0.25) });
      // 橱窗（两扇）
      [0.06, 0.52].forEach((kk, i) => {
        this.rect(x0 + w * kk, top + h * 0.40, w * 0.30, h * 0.30, { fill: 'blueF', color: 'ink', sw: 3, at: A(0.78 + i * 0.12), dur: D(0.2) });
        this.line(x0 + w * kk + w * 0.15, top + h * 0.40, x0 + w * kk + w * 0.15, top + h * 0.70, { color: 'ink', sw: 2.5, at: A(0.86 + i * 0.12), dur: 0.12 });
      });
      // 门
      this.rect(x0 + w * 0.40, baseY - h * 0.26, w * 0.22, h * 0.26, { fill: 'paper', color: 'ink', sw: 3, at: A(1.06), dur: D(0.2) });
      this.line(x0 + w * 0.51, baseY - h * 0.24, x0 + w * 0.51, baseY, { color: 'ink', sw: 2.5, at: A(1.16), dur: 0.12 });
      // 台阶
      this.line(x0 - 10, baseY, x0 + w + 10, baseY, { color: 'soft', sw: 5, at: A(1.28), dur: D(0.2) });
    } else if (type === 'factory') {
      // 房体（先画，避免屋顶悬空）
      this.box(x0, top + h * 0.18, w, h * 0.82, { r: 6, fill: 'greenF', color: 'ink', sw: 4, at, dur: kd * 0.5 });
      // 锯齿屋顶（闭合多边形，避免只剩悬空折线）
      this.polygon([
        [x0, top + h * 0.18], [x0 + w * 0.30, top], [x0 + w * 0.30, top + h * 0.18],
        [x0 + w * 0.60, top], [x0 + w * 0.60, top + h * 0.18], [x0 + w, top + h * 0.18],
      ], { fill: 'paper', color: 'green', sw: 4.5, at: A(0.28), dur: kd * 0.5 });
      // 烟囱
      this.rect(x0 + w * 0.74, top - h * 0.12, 40, h * 0.20, { fill: 'faint', color: 'ink', sw: 3, at: A(0.6), dur: D(0.2) });
      this.circle(x0 + w * 0.74 + 20, top - h * 0.16, 18, { color: 'muted', sw: 3, at: A(0.74), dur: D(0.2) });
      this.circle(x0 + w * 0.74 + 36, top - h * 0.23, 13, { color: 'muted', sw: 2.5, at: A(0.86), dur: D(0.2) });
      // 招牌
      this.box(cx - w * 0.30, top + h * 0.26, w * 0.60, 54, { r: 8, fill: 'red', color: 'ink', sw: 3, at: A(0.98), dur: D(0.2) });
      this.text(lab, { x: cx, y: top + h * 0.26 + 6, w: w * 0.58, align: 'c', size: fs, color: 'paper', weight: 700, at: A(1.12), cps: 12 });
      // 齿轮窗
      this.circle(cx, top + h * 0.58, Math.min(64, w * 0.24), { fill: 'paper', color: 'ink', sw: 3.5, at: A(1.24), dur: D(0.22) });
      this.circle(cx, top + h * 0.58, Math.min(24, w * 0.09), { fill: 'paper', color: 'ink', sw: 3, at: A(1.36), dur: D(0.15) });
      // 门
      this.rect(cx - w * 0.14, baseY - h * 0.20, w * 0.28, h * 0.20, { fill: 'ink', color: 'ink', sw: 3, at: A(1.46), dur: D(0.18) });
    } else {
      // 站杆
      this.rect(cx - 9, top + h * 0.26, 18, h * 0.74, { fill: 'faint', color: 'soft', sw: 4, at, dur: D(0.25) });
      // 站牌
      this.box(cx - w * 0.44, top + 8, w * 0.88, 92, { r: 10, fill: 'green', color: 'ink', sw: 3.5, at: A(0.22), dur: D(0.25) });
      this.text(lab, { x: cx, y: top + 26, w: w * 0.84, align: 'c', size: fs, color: 'paper', weight: 700, at: A(0.4), cps: 12 });
      // 顶棚
      this.polygon([[cx - w * 0.52, top + h * 0.34], [cx + w * 0.52, top + h * 0.34], [cx + w * 0.44, top + h * 0.42], [cx - w * 0.44, top + h * 0.42]],
        { fill: 'greenF', color: 'green', sw: 3, at: A(0.6), dur: D(0.22) });
      // 立柱
      this.line(cx + w * 0.44, top + h * 0.42, cx + w * 0.44, baseY, { color: 'ink', sw: 5, at: A(0.78), dur: D(0.2) });
    }
  };

  /* 狐狸 v4：尾巴 → 腿 → 袍子 → 腰带 → 手臂 → 领 → 耳 → 头 → 狐鼻 → 笑嘴 → 眼 →（富）金链
     比例（相对 size）：耳尖 -1.18，头顶 -1.01，头心 -0.80，肩 -0.56，袍底 -0.12，脚线 0 */
  B.fox = function (cx, by, size = 300, o = {}) {
    const at = o.at ?? 0, s = size, rich = !!o.rich, sp = o.sp ?? 1;
    const U = (k) => by - s * k, X = (k) => cx + s * k;
    const fur = rich ? 'purple' : 'orange', furF = rich ? 'purpleF' : 'orangeF';
    const sw = Math.max(3, s * 0.011);
    const T = (d) => at + d * sp;

    // ① 大尾巴（根部粗、向上飘、尖端收细，月牙形）
    this.path(
      `M${X(0.19)} ${U(0.20)} Q${X(0.32)} ${U(0.21)} ${X(0.365)} ${U(0.30)} ` +
      `Q${X(0.425)} ${U(0.33)} ${X(0.428)} ${U(0.42)} ` +
      `Q${X(0.472)} ${U(0.47)} ${X(0.412)} ${U(0.53)} ` +
      `Q${X(0.418)} ${U(0.60)} ${X(0.358)} ${U(0.635)} ` +
      `C${X(0.322)} ${U(0.48)} ${X(0.255)} ${U(0.31)} ${X(0.19)} ${U(0.28)} Z`,
      { fill: furF, color: 'ink', sw, at: T(0), dur: 0.30 });
    // 尾尖白毛
    this.path(`M${X(0.385)} ${U(0.585)} C${X(0.395)} ${U(0.63)} ${X(0.378)} ${U(0.655)} ${X(0.362)} ${U(0.645)}`,
      { color: 'paper', sw: s * 0.032, at: T(0.30), dur: 0.13 });

    // ② 两条腿
    this.rect(X(-0.10), U(0.15), s * 0.072, s * 0.15, { fill: 'faint', color: 'ink', sw, at: T(0.34), dur: 0.13 });
    this.rect(X(0.028), U(0.15), s * 0.072, s * 0.15, { fill: 'faint', color: 'ink', sw, at: T(0.42), dur: 0.13 });

    // ③ 袍子（上窄下宽）
    this.polygon([[X(-0.18), U(0.57)], [X(0.18), U(0.57)], [X(0.25), U(0.15)], [X(-0.25), U(0.15)]],
      { fill: furF, color: fur, sw: sw + 1, at: T(0.50), dur: 0.26 });

    // ④ 腰带 + 扣
    this.rect(X(-0.215), U(0.38), s * 0.43, s * 0.05, { fill: 'yellow', color: 'ink', sw: 2.5, at: T(0.68), dur: 0.13 });
    this.circle(X(0), U(0.355), s * 0.032, { fill: 'paper', color: 'ink', sw: 2.5, at: T(0.75), dur: 0.09 });

    // ⑤ 手臂 + 手
    this.line(X(-0.17), U(0.55), X(-0.31), U(0.33), { color: fur, sw: sw + 1, at: T(0.80), dur: 0.13 });
    this.line(X(0.17), U(0.55), X(0.31), U(0.33), { color: fur, sw: sw + 1, at: T(0.88), dur: 0.13 });
    this.circle(X(-0.315), U(0.31), s * 0.072, { fill: furF, color: 'ink', sw, at: T(0.94), dur: 0.09 });
    this.circle(X(0.315), U(0.31), s * 0.072, { fill: furF, color: 'ink', sw, at: T(1.00), dur: 0.09 });

    // ⑥ 西装领
    this.polygon([[X(-0.155), U(0.58)], [X(0), U(0.38)], [X(-0.015), U(0.565)]], { fill: 'paper', color: 'ink', sw: 2.5, at: T(1.05), dur: 0.12 });
    this.polygon([[X(0.155), U(0.58)], [X(0), U(0.38)], [X(0.015), U(0.565)]], { fill: 'paper', color: 'ink', sw: 2.5, at: T(1.10), dur: 0.12 });

    // ⑦ 尖耳（长耳：耳基压在头轮廓内，耳尖高出头顶约 0.22）
    this.polygon([[X(-0.26), U(0.85)], [X(-0.30), U(1.24)], [X(-0.04), U(1.00)]], { fill: fur, color: 'ink', sw, at: T(1.15), dur: 0.14 });
    this.polygon([[X(-0.233), U(0.91)], [X(-0.258), U(1.17)], [X(-0.078), U(1.01)]], { fill: 'redF', color: 'red', sw: 2, at: T(1.21), dur: 0.11 });
    this.polygon([[X(0.26), U(0.85)], [X(0.30), U(1.24)], [X(0.04), U(1.00)]], { fill: fur, color: 'ink', sw, at: T(1.27), dur: 0.14 });
    this.polygon([[X(0.233), U(0.91)], [X(0.258), U(1.17)], [X(0.078), U(1.01)]], { fill: 'redF', color: 'red', sw: 2, at: T(1.33), dur: 0.11 });

    // ⑧ 楔形脸（上宽下尖）
    this.path(
      `M${X(-0.27)} ${U(0.93)} C${X(-0.20)} ${U(1.03)} ${X(0.20)} ${U(1.03)} ${X(0.27)} ${U(0.93)} ` +
      `C${X(0.29)} ${U(0.79)} ${X(0.20)} ${U(0.65)} ${X(0)} ${U(0.575)} ` +
      `C${X(-0.20)} ${U(0.65)} ${X(-0.29)} ${U(0.79)} ${X(-0.27)} ${U(0.93)} Z`,
      { fill: furF, color: 'ink', sw: sw + 1, at: T(1.40), dur: 0.24 });

    // ⑨ 小白口鼻区
    this.path(
      `M${X(-0.115)} ${U(0.725)} C${X(-0.115)} ${U(0.605)} ${X(0.115)} ${U(0.605)} ${X(0.115)} ${U(0.725)} ` +
      `C${X(0.095)} ${U(0.795)} ${X(-0.095)} ${U(0.795)} ${X(-0.115)} ${U(0.725)} Z`,
      { fill: 'paper', color: 'ink', sw: 2, at: T(1.52), dur: 0.16 });

    // ⑩ 狐鼻
    this.path(
      `M${X(-0.046)} ${U(0.755)} Q${X(0)} ${U(0.718)} ${X(0.046)} ${U(0.755)} ` +
      `Q${X(0.028)} ${U(0.688)} ${X(0)} ${U(0.678)} Q${X(-0.028)} ${U(0.688)} ${X(-0.046)} ${U(0.755)} Z`,
      { fill: 'ink', color: 'ink', sw: 2, at: T(1.60), dur: 0.14 });

    // ⑪ 笑嘴（鼻下短竖 + 两侧上扬长弧）
    this.line(X(0), U(0.673), X(0), U(0.640), { color: 'ink', sw: 2.5, at: T(1.66), dur: 0.07 });
    this.path(`M${X(0)} ${U(0.640)} Q${X(-0.055)} ${U(0.585)} ${X(-0.108)} ${U(0.622)}`,
      { color: 'ink', sw: sw + 0.5, at: T(1.71), dur: 0.11 });
    this.path(`M${X(0)} ${U(0.640)} Q${X(0.055)} ${U(0.585)} ${X(0.108)} ${U(0.622)}`,
      { color: 'ink', sw: sw + 0.5, at: T(1.76), dur: 0.11 });

    // ⑫ 眼（眼白 + 黑瞳 + 高光 + 上睑）
    [-1, 1].forEach((d, i) => {
      const ex = X(d * 0.135), ey = U(0.875);
      this.ellipse(ex, ey, s * 0.15, s * 0.135, { fill: 'paper', color: 'ink', sw: 2.5, at: T(1.82 + i * 0.08), dur: 0.13 });
      this.circle(ex, ey, s * 0.084, { fill: 'ink', at: T(1.90 + i * 0.08), dur: 0.09 });
      this.circle(ex - s * 0.022, ey - s * 0.026, s * 0.028, { fill: 'paper', at: T(1.96 + i * 0.08), dur: 0.07 });
      this.line(X(d * 0.215), U(0.952), X(d * 0.06), U(0.945), { color: 'ink', sw: sw + 1, at: T(2.00 + i * 0.08), dur: 0.10 });
    });

    // ⑬ 金链
    if (rich) {
      this.path(`M${X(-0.09)} ${U(0.56)} Q${X(0)} ${U(0.465)} ${X(0.09)} ${U(0.56)}`, { color: 'yellow', sw: s * 0.013, at: T(2.06), dur: 0.18 });
      this.circle(X(0), U(0.445), s * 0.045, { fill: 'yellow', color: 'ink', sw: 2, at: T(2.16), dur: 0.09 });
    }
  };

  B.cashBox = function (cx, cy, w = 130, o = {}) {
    const at = o.at ?? 0;
    this.box(cx - w / 2, cy, w, w * 0.72, { r: 6, fill: 'greenF', color: 'green', sw: 4, at, dur: 0.22 });
    this.path(`M${cx - w * 0.22} ${cy} Q${cx} ${cy - w * 0.40} ${cx + w * 0.22} ${cy}`, { color: 'ink', sw: 4, at: at + 0.15, dur: 0.2 });
    this.rect(cx - w * 0.26, cy - w * 0.10, w * 0.52, w * 0.09, { fill: 'paper', color: 'green', sw: 3, at: at + 0.32, dur: 0.15 });
    // 锁扣
    this.circle(cx, cy + w * 0.36, w * 0.10, { fill: 'yellow', color: 'ink', sw: 2.5, at: at + 0.44, dur: 0.12 });
    this.rect(cx - w * 0.035, cy + w * 0.34, w * 0.07, w * 0.10, { fill: 'ink', at: at + 0.52, dur: 0.1 });
  };

  B.bread = function (cx, cy, w = 200, o = {}) {
    const at = o.at ?? 0;
    this.path(`M${cx - w * 0.5} ${cy + w * 0.22} Q${cx - w * 0.52} ${cy - w * 0.30} ${cx} ${cy - w * 0.30} Q${cx + w * 0.52} ${cy - w * 0.30} ${cx + w * 0.5} ${cy + w * 0.22} Z`,
      { fill: 'yellowF', color: 'ink', sw: 4, at, dur: 0.35 });
    [-0.22, 0, 0.22].forEach((kk, i) => {
      this.line(cx + w * kk - 16, cy - w * 0.18, cx + w * kk + 16, cy + w * 0.10, { color: 'orange', sw: 4, at: at + 0.3 + i * 0.1, dur: 0.15 });
    });
  };

  B.bus = function (cx, cy, w = 300, o = {}) {
    const at = o.at ?? 0, h = w * 0.52;
    this.box(cx - w / 2, cy - h / 2, w, h, { r: 12, fill: 'greenF', color: 'ink', sw: 4, at, dur: 0.3 });
    [-0.30, -0.02, 0.26].forEach((kk, i) => {
      this.rect(cx + w * kk - w * 0.10, cy - h * 0.36, w * 0.20, h * 0.30, { fill: 'blueF', color: 'ink', sw: 2.5, at: at + 0.25 + i * 0.1, dur: 0.15 });
    });
    this.rect(cx + w * 0.36, cy - h * 0.30, w * 0.10, h * 0.68, { fill: 'paper', color: 'ink', sw: 2.5, at: at + 0.5, dur: 0.15 });
    [-0.26, 0.24].forEach((kk, i) => {
      this.circle(cx + w * kk, cy + h * 0.52, w * 0.09, { fill: 'paper', color: 'ink', sw: 4, at: at + 0.6 + i * 0.12, dur: 0.15 });
    });
  };

  B.catstrip = function (cx, cy, w = 220, o = {}) {
    const at = o.at ?? 0, h = w * 0.34;
    this.box(cx - w / 2, cy - h / 2, w, h, { r: 14, fill: 'redF', color: 'red', sw: 4, at, dur: 0.28 });
    this.line(cx - w * 0.42, cy + h * 0.16, cx + w * 0.42, cy + h * 0.16, { color: 'red', sw: 3, at: at + 0.22, dur: 0.15 });
    this.linearPath([[cx + w * 0.34, cy - h / 2], [cx + w * 0.40, cy - h * 0.1], [cx + w * 0.34, cy + h * 0.2], [cx + w * 0.40, cy + h / 2]],
      { color: 'ink', sw: 3, at: at + 0.35, dur: 0.15 });
    this.text('猫条', { x: cx - w * 0.03, y: cy - h * 0.40, w: w * 0.6, align: 'c', size: Math.max(30, w * 0.13), color: 'red', weight: 700, at: at + 0.45, cps: 10 });
  };

  B.seal = function (cx, cy, text = '已买下', o = {}) {
    const at = o.at ?? 0;
    const w = o.w ?? 178, h = o.h ?? 78;
    const fs = o.size ?? Math.max(30, Math.min(40, (w - 26) / Math.max(2, text.length)));
    this.box(cx - w / 2, cy - h / 2, w, h, { r: 10, fill: 'red', color: 'red', sw: 5, at, dur: 0.2 });
    this.text(text, { x: cx, y: cy - fs * 0.62, w, align: 'c', size: fs, color: 'paper', weight: 700, at: at + 0.15, cps: 12 });
  };
})();
