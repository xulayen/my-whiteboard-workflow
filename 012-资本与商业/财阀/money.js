/* 项目级具象货币与集市组件
 * P.note(cx, cy, w, { icon:'fish'|'carrot'|'berry', amt, at, dur }) — 一张平放的集市纸币
 * P.wallet(cx, cy, size, { at, level, icon })                  — 束口钱袋，level 0..1 越鼓
 * P.counter(cx, topY, w, { at, dur, label })                  — 集市柜台（台面 + 柜体 + 台面陈设）
 * P.vendor(cx, by, size, { kind, color, label, at, dur })     — 柜台后的摊主
 * P.rateBoard(cx, cy, text, { color, at, dur })               — 立式牌价木牌
 * P.stack(cx, by, w, n, { at, cur, amt })                     — 一叠纸钞
 */
(function () {
  const B = PV.Builder.prototype;

  const CUR = {
    flower:  ['red', 'redF', '漂亮币'],
    catcoin: ['orange', 'orangeF', '狸花币'],
    tower:   ['blue', 'blueF', '欧罗币'],
  };

  /* ── 三种「集市币」的具象图标 ─────────────────────
   * 全用实物顶掉 $ ¥ €：漂亮币=一枝花、狸花币=狸花猫头、欧罗币=欧式钟楼。
   * 三个轮廓差得很开（花/猫/塔），缩到钞票上 ~120px 也分得清。
   */
  B.coinIcon = function (kind, cx, cy, size = 200, o = {}) {
    const at = o.at ?? 0, dur = o.dur ?? 0.35;
    const pair = CUR[kind] || CUR.flower;
    const c = pair[0], cf = pair[1];
    const s = size;

    if (kind === 'flower') {
      // 漂亮币：一枝五瓣花 —— 茎、叶、五片花瓣、花心
      const R = s * 0.215;
      this.line(cx, cy + s * 0.12, cx, cy + s * 0.46, { color: 'green', sw: 5, at, dur: dur * 0.4 });
      this.path(`M${cx} ${cy + s * 0.30} Q${cx + s * 0.24} ${cy + s * 0.24} ${cx + s * 0.32} ${cy + s * 0.06} Q${cx + s * 0.10} ${cy + s * 0.14} ${cx} ${cy + s * 0.30} Z`,
        { fill: 'greenF', color: 'green', sw: 4, at: at + dur * 0.5, dur: dur * 0.4 });
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        this.ellipse(cx + Math.cos(a) * R, cy - s * 0.10 + Math.sin(a) * R, s * 0.30, s * 0.30,
          { fill: cf, color: c, sw: 4.2, at: at + dur * (0.75 + i * 0.09), dur: 0.18 });
      }
      this.circle(cx, cy - s * 0.10, s * 0.19, { fill: 'yellow', color: 'orange', sw: 3.4, at: at + dur * 1.3, dur: 0.16 });
    } else if (kind === 'catcoin') {
      // 狸花币：狸花猫头 —— 三角耳、额头虎斑、眼睛、鼻、胡须
      const R = s * 0.33;
      const hy = cy + s * 0.05;
      this.polygon([[cx - R * 0.94, hy - R * 0.34], [cx - R * 1.02, hy - R * 1.16], [cx - R * 0.26, hy - R * 0.88]],
        { fill: cf, color: c, sw: 4.5, at, dur: dur * 0.4 });
      this.polygon([[cx + R * 0.94, hy - R * 0.34], [cx + R * 1.02, hy - R * 1.16], [cx + R * 0.26, hy - R * 0.88]],
        { fill: cf, color: c, sw: 4.5, at: at + dur * 0.45, dur: dur * 0.4 });
      this.circle(cx, hy, R * 2, { fill: cf, color: c, sw: 5, at: at + dur * 0.7, dur: dur * 0.6 });
      [-0.30, 0, 0.30].forEach((k, i) => {
        this.line(cx + R * k, hy - R * 0.74, cx + R * k * 1.5, hy - R * 0.42,
          { color: c, sw: 3.2, at: at + dur * (1.2 + i * 0.08), dur: 0.1 });
      });
      this.circle(cx - R * 0.42, hy - R * 0.02, R * 0.26, { fill: 'ink', at: at + dur * 1.4, dur: 0.14 });
      this.circle(cx + R * 0.42, hy - R * 0.02, R * 0.26, { fill: 'ink', at: at + dur * 1.46, dur: 0.14 });
      this.polygon([[cx - R * 0.13, hy + R * 0.28], [cx + R * 0.13, hy + R * 0.28], [cx, hy + R * 0.46]],
        { fill: 'red', color: 'red', sw: 2, at: at + dur * 1.6, dur: 0.12 });
      [-1, 1].forEach((k, i) => {
        this.line(cx + R * 0.30 * k, hy + R * 0.32, cx + R * 0.92 * k, hy + R * 0.20,
          { color: c, sw: 2.6, at: at + dur * (1.7 + i * 0.06), dur: 0.1 });
        this.line(cx + R * 0.30 * k, hy + R * 0.44, cx + R * 0.92 * k, hy + R * 0.50,
          { color: c, sw: 2.6, at: at + dur * (1.76 + i * 0.06), dur: 0.1 });
      });
    } else {
      // 欧罗币：欧式钟楼 —— 尖顶、塔身、拱门、腰线、基座
      this.path(`M${cx - s * 0.26} ${cy - s * 0.06} L${cx} ${cy - s * 0.50} L${cx + s * 0.26} ${cy - s * 0.06} Z`,
        { fill: cf, color: c, sw: 4.5, at, dur: dur * 0.45 });
      this.circle(cx, cy - s * 0.55, s * 0.07, { fill: c, at: at + dur * 0.5, dur: 0.12 });
      this.path(`M${cx - s * 0.22} ${cy - s * 0.04} L${cx + s * 0.22} ${cy - s * 0.04} L${cx + s * 0.24} ${cy + s * 0.42} L${cx - s * 0.24} ${cy + s * 0.42} Z`,
        { fill: cf, color: c, sw: 4.5, at: at + dur * 0.65, dur: dur * 0.55 });
      this.path(`M${cx - s * 0.11} ${cy + s * 0.42} L${cx - s * 0.11} ${cy + s * 0.08} Q${cx} ${cy - s * 0.07} ${cx + s * 0.11} ${cy + s * 0.08} L${cx + s * 0.11} ${cy + s * 0.42}`,
        { color: c, sw: 4, at: at + dur * 1.1, dur: 0.3 });
      this.line(cx - s * 0.22, cy + s * 0.03, cx + s * 0.22, cy + s * 0.03, { color: c, sw: 2.6, at: at + dur * 1.4, dur: 0.12 });
      this.line(cx - s * 0.29, cy + s * 0.42, cx + s * 0.29, cy + s * 0.42, { color: c, sw: 4.5, at: at + dur * 1.5, dur: 0.14 });
    }
  };
  /* ── 纸钞：符号左、面额右，互不压字 ───────────────────── */
  B.note = function (cx, cy, w = 380, o = {}) {
    const at = o.at ?? 0, dur = o.dur ?? 0.5;
    const icon = o.icon || 'fish';
    const amt = String(o.amt ?? '100');
    const pair = CUR[icon] || CUR.fish;
    const c = pair[0], cf = pair[1];
    const h = w * 0.50, L = cx - w / 2, T = cy - h / 2;

    // 纸面
    this.box(L, T, w, h, { r: h * 0.10, fill: cf, color: c, sw: 5.5, at, dur: dur * 0.65 });
    // 内框
    this.rect(L + w * 0.045, T + h * 0.115, w * 0.91, h * 0.77,
      { r: 6, color: c, sw: 2.2, rough: 0.7, at: at + dur * 0.5, dur: 0.28 });

    // 左：币种图标（鱼干 / 胡萝卜 / 蓝莓）
    const iconSize = h * 0.62;
    this.coinIcon(icon, cx - w * 0.225, cy, iconSize, { at: at + dur * 0.6, dur: 0.32 });
    // 右：面额
    const amtSize = h * 0.50;
    this.text(amt, { x: cx + w * 0.12, y: cy - amtSize * 0.70, w: w * 0.42, align: 'c', size: amtSize, color: c, weight: 800, at: at + dur * 0.62, cps: 16 });

    // 中间防伪竖线
    this.line(cx - w * 0.055, T + h * 0.20, cx - w * 0.055, T + h * 0.80, { color: c, sw: 2.4, at: at + dur * 0.8, dur: 0.2 });
  };

  /* ── 一叠纸钞 ─────────────────────────────────────────── */
  B.stack = function (cx, by, w = 340, n = 3, o = {}) {
    const at = o.at ?? 0;
    const h = w * 0.50;
    const step = h * 0.14;
    for (let i = 0; i < n; i++) {
      const cy = by - h * 0.5 - i * step;
      this.note(cx + (i % 2 ? w * 0.012 : -w * 0.012), cy, w, Object.assign({}, o, { at: at + i * 0.22, dur: 0.4 }));
    }
  };

  /* ── 钱袋 ─────────────────────────────────────────────── */
  B.wallet = function (cx, cy, size = 320, o = {}) {
    const at = o.at ?? 0, dur = o.dur ?? 0.6;
    const c = o.color || 'soft';
    const h = size, w = size * 0.84;
    const top = cy - h / 2, bottom = cy + h / 2;
    const level = o.level ?? 0.5;
    const bulge = w * (0.32 + level * 0.20);

    this.line(cx - w * 0.26, top + h * 0.11, cx - w * 0.35, top + h * 0.02, { color: c, sw: 4.5, at: at + 0.05, dur: 0.2 });
    this.line(cx + w * 0.26, top + h * 0.11, cx + w * 0.35, top + h * 0.02, { color: c, sw: 4.5, at: at + 0.1, dur: 0.2 });
    this.path(
      `M${cx - w * 0.27} ${top + h * 0.13}` +
      ` Q${cx - bulge} ${cy + h * 0.05} ${cx - w * 0.31} ${bottom - h * 0.07}` +
      ` Q${cx} ${bottom + h * 0.07} ${cx + w * 0.31} ${bottom - h * 0.07}` +
      ` Q${cx + bulge} ${cy + h * 0.05} ${cx + w * 0.27} ${top + h * 0.13}` +
      ` Q${cx} ${top - h * 0.05} ${cx - w * 0.27} ${top + h * 0.13} Z`,
      { fill: 'yellowF', color: c, sw: 5.5, at: at + 0.12, dur: dur * 0.8 }
    );
    this.line(cx - w * 0.27, top + h * 0.13, cx + w * 0.27, top + h * 0.13, { color: c, sw: 5, at: at + dur * 0.75, dur: 0.2 });
    this.line(cx - w * 0.21, top + h * 0.13, cx - w * 0.26, top + h * 0.02, { color: c, sw: 4, at: at + dur * 0.85, dur: 0.15 });
    this.line(cx + w * 0.21, top + h * 0.13, cx + w * 0.26, top + h * 0.02, { color: c, sw: 4, at: at + dur * 0.88, dur: 0.15 });
    // 袋身标记：默认不画符号（避免出现真实币种符号），传 o.icon 才画对应集市币图标
    if (o.icon) {
      this.coinIcon(o.icon, cx, cy + h * 0.14, h * 0.42, { at: at + dur * 0.95, dur: 0.3 });
    }
  };

  /* ── 集市柜台：台面 + 柜体 + 台上陈设 ─────────────────── */
  B.counter = function (cx, topY, w = 560, o = {}) {
    const at = o.at ?? 0, dur = o.dur ?? 0.7;
    const L = cx - w / 2;
    const wood = o.color || '#98602F';
    const boardH = 26;

    // 台面
    this.box(L, topY, w, boardH, { r: 4, fill: 'yellowF', color: wood, sw: 5, at, dur: dur * 0.55 });
    // 柜体正面
    const bodyH = o.bodyH ?? 168;
    this.box(L + 8, topY + boardH, w - 16, bodyH, { r: 3, fill: 'paper', color: wood, sw: 4.5, at: at + dur * 0.45, dur: dur * 0.7 });
    // 竖向木条纹理
    for (let i = 1; i <= 3; i++) {
      const x = L + (w * i) / 4;
      this.line(x, topY + boardH + 14, x, topY + boardH + bodyH - 14,
        { color: wood, sw: 2, rough: 0.6, at: at + dur * 0.8 + i * 0.12, dur: 0.2 });
    }

    // 台面左：钱箱
    const bx = L + w * 0.16;
    this.box(bx - 52, topY - 54, 104, 54, { r: 3, fill: 'yellowF', color: wood, sw: 3.6, at: at + dur * 1.0, dur: 0.3 });
    this.line(bx - 52, topY - 34, bx + 52, topY - 34, { color: wood, sw: 2.6, at: at + dur * 1.2, dur: 0.2 });
    this.circle(bx, topY - 14, 6, { fill: wood, at: at + dur * 1.3, dur: 0.12 });

    // 台面右：一摞小票牌
    const px = L + w * 0.82;
    this.box(px - 34, topY - 44, 68, 44, { r: 2, fill: 'paper', color: 'orange', sw: 3, at: at + dur * 1.1, dur: 0.25 });
    this.line(px - 22, topY - 32, px + 22, topY - 32, { color: 'orange', sw: 2.2, at: at + dur * 1.25, dur: 0.15 });
    this.line(px - 22, topY - 20, px + 22, topY - 20, { color: 'orange', sw: 2.2, at: at + dur * 1.35, dur: 0.15 });
  };

  /* ── 立式牌价木牌 ─────────────────────────────────────── */
  B.rateBoard = function (cx, cy, text, o = {}) {
    const at = o.at ?? 0, dur = o.dur ?? 0.5;
    const c = o.color || 'orange';
    const w = o.w || 300, h = o.h || 96;
    const L = cx - w / 2, T = cy - h / 2;
    // 立柱
    this.line(cx, T + h, cx, T + h + 60, { color: '#98602F', sw: 7, at, dur: 0.22 });
    this.line(cx - 34, T + h + 60, cx + 34, T + h + 60, { color: '#98602F', sw: 6, at: at + 0.18, dur: 0.18 });
    // 牌面
    this.box(L, T, w, h, { r: 6, fill: 'yellowF', color: c, sw: 4.5, at: at + 0.22, dur: dur * 0.7 });
    // 文字
    const size = o.size || 40;
    this.text(text, { x: cx, y: cy - size * 0.70, w: w - 24, align: 'c', size, color: c, weight: 800, at: at + 0.55, cps: 16 });
  };

  /* ── 摊开的手掌（空手 = 没有东西可交易） ─────────────── */
  B.palm = function (cx, cy, size = 260, o = {}) {
    const at = o.at ?? 0, dur = o.dur ?? 0.5;
    const c = o.color || 'orange';
    const s = size;
    const skin = o.fill || 'orangeF';

    const fingers = [
      [-0.27, -0.06, -0.33, -0.60],
      [-0.13, -0.10, -0.17, -0.76],
      [0.02, -0.11, 0.02, -0.82],
      [0.17, -0.08, 0.21, -0.72],
      [0.29, 0.04, 0.53, -0.32],   // 拇指
    ];
    fingers.forEach((f, i) => {
      this.line(cx + f[0] * s, cy + f[1] * s, cx + f[2] * s, cy + f[3] * s,
        { color: c, sw: s * 0.135, at: at + 0.06 * i, dur: 0.2 });
    });

    // 掌心
    this.ellipse(cx - 0.01 * s, cy + 0.02 * s, s * 0.64, s * 0.58,
      { fill: skin, color: c, sw: 4.5, at: at + 0.12, dur });

    // 掌纹（两道短线，示意手掌）
    this.line(cx - 0.16 * s, cy - 0.04 * s, cx + 0.06 * s, cy - 0.10 * s,
      { color: c, sw: 2.4, at: at + dur * 0.85, dur: 0.18 });
    this.line(cx - 0.10 * s, cy + 0.10 * s, cx + 0.12 * s, cy + 0.04 * s,
      { color: c, sw: 2.4, at: at + dur * 0.95, dur: 0.18 });
  };

  /* ── 柜台后的摊主 ─────────────────────────────────────── */
  B.vendor = function (cx, by, size = 420, o = {}) {
    const at = o.at ?? 0, dur = o.dur ?? 0.55;
    const kind = o.kind || 'rabbit';
    const c = o.color || (kind === 'rabbit' ? 'blue' : kind === 'fox' ? 'orange' : 'orange');
    const h = size;
    const wide = kind === 'bear' ? 1.16 : 1;
    const headD = h * (kind === 'bear' ? 0.42 : 0.34);
    const r = headD / 2;
    const hy = by - h * (kind === 'bear' ? 0.72 : 0.79);
    const shoulder = by - h * (kind === 'bear' ? 0.52 : 0.56);
    const hip = by - h * 0.16;

    if (kind === 'fox') {
      this.path(
        `M${cx + h * 0.17 * wide} ${hip} Q${cx + h * 0.44} ${hip - h * 0.04} ${cx + h * 0.50} ${hip - h * 0.28} Q${cx + h * 0.38} ${hip - h * 0.42} ${cx + h * 0.22} ${hip - h * 0.34}`,
        { fill: c + 'F', color: c, sw: 5, at: at + 0.05, dur: 0.45 }
      );
      this.line(cx + h * 0.50, hip - h * 0.28, cx + h * 0.42, hip - h * 0.24, { color: 'paper', sw: h * 0.05, at: at + 0.4, dur: 0.2 });
    }

    // 衣身（围裙式工作服）
    this.path(
      `M${cx - h * 0.16 * wide} ${shoulder} L${cx + h * 0.16 * wide} ${shoulder} L${cx + h * 0.215 * wide} ${hip} L${cx - h * 0.215 * wide} ${hip} Z`,
      { fill: c + 'F', color: c, sw: 4.5, at: at + 0.1, dur }
    );
    // 围裙系带
    this.line(cx - h * 0.145 * wide, shoulder + h * 0.09, cx + h * 0.145 * wide, shoulder + h * 0.09,
      { color: c, sw: 3.4, at: at + 0.42, dur: 0.2 });
    // 泡泡袖 + 手（手放在柜台上）
    this.line(cx - h * 0.16 * wide, shoulder + h * 0.02, cx - h * 0.255 * wide, shoulder + h * 0.24, { color: c, sw: h * 0.058, at: at + 0.38, dur: 0.25 });
    this.line(cx + h * 0.16 * wide, shoulder + h * 0.02, cx + h * 0.255 * wide, shoulder + h * 0.24, { color: c, sw: h * 0.058, at: at + 0.42, dur: 0.25 });
    this.circle(cx - h * 0.265 * wide, shoulder + h * 0.255, h * 0.082, { fill: 'paper', color: c, sw: 3.2, at: at + 0.55, dur: 0.15 });
    this.circle(cx + h * 0.265 * wide, shoulder + h * 0.255, h * 0.082, { fill: 'paper', color: c, sw: 3.2, at: at + 0.58, dur: 0.15 });

    const headAt = at + 0.32;

    if (kind === 'rabbit') {
      [-0.40, 0.40].forEach((k, i) => {
        this.ellipse(cx + r * k, hy - r * 1.66, r * 0.60, r * 2.05,
          { fill: 'paper', color: c, sw: 4.5, at: headAt + i * 0.06, dur: 0.35 });
        this.ellipse(cx + r * k, hy - r * 1.62, r * 0.28, r * 1.52,
          { fill: 'redF', color: 'red', sw: 2.4, at: headAt + 0.2 + i * 0.05, dur: 0.25 });
      });
    } else if (kind === 'fox') {
      [-0.92, 0.92].forEach((k, i) => {
        this.polygon([[cx + r * k, hy - r * 0.28], [cx + r * k * 1.32, hy - r * 1.60], [cx + r * k * 0.34, hy - r * 0.94]],
          { fill: c + 'F', color: c, sw: 4.5, at: headAt + i * 0.06, dur: 0.3 });
        this.polygon([[cx + r * k * 1.02, hy - r * 0.52], [cx + r * k * 1.22, hy - r * 1.34], [cx + r * k * 0.56, hy - r * 0.90]],
          { fill: 'redF', color: 'red', sw: 2, at: headAt + 0.22 + i * 0.05, dur: 0.2 });
      });
    } else {
      [-0.88, 0.88].forEach((k, i) => {
        this.circle(cx + r * k, hy - r * 0.96, r * 0.64, { fill: c + 'F', color: c, sw: 4.5, at: headAt + i * 0.06, dur: 0.3 });
        this.circle(cx + r * k, hy - r * 0.96, r * 0.30, { fill: 'orangeF', color: c, sw: 2.2, at: headAt + 0.2 + i * 0.05, dur: 0.2 });
      });
    }

    // 头
    this.circle(cx, hy, headD, { fill: kind === 'bear' ? c + 'F' : 'paper', color: c, sw: 4.5, at: headAt, dur: dur * 0.8 });

    // 口鼻
    if (kind === 'fox') {
      // 尖嘴（短而宽）+ 黑鼻头 + 两道胡须
      this.polygon([[cx - r * 0.23, hy + r * 0.30], [cx + r * 0.23, hy + r * 0.30], [cx, hy + r * 0.84]],
        { fill: 'paper', color: c, sw: 3.2, at: headAt + 0.35, dur: 0.22 });
      this.ellipse(cx, hy + r * 0.80, r * 0.20, r * 0.13, { fill: 'ink', at: headAt + 0.5, dur: 0.12 });
      this.line(cx - r * 0.34, hy + r * 0.62, cx - r * 0.92, hy + r * 0.50, { color: c, sw: 2.2, at: headAt + 0.62, dur: 0.15 });
      this.line(cx + r * 0.34, hy + r * 0.62, cx + r * 0.92, hy + r * 0.50, { color: c, sw: 2.2, at: headAt + 0.68, dur: 0.15 });
      // 胸前白毛
      this.polygon([[cx - r * 0.40, hy + r * 1.10], [cx + r * 0.40, hy + r * 1.10], [cx, hy + r * 1.72]],
        { fill: 'paper', color: c, sw: 3, at: headAt + 0.75, dur: 0.2 });
    } else if (kind === 'bear') {
      this.ellipse(cx, hy + r * 0.36, r * 0.62, r * 0.46, { fill: 'paper', color: c, sw: 3, at: headAt + 0.32, dur: 0.22 });
      this.ellipse(cx, hy + r * 0.20, r * 0.24, r * 0.17, { fill: 'ink', at: headAt + 0.46, dur: 0.12 });
      this.line(cx, hy + r * 0.34, cx, hy + r * 0.52, { color: 'ink', sw: 2.6, at: headAt + 0.56, dur: 0.12 });
      this.path(`M${cx - r * 0.26} ${hy + r * 0.54} Q${cx} ${hy + r * 0.74} ${cx + r * 0.26} ${hy + r * 0.54}`, { color: 'ink', sw: 2.6, at: headAt + 0.66, dur: 0.16 });
    } else {
      this.ellipse(cx, hy + r * 0.30, r * 0.20, r * 0.13, { fill: 'red', color: 'red', sw: 2, at: headAt + 0.35, dur: 0.14 });
      this.line(cx, hy + r * 0.42, cx, hy + r * 0.58, { color: 'ink', sw: 2.6, at: headAt + 0.48, dur: 0.12 });
      this.path(`M${cx - r * 0.22} ${hy + r * 0.58} Q${cx} ${hy + r * 0.74} ${cx + r * 0.22} ${hy + r * 0.58}`, { color: 'ink', sw: 2.4, at: headAt + 0.58, dur: 0.14 });
    }

    // 眼睛
    this.circle(cx - r * 0.34, hy - r * 0.04, r * 0.20, { fill: 'ink', at: headAt + 0.5, dur: 0.12 });
    this.circle(cx + r * 0.34, hy - r * 0.04, r * 0.20, { fill: 'ink', at: headAt + 0.53, dur: 0.12 });
    this.circle(cx - r * 0.40, hy - r * 0.12, r * 0.06, { fill: 'paper', color: 'paper', sw: 0, at: headAt + 0.62, dur: 0.1 });
    this.circle(cx + r * 0.28, hy - r * 0.12, r * 0.06, { fill: 'paper', color: 'paper', sw: 0, at: headAt + 0.66, dur: 0.1 });

    // 名牌（放在头顶上方，避开脸）
    if (o.label) {
      this.tag(cx, hy - headD * 1.42, o.label, { color: c, size: 40, at: at + dur + 0.15 });
    }
  };
})();
