/* 猫咪表情库 · 形象冻结参考页（不是成片，只用来查表情）
 * 表情：happy / smile / sad / worry / angry / surprised */
(function (root) {
  const META = {
    style: 'warm-story',
    portrait: true,
    title: '猫咪表情库',
    name: '猫咪表情库',
    gap: 0.10,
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
    extras: ['./cat.js'],
  };
  const PAGES = [
    { id: 'p00', section: '正面情绪', title: '开心 · 微笑 · 难过', after: 1.8, cues: [
      { t: '开心、微笑、难过。', hold: 1.9 },
    ] },
    { id: 'p01', section: '负面情绪', title: '发愁 · 生气 · 惊讶', after: 0.15, tail: 3.4, cues: [
      { t: '发愁、生气、惊讶。', hold: 2.6 },
    ] },
  ];
  root.SCRIPT = { META, PAGES };
})(typeof window !== 'undefined' ? window : globalThis);