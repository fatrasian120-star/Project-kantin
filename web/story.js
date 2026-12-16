// "Tugas Mengamati Antrean Kantin" - shot plan timed to voice.wav (79.24 s, 30 fps, 2377 frames)
import { M, camFromKeys, blinkAt, q, ramp, clamp, lerp } from './motion.js';
export const FPS = 30, TOTAL = 2377, DECK = 0, KX = 200;

const SH = (id, a, b, env, light) => ({ id, a, b, env, light });
export const SHOTS = [
  SH('hook', 0, 150, 'canteen', 'day'), SH('huddle', 151, 217, 'canteen', 'day'), SH('rakaCount', 218, 281, 'canteen', 'day'), SH('dimasTime', 282, 334, 'canteen', 'day'),
  SH('threeWatch', 335, 413, 'canteen', 'day'), SH('serious', 414, 452, 'canteen', 'day'), SH('fryer', 453, 515, 'canteen', 'warm'), SH('tempted', 516, 575, 'canteen', 'day'),
  SH('ask', 576, 665, 'canteen', 'day'), SH('refuse', 666, 739, 'canteen', 'day'), SH('sneak', 740, 830, 'canteen', 'day'), SH('join', 831, 935, 'canteen', 'day'),
  SH('o1', 936, 987, 'canteen', 'day'), SH('o2', 988, 1037, 'canteen', 'day'), SH('o3', 1038, 1092, 'canteen', 'day'), SH('cutting', 1093, 1187, 'canteen', 'day'),
  SH('mad1', 1188, 1212, 'canteen', 'day'), SH('mad2', 1213, 1237, 'canteen', 'day'), SH('point', 1238, 1337, 'canteen', 'day'), SH('woi', 1338, 1384, 'canteen', 'day'),
  SH('cringe', 1385, 1430, 'canteen', 'day'), SH('classWide', 1431, 1550, 'class', 'class'), SH('dimasSpeak', 1551, 1620, 'class', 'class'), SH('boardC', 1621, 1700, 'class', 'class'),
  SH('guruAsk', 1701, 1800, 'class', 'class'), SH('dimasShow', 1801, 1880, 'class', 'class'), SH('photo', 1881, 1957, 'class', 'dim'), SH('laugh', 1958, 2010, 'class', 'class'),
  SH('circles', 2011, 2112, 'class', 'dim'), SH('twist', 2113, 2160, 'class', 'class'), SH('guruSigh', 2161, 2237, 'class', 'class'), SH('guruLine', 2238, 2330, 'class', 'class'),
  SH('payoff', 2331, 2376, 'class', 'class'),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const smooth = M.smooth;

const DAY = { az: 150, el: 58, sky: '#c4d6f2', ground: '#9a9072', hemi: 1.18, sun: '#fff1dc', sunI: 2.4, fog: '#cadcf0', fogNear: 70, fogFar: 900,
  skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.12, vig: 0.2, shadowExt: 12, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff' };
export const LIGHTS = {
  day: DAY,
  warm: { ...DAY, sun: '#ffd49a', sunI: 2.6, hemi: 1.05, gain: '#fff0dc', sat: 1.2, shadowExt: 8 },
  class: { ...DAY, az: 205, el: 50, sky: '#e8eef8', ground: '#b49a78', hemi: 1.35, sun: '#fff4e0', sunI: 1.7, fog: '#f4f6fa', fogNear: 300, fogFar: 900, sat: 1.1, vig: 0.24, shadowExt: 9 },
  dim: { ...DAY, az: 205, el: 50, sky: '#cfd8ea', ground: '#7a6c5c', hemi: 0.82, sun: '#e8eeff', sunI: 0.9, fog: '#e8ecf2', fogNear: 300, fogFar: 900, gain: '#e4ecff', sat: 1.1, vig: 0.34, shadowExt: 9 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'twist') { L.sat = 1.28; L.vig = 0.34; }
  return L;
};

const KS = 0.72, GS = 0.8;
const SEED = { raka: 3, dimas: 8, kawanA: 12, kawanB: 21, kawanC: 33, guru: 41, siswa1: 51, siswa2: 52, siswa3: 53, siswa4: 54, siswa5: 55, siswa6: 56, tall: 57, vendor: 61 };
const TEAM = { raka: [-2.0, 0, 2.0], dimas: [-1.3, 0, 2.45], kawanA: [-2.75, 0, 2.3], kawanB: [-3.3, 0, 1.7], kawanC: [-0.75, 0, 1.75] };
const QUEUE = ['siswa1', 'siswa2', 'siswa3', 'tall', 'siswa4', 'siswa5', 'siswa6', 'siswa2'];
const qpos = (i) => [0.06 * (i % 2 ? 1 : -1), 0, -4.2 + i * 0.8];
const STALLX = [-4, 0, 4, 8];
const FRONT = [0.1, 0, -4.1];
const KP = { raka: [KX + 4.5, 0, -2.3], kawanA: [KX + 4.5, 0, -1.55], dimas: [KX + 4.1, 0, -0.75], kawanB: [KX + 4.5, 0, 0.05], kawanC: [KX + 4.5, 0, 0.8], guru: [KX + 4.4, 0, -3.5] };
const SEATS = []; { const who = ['siswa1', 'siswa4', 'siswa3', 'siswa5', 'siswa2', 'siswa6', 'siswa4', 'siswa1', 'siswa5', 'siswa3', 'siswa6', 'siswa2']; let k = 0; for (const xr of [-1.4, -3.0, -4.6]) for (const zc of [-3.3, -1.1, 1.1, 3.3]) SEATS.push({ who: who[k++], pos: [KX + xr - 0.32, 0.36, zc], seed: 70 + k }); }

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const K = (f, pos, look, fov, roll = 0, ease) => ({ f, pos, look, fov, roll, ease });
const CAMS = {
  hook: [K(0, [0.15, 1.12, 7.1], [0.1, 1.0, 3.3], 36), K(52, [0.2, 1.2, 6.5], [0.1, 1.05, 3.3], 36), K(150, [2.6, 6.2, 15.5], [-0.2, 0.8, -0.2], 46)],
  huddle: [K(151, [-1.4, 0.95, 6.9], [-2.0, 0.95, 2.1], 40), K(217, [-1.7, 1.0, 6.2], [-2.0, 1.0, 2.1], 38)],
  rakaCount: [K(218, [-0.8, 1.0, 4.1], [-2.0, 0.95, 2.0], 34), K(281, [-1.0, 1.0, 3.7], [-2.0, 0.98, 2.0], 32)],
  dimasTime: [K(282, [-0.1, 1.0, 4.6], [-1.3, 0.95, 2.45], 33), K(334, [-0.3, 1.02, 4.2], [-1.3, 0.97, 2.45], 31, 2)],
  threeWatch: [K(335, [-4.0, 0.95, 5.7], [-3.0, 0.9, 2.1], 38), K(413, [-1.1, 1.0, 5.6], [-1.8, 0.9, 2.0], 38)],
  serious: [K(414, [-2.0, 0.85, 7.0], [-2.0, 0.95, 2.1], 46), K(452, [-2.0, 0.95, 5.6], [-2.0, 0.98, 2.1], 42)],
  fryer: [K(453, [-0.9, 1.15, -1.3], [0.4, 1.2, -5.6], 36), K(515, [-0.35, 1.25, -2.6], [0.35, 1.2, -5.6], 30)],
  tempted: [K(516, [-0.2, 1.0, 4.0], [-1.3, 0.97, 2.45], 31, -2), K(575, [-0.5, 1.0, 3.5], [-1.3, 0.97, 2.45], 28, -3)],
  ask: [K(576, [-1.9, 0.95, 5.3], [-1.65, 0.95, 2.2], 36, 3), K(665, [-1.7, 1.0, 4.7], [-1.65, 0.97, 2.2], 33, 4)],
  refuse: [K(666, [-0.7, 0.95, 4.0], [-2.0, 0.95, 2.0], 32), K(739, [-1.0, 1.0, 3.7], [-2.0, 0.98, 2.0], 31)],
  join: [K(831, [-2.6, 0.95, 5.6], [-2.4, 0.9, 2.1], 40), K(935, [-2.3, 0.95, 4.4], [-2.4, 0.95, 2.1], 34)],
  o1: [K(936, [-2.4, 0.95, 4.6], [-2.75, 0.95, 2.3], 31, -2), K(987, [-2.5, 0.98, 4.1], [-2.75, 0.98, 2.3], 29, -3)],
  o2: [K(988, [-3.9, 0.95, 4.4], [-3.3, 0.92, 1.7], 31, 2), K(1037, [-3.8, 0.98, 4.0], [-3.3, 0.95, 1.7], 29, 3)],
  o3: [K(1038, [-0.1, 0.95, 4.3], [-0.75, 0.95, 1.75], 31, -3), K(1092, [-0.3, 0.98, 3.8], [-0.75, 0.97, 1.75], 28, -4)],
  cutting: [K(1093, [-4.5, 6.8, 11.5], [-0.5, 0.4, -1.0], 50, -6), K(1140, [3.5, 7.4, 10.5], [-0.4, 0.4, -1.2], 50, 6), K(1187, [0.5, 5.6, 9.2], [-0.3, 0.6, -1.5], 46, -3)],
  mad1: [K(1188, [-0.7, 0.95, 1.6], [0.05, 0.9, -2.5], 34, 2), K(1212, [-0.5, 0.95, 1.0], [0.05, 0.92, -2.5], 32, 3)],
  mad2: [K(1213, [0.8, 0.95, 1.2], [0.0, 0.9, -1.4], 36, -2), K(1237, [0.6, 0.95, 0.5], [0.0, 0.92, -1.4], 33, -3)],
  point: [K(1238, [-0.4, 0.95, 5.6], [0.1, 1.0, -0.4], 38), K(1300, [-0.2, 1.0, 3.0], [0.1, 1.0, -0.4], 34, -3), K(1337, [0.0, 1.0, 2.2], [0.1, 1.0, -0.4], 32, -5)],
  woi: [K(1338, [0.0, 1.0, 0.9], [0.1, 1.02, -0.4], 36), K(1384, [0.0, 1.02, 1.4], [0.1, 1.02, -0.4], 31, 5)],
  cringe: [K(1385, [-1.2, 0.95, 6.1], [-2.0, 0.9, 2.1], 46, 2), K(1430, [-1.5, 0.95, 5.0], [-2.0, 0.95, 2.1], 40, 5)],
  classWide: [K(1431, [KX - 5.2, 3.0, 4.4], [KX + 4.2, 1.1, -1.0], 54), K(1550, [KX - 1.4, 1.5, 3.9], [KX + 4.6, 1.0, -1.2], 44)],
  dimasSpeak: [K(1551, [KX + 1.3, 1.0, -0.2], [KX + 4.1, 0.95, -0.75], 34), K(1620, [KX + 1.8, 1.0, -0.4], [KX + 4.1, 0.97, -0.75], 30)],
  boardC: [K(1621, [KX + 2.4, 1.3, 0.4], [KX + 5.8, 1.65, -1.7], 42), K(1700, [KX + 3.2, 1.3, -0.4], [KX + 5.8, 1.7, -1.7], 32, -2)],
  guruAsk: [K(1701, [KX + 1.7, 1.0, -2.2], [KX + 4.4, 1.0, -3.5], 36, -2), K(1800, [KX + 2.3, 1.0, -2.5], [KX + 4.4, 1.0, -3.5], 30, -3)],
  dimasShow: [K(1801, [KX + 1.7, 1.0, 0.5], [KX + 4.1, 0.95, -0.75], 34), K(1845, [KX + 2.0, 1.0, 0.7], [KX + 4.1, 0.97, -0.75], 32), K(1880, [KX + 0.6, 1.5, 3.4], [KX + 5.8, 1.7, 2.9], 44, 0, 'easeOut')],
  photo: [K(1881, [KX + 0.2, 1.5, 3.2], [KX + 5.8, 1.7, 2.9], 44), K(1957, [KX + 1.2, 1.6, 2.9], [KX + 5.8, 1.7, 2.9], 40)],
  laugh: [K(1958, [KX + 3.9, 1.35, 3.8], [KX - 2.4, 0.9, 0.6], 46, -3), K(2010, [KX + 3.6, 1.3, 2.8], [KX - 2.4, 0.9, 0.9], 42, 3)],
  circles: [K(2011, [KX + 1.2, 1.6, 2.9], [KX + 5.8, 1.7, 2.9], 40), K(2112, [KX + 2.1, 1.65, 2.9], [KX + 5.8, 1.68, 2.9], 33)],
  twist: [K(2113, [KX + 1.0, 1.0, -1.0], [KX + 4.5, 0.9, -1.0], 40, -5), K(2136, [KX + 2.2, 1.0, -1.0], [KX + 4.5, 0.95, -1.0], 31, 4), K(2160, [KX + 2.6, 1.0, -0.8], [KX + 4.1, 0.97, -0.75], 27, -3)],
  guruSigh: [K(2161, [KX + 1.8, 1.0, -2.4], [KX + 4.4, 1.0, -3.5], 33), K(2237, [KX + 2.2, 1.0, -2.6], [KX + 4.4, 1.0, -3.5], 30, 2)],
  guruLine: [K(2238, [KX + 1.9, 1.0, -2.2], [KX + 4.4, 1.0, -3.5], 31, 2), K(2330, [KX + 2.6, 1.0, -2.7], [KX + 4.4, 1.02, -3.5], 26, -2)],
  payoff: [K(2331, [KX + 1.2, 1.2, 2.2], [KX + 4.5, 0.9, -1.4], 40, 0), K(2376, [KX + 0.4, 1.5, 3.0], [KX + 4.6, 0.8, -1.4], 44, -3)],
};
const dimasSneak = (f) => { const t = M.smooth(ramp(f, 742, 826)); const x = lerp(-1.3, -0.82, M.smooth(ramp(f, 742, 765))), z = lerp(2.45, FRONT[2] + 0.05, t); return [x, 0, z]; };
const KICKS = [{ f: 1085, a: 0.04 }, { f: 1340, a: 0.07 }, { f: 1347, a: 0.04 }, { f: 2113, a: 0.07 }, { f: 2118, a: 0.04 }, { f: 2376, a: 0.04 }, { f: 666, a: 0.02 }];
export const camAt = (f) => {
  const S = shotAt(f);
  let c;
  if (S.id === 'sneak') {
    const D = dimasSneak(f);
    c = { pos: [-3.3 + (f - 740) * 0.004, 0.95, D[2] + 2.5], look: [D[0] + 0.15, 0.95, D[2] - 0.4], fov: 40, roll: lerp(-2, 3, ramp(f, 740, 830)) };
  } else c = camFromKeys(CAMS[S.id], f, { creep: 0.0012, kicks: KICKS });
  c.roll = c.roll || 0;
  c.flash = f >= 1431 && f < 1437 ? (1 - (f - 1431) / 6) * 0.9 : f >= 1866 && f < 1874 ? (1 - (f - 1866) / 8) * 0.55 : f >= 2113 && f < 2116 ? 0.4 * (1 - (f - 2113) / 3) : 0;
  return c;
};

export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), at = (p, c = 10) => ({ focus: dist(C.pos, p), cinf: c });
  const hp = (p) => [p[0], 0.95, p[2]];
  switch (S.id) {
    case 'hook': return { focus: dist(C.pos, [0.0, 1.0, 3.3]), cinf: lerp(10, 0, M.smooth(ramp(f, 40, 110))) };
    case 'huddle': return at(hp(TEAM.raka), 6);
    case 'rakaCount': return at(hp(TEAM.raka), 12);
    case 'dimasTime': return at(hp(TEAM.dimas), 12);
    case 'threeWatch': return at(hp([-2.5, 0, 2.0]), 8);
    case 'serious': return at(hp([-2, 0, 2.1]), 4);
    case 'fryer': return at([0.35, 1.2, -5.6], 11);
    case 'tempted': return at(hp(TEAM.dimas), 12);
    case 'ask': return at(hp([-1.65, 0, 2.2]), 10);
    case 'refuse': return at(hp(TEAM.raka), 12);
    case 'sneak': return at(hp(dimasSneak(f)), 8);
    case 'join': return at(hp([-2.4, 0, 2.1]), 7);
    case 'o1': return at(hp(TEAM.kawanA), 12);
    case 'o2': return at(hp(TEAM.kawanB), 12);
    case 'o3': return at(hp(TEAM.kawanC), 12);
    case 'cutting': return { focus: dist(C.pos, [0, 0.4, -1]), cinf: 0 };
    case 'mad1': return at([0.06, 0.9, -2.5], 10);
    case 'mad2': return at([0.0, 0.9, -1.4], 10);
    case 'point': case 'woi': return at([0.1, 1.0, -0.4], 8);
    case 'cringe': return at(hp([-2, 0, 2.1]), 5);
    case 'classWide': return { focus: dist(C.pos, [KX + 3, 1, -1]), cinf: 0 };
    case 'dimasSpeak': return at(hp(KP.dimas), 12);
    case 'boardC': return at([KX + 5.8, 1.7, -1.7], 6);
    case 'guruAsk': return at(hp(KP.guru), 12);
    case 'dimasShow': return f < 1850 ? at(hp(KP.dimas), 12) : at([KX + 5.8, 1.9, 2.9], 3);
    case 'photo': case 'circles': return at([KX + 5.8, 1.9, 2.9], 0);
    case 'laugh': return at([KX - 2.4, 0.9, 0.9], 6);
    case 'twist': return at(hp(KP.dimas), f < 2136 ? 7 : 12);
    case 'guruSigh': case 'guruLine': return at(hp(KP.guru), 12);
    case 'payoff': return at([KX + 4.5, 0.8, -1.4], 5);
  }
  return { focus: 10, cinf: 0 };
};

export const worldAt = (f) => {
  const W = { screen: f >= 1868 && f < 2380, board: f >= 1628, markers: null };
  if (f >= 2011) W.markers = [0, 1, 2, 3, 4].map((i) => M.back(ramp(f, 2028 + i * 17, 2040 + i * 17), 2.2));
  return W;
};

const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], s: KS, ...extra });
const idleM = (f, seed) => ({ y: 0.008 * Math.sin((f + seed * 11) * 0.12), roll: 0.018 * Math.sin((f + seed * 7) * 0.06) });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const bobHead = (f, f0, n = 3, a = 3) => q(a * Math.sin((f - f0) * 0.5) * (f > f0 && f < f0 + n * 12 ? 1 : 0), 1);

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const A = (who, o, pos, extra = {}) => { const sd = SEED[who] || 1, id = idleM(f, sd), sc = extra.s ?? (who === 'guru' ? GS : who === 'tall' ? 0.78 : KS); out.push(R(T, who, { seed: sd, blink: blinkAt(f, sd), ...o }, [pos[0], pos[1] + id.y + (extra.dy || 0), pos[2]], { ...extra, roll: id.roll + (extra.roll || 0), s: sc })); };
  const team = A;
  if (S.env === 'canteen') {
    STALLX.forEach((x, i) => A('vendor', { expr: 'smile', L: i === 1 ? (Math.floor(f / 14) % 2 ? 'up' : 'hip') : 'hip', R: i === 1 ? (Math.floor(f / 14) % 2 ? 'hip' : 'up') : 'hang', seed: 61 + i }, [x, 0.5, -6.05], { s: 0.74 }));
    [['siswa5', [-7.0, 0, 0.2]], ['siswa3', [7.2, 0, 1.6]], ['siswa6', [5.8, 0, -1.2]]].forEach(([w, p], i) => A(w, { expr: 'smile', L: i % 2 ? 'wave' : 'hip', R: 'hip', look: 0.3, seed: 80 + i, facing: i % 2 ? -1 : 1 }, p, { s: 0.7 }));
    QUEUE.forEach((who, i) => {
      let pos = qpos(i), ex = f >= 1188 ? 'angry' : f >= 1093 ? 'stern' : f >= 828 ? 'nervous' : 'neutral';
      let o = { expr: ex, L: 'hang', R: 'hang', look: f >= 740 ? -0.5 : 0.2, seed: SEED[who] };
      if (who === 'tall' && f >= 1238) { const t = M.smooth(ramp(f, 1236, 1262)); pos = [lerp(0.06, 0.15, t), 0, lerp(qpos(3)[2], qpos(3)[2] + 1.25, t)]; o = { ...o, expr: f >= 1338 ? 'shout' : 'angry', R: 'point', L: 'hip', look: 0, headTilt: q(f >= 1338 ? 3 * Math.sin(f * 0.8) : 0, 1) }; }
      else if (f >= 1188) { o = { ...o, L: 'hip', R: i % 2 ? 'cross' : 'hip', flush: q(clamp((f - 1188) / 20), 1) }; if (S.id === 'mad1' && i === 2) o.headTilt = q(4 * Math.sin(f * 0.9), 1); }
      A(who, o, pos);
    });
    switch (S.id) {
      case 'hook': {
        const t = M.smooth(ramp(f, 20, 60));
        A('guru', { expr: 'smile', L: 'up', holdL: 'paper', R: 'point', look: 0.5, headTilt: q(2 * Math.sin(f * 0.1), 1) }, [0.0, 0, 3.15]);
        A('raka', { expr: 'smile', L: 'hang', R: f > 40 ? 'reach' : 'hang', lift: q(t, 2), look: -0.3 }, [0.62, 0, 3.6]);
        A('dimas', { expr: f > 70 ? 'lick' : 'neutral', L: 'hang', R: 'hang', look: 0.4 }, [-0.62, 0, 3.65]);
        A('kawanA', { expr: 'neutral', L: 'hang', R: 'hang', look: 0.3 }, [-1.3, 0, 3.05]);
        A('kawanB', { expr: 'smile', L: 'hang', R: 'hang', look: -0.3 }, [1.3, 0, 3.0]);
        A('kawanC', { expr: 'neutral', L: 'hang', R: 'hang', look: -0.3 }, [1.95, 0, 3.4]);
        break;
      }
      case 'huddle':
        team('kawanB', { expr: 'smile', L: 'point', R: 'hang', facing: 1, look: 0.5 }, TEAM.kawanB);
        team('kawanA', { expr: 'grin', L: 'hang', R: 'point', facing: -1, look: -0.5 }, TEAM.kawanA);
        team('raka', { expr: 'stern', L: 'hang', R: 'thumb', look: 0 }, TEAM.raka);
        team('dimas', { expr: 'smile', L: 'point', R: 'hang', facing: 1, look: 0.4 }, TEAM.dimas);
        team('kawanC', { expr: 'neutral', L: 'thumb', R: 'hang', facing: -1, look: -0.5 }, TEAM.kawanC);
        break;
      case 'rakaCount':
        team('raka', { expr: 'stern', L: 'hang', R: 'up', holdR: 'clip', look: q(Math.sin(f * 0.09) * 0.6, 1), headTilt: q(2 * Math.sin(f * 0.3), 1) }, TEAM.raka);
        team('dimas', { expr: 'neutral', L: 'hang', R: 'hang', look: 0.5 }, TEAM.dimas);
        break;
      case 'dimasTime':
        team('dimas', { expr: f > 316 ? 'neutral' : 'stern', L: 'hang', R: 'up', holdR: 'watch', look: q(Math.sin(f * 0.12) * 0.5, 1) }, TEAM.dimas);
        team('raka', { expr: 'neutral', L: 'hang', R: 'hang', look: 0.4 }, TEAM.raka);
        break;
      case 'threeWatch': {
        const bl = (s) => ({ expr: 'neutral', look: q(0.6 + 0.2 * Math.sin(f * 0.08 + s), 1) });
        team('kawanB', { ...bl(0), L: 'hip', R: 'temple', swirl: 0 }, TEAM.kawanB);
        team('kawanA', { ...bl(1), L: 'hip', R: 'hip' }, TEAM.kawanA);
        team('kawanC', { ...bl(2), L: 'temple', R: 'hip', swirl: 0 }, TEAM.kawanC);
        team('raka', { expr: 'stern', L: 'hang', R: 'up', holdR: 'clip', look: 0.5 }, TEAM.raka);
        team('dimas', { expr: 'neutral', L: 'hang', R: 'up', holdR: 'watch', look: 0.5 }, TEAM.dimas);
        break;
      }
      case 'serious':
        for (const k of ['kawanB', 'kawanA', 'raka', 'dimas', 'kawanC']) team(k, { expr: 'stern', L: 'cross', R: 'cross', look: 0, ...(k === 'raka' ? { L: 'hang', R: 'up', holdR: 'clip' } : {}), ...(k === 'dimas' ? { L: 'hang', R: 'up', holdR: 'watch' } : {}) }, TEAM[k]);
        break;
      case 'tempted':
        team('dimas', { expr: f > 536 ? 'drool' : 'neutral', L: 'hang', R: 'hang', look: 0.8, headTilt: q(3 * Math.sin(f * 0.2), 1) }, TEAM.dimas);
        team('raka', { expr: 'stern', L: 'hang', R: 'up', holdR: 'clip', look: -0.3 }, TEAM.raka);
        break;
      case 'ask': {
        const lean = M.smooth(ramp(f, 578, 596));
        team('raka', { expr: 'stern', L: 'hang', R: 'up', holdR: 'clip', look: 0.6, facing: 1 }, [-1.35, 0, 2.2]);
        team('dimas', { expr: 'sly', L: 'cheek', R: 'hang', look: -0.6, facing: -1, tilt: q(-5 * lean, 1), headTilt: bobHead(f, 596, 3, 3) }, [-2.2, 0, 2.2]);
        break;
      }
      case 'refuse': {
        const sh = f >= 672 && f < 712 ? 7 * Math.sin((f - 672) * 0.55) : 0;
        team('raka', { expr: 'stern', L: 'hang', R: 'up', holdR: 'clip', look: 0, headTilt: q(sh, 1) }, TEAM.raka);
        team('dimas', { expr: 'nervous', L: 'cheek', R: 'hang', look: 0.5 }, [-1.25, 0, 2.3]);
        break;
      }
      case 'sneak': {
        const D = dimasSneak(f), ph = ((f - 742) / 15) % 1, moving = f < 826;
        team('dimas', { expr: 'sly', L: 'hang', R: 'hang', look: f < 790 ? -0.6 : 0.6, tilt: moving ? 7 : 0, step: moving ? q(ph, 2) : 0 }, D, { dy: moving ? 0.03 * Math.abs(Math.sin(ph * Math.PI)) : 0 });
        team('raka', { expr: 'shock', L: 'hang', R: 'up', holdR: 'clip', look: 0 }, TEAM.raka);
        break;
      }
      case 'join': {
        const e = f > 869 ? 'grin' : 'sly';
        team('kawanB', { expr: e, L: f > 869 ? 'up' : 'hip', R: 'hip', look: 0.4 }, TEAM.kawanB);
        team('kawanA', { expr: e, L: 'hip', R: f > 869 ? 'up' : 'hip', look: -0.3 }, TEAM.kawanA);
        team('kawanC', { expr: e, L: f > 869 ? 'up' : 'hip', R: 'hip', look: -0.5 }, TEAM.kawanC);
        team('raka', { expr: 'shock', L: 'hang', R: 'up', holdR: 'clip', look: 0.3 }, TEAM.raka);
        break;
      }
      case 'o1': team('kawanA', { expr: 'grin', L: 'up', holdL: f >= 950 ? 'cup' : undefined, R: 'hip', look: -0.2 }, TEAM.kawanA); break;
      case 'o2': team('kawanB', { expr: 'grin', L: 'hip', R: 'up', holdR: f >= 1002 ? 'bowl' : undefined, look: 0.2 }, TEAM.kawanB); break;
      case 'o3': team('kawanC', { expr: f > 1070 ? 'laugh' : 'grin', L: 'up', holdL: f >= 1052 ? 'noodle' : undefined, R: 'hip', look: -0.2 }, TEAM.kawanC); break;
      case 'cutting': {
        const run = (who, ph0, xs, hold, ex) => { const cyc = ((f - 1093) / 38 + ph0) % 1, tri = cyc < 0.5 ? cyc * 2 : 2 - cyc * 2, z = lerp(-3.6, 2.0, M.smooth(tri)), step = q(((f - 1093) / 11) % 1, 2); team(who, { expr: ex, L: 'up', holdL: hold, R: 'hip', step, tilt: cyc < 0.5 ? -6 : 6, look: 0 }, [xs + 0.15 * Math.sin(cyc * 6.28), 0, z], { dy: 0.03 * Math.abs(Math.sin(step * Math.PI * 2)) }); };
        run('dimas', 0.0, -0.75, 'fritter', 'lick'); run('raka', 0.2, -1.4, 'noodle', 'nervous'); run('kawanA', 0.4, 0.8, 'cup', 'grin'); run('kawanB', 0.6, 1.3, 'bowl', 'grin'); run('kawanC', 0.8, -0.2, 'cup', 'laugh');
        break;
      }
      case 'cringe': {
        const sw = q(((f - 1385) / 22) % 1, 2);
        for (const k of ['kawanB', 'kawanA', 'raka', 'dimas', 'kawanC']) { const ho = { kawanB: 'bowl', kawanA: 'cup', raka: 'noodle', dimas: 'fritter', kawanC: 'cup' }[k]; team(k, { expr: 'nervous', L: 'up', holdL: ho, R: 'hang', look: 0.7, sweat: sw, headTilt: q(2 * Math.sin(f * 0.7 + SEED[k]), 1) }, TEAM[k]); }
        break;
      }
    }
  } else {
    const laughH = (f >= 1958 && f < 2012) || f >= 2152;
    SEATS.forEach((st) => {
      const sd = st.seed, lb = laughH ? 0.03 * Math.abs(Math.sin((f + sd * 5) * 0.55)) : 0, lr = laughH ? 0.09 * Math.sin((f + sd * 3) * 0.5) : 0;
      let ex = f >= 2113 && f < 2160 ? 'laugh' : laughH ? 'laugh' : f >= 2012 && f < 2113 ? 'smile_closed' : 'smile';
      if (f < 1431) ex = 'neutral';
      A(st.who, { expr: ex, L: 'hang', R: 'hang', look: -0.2, seed: sd + 3 }, st.pos, { s: 0.7, dy: lb, roll: lr });
    });
    const speak = f >= 1551 && f < 1701, ask = f >= 1701 && f < 1801, show = f >= 1801 && f < 1881, tw = f >= 2113, sigh = f >= 2161;
    const sw = (k) => (tw ? q(((f - 2113) / k) % 1, 2) : 0);
    A('raka', { expr: tw ? 'shock' : 'neutral', L: 'hang', R: 'hang', look: -0.4, sweat: sw(18) }, KP.raka);
    A('kawanA', { expr: tw ? 'shock' : 'neutral', L: 'hang', R: 'hang', look: -0.4, sweat: sw(17) }, KP.kawanA);
    A('kawanB', { expr: tw ? 'shock' : 'smile', L: 'hang', R: 'hang', look: -0.4, sweat: sw(19) }, KP.kawanB);
    A('kawanC', { expr: tw ? 'shock' : 'neutral', L: 'hang', R: 'hang', look: -0.4, sweat: sw(21) }, KP.kawanC);
    const dx = speak ? (f < 1621 ? 'smile' : 'grin') : tw ? 'shock' : show ? 'sly' : 'smile';
    const dR = speak ? (f < 1621 ? 'up' : 'point') : show && f < 1866 ? 'up' : 'hang';
    A('dimas', { expr: dx, L: 'hang', R: dR, holdR: show && f < 1870 ? 'remote' : undefined, look: speak ? 0.2 : 0, facing: speak ? -1 : 0, headTilt: q(speak ? 2 * Math.sin(f * 0.2) : tw ? 3 * Math.sin(f * 0.8) : 0, 1), sweat: sw(16) }, KP.dimas);
    const gE = sigh ? 'pained' : f >= 2238 ? 'smile' : ask ? (f >= 1752 ? 'sly' : 'neutral') : 'neutral';
    A('guru', { expr: gE, L: ask && f >= 1752 ? 'cheek' : sigh ? 'temple' : 'hip', R: f >= 2331 ? 'point' : 'hip', look: 0.3, headTilt: q(sigh ? 5 * Math.sin((f - 2161) * 0.45) * (f < 2210 ? 1 : 0.3) : 0, 1), swirl: 0 }, KP.guru);
  }
  // ---- fx cards ----
  const P = (key, draw, pos, s, ex = {}) => out.push(FX(key, draw, pos, s, ex));
  if (S.id === 'rakaCount') { const n = 1 + Math.floor((f - 218) / 7), pop = M.back(ramp((f - 218) % 7, 0, 3), 2); P('num' + n + q(pop, 1), (p) => T.fxNum(p, n), [TEAM.raka[0] + 0.05, 1.75, TEAM.raka[2]], 0.34 * Math.max(0.2, pop)); }
  if (S.id === 'fryer') {
    for (let i = 0; i < 3; i++) { const t = q(((f - 453) / 40 + i / 3) % 1, 2); P('steam' + i + t, (p) => T.fxPuff(p, t), [0.45 + i * 0.25, 1.8 + t * 0.8, -5.5], 0.7); }
    A('vendor', { expr: 'grin', L: Math.floor(f / 8) % 2 ? 'up' : 'hip', R: Math.floor(f / 8) % 2 ? 'hip' : 'up', seed: 62 }, [0.5, 0.5, -5.9], { s: 0.9 });
  }
  if (S.id === 'tempted' && f >= 536) { const t = q(((f - 536) / 30) % 1, 2); P('dr' + t, (p) => T.fxSweat(p, t), [TEAM.dimas[0] + 0.12, 0.7, TEAM.dimas[2] + 0.05], 0.18); const st = q(((f - 516) / 40) % 1, 2); P('stars' + st, (p) => T.fxStars(p, st), [TEAM.dimas[0] - 0.05, 1.12, TEAM.dimas[2]], 0.3); }
  if (S.id === 'o1' || S.id === 'o2' || S.id === 'o3') {
    const f0 = S.a + 6, t = M.back(ramp(f, f0, f0 + 9), 2.0), who = { o1: 'kawanA', o2: 'kawanB', o3: 'kawanC' }[S.id], kind = { o1: 'cup', o2: 'bowl', o3: 'noodle' }[S.id], pos = TEAM[who];
    P('prop' + kind, (p) => T.propCard(p, kind), [pos[0] + 0.3 * (S.id === 'o2' ? -1 : 1), 1.0 + 0.35 * t, pos[2] + 0.4], 0.56 * Math.max(0.05, t), { roll: 0.12 * Math.sin(f * 0.3) });
    if (S.id === 'o3' && f >= 1080) P('mark', (p) => T.fxMark(p, '!'), [pos[0] + 0.7, 1.4, pos[2]], 0.5 * M.back(ramp(f, 1080, 1088), 2));
  }
  if (S.id === 'join' && f >= 880) for (const [i, k] of ['kawanB', 'kawanA', 'kawanC'].entries()) { const kind = ['bowl', 'cup', 'noodle'][i], t = M.back(ramp(f, 884 + i * 12, 896 + i * 12), 2); P('m' + k + kind, (p) => T.propCard(p, kind), [TEAM[k][0] + 0.15, 1.45 + 0.04 * Math.sin(f * 0.15 + i), TEAM[k][2] + 0.3], 0.46 * Math.max(0.05, t), { roll: 0.1 * Math.sin(f * 0.2 + i) }); }
  if (S.id === 'mad1' || S.id === 'mad2') for (let i = 0; i < 2; i++) { const t = q(((f - S.a) / 26 + i * 0.5) % 1, 2), pos = qpos((S.id === 'mad1' ? 2 : 1) + i); P('stm' + i + t, (p) => T.fxSteam(p, t), [pos[0] - 0.05, 0.95, pos[2]], 0.55); }
  if (S.id === 'woi' && f < 1370) { const t = q(ramp(f, 1338, 1370), 2); P('shout' + t, (p) => T.fxShout(p, t), [0.15, 0.95, qpos(3)[2] + 1.25], 0.9); }
  if (S.id === 'point' && f >= 1262) { const t = q(((f - 1262) / 22) % 1, 2); P('stp' + t, (p) => T.fxSteam(p, t), [0.1, 1.05, qpos(3)[2] + 1.25], 0.6); }
  if (S.id === 'guruAsk' && f >= 1758) { const t = M.back(ramp(f, 1758, 1768), 2); P('q', (p) => T.fxMark(p, '?', '#ffd23a'), [KP.guru[0] + 0.1, 1.55, KP.guru[2]], 0.42 * t); }
  if (S.id === 'laugh') { const t = q(((f - 1958) / 14) % 1, 2); for (const i of [2, 5, 6, 9]) P('tear' + i + t, (p) => T.fxTears(p, t), [SEATS[i].pos[0] + 0.1, 0.95, SEATS[i].pos[2]], 0.3); }
  if (S.id === 'twist') { const t = q(((f - 2113) / 12) % 1, 2); P('tw' + t, (p) => T.fxStars(p, t), [KP.dimas[0] - 0.1, 1.2, KP.dimas[2]], 0.45); }
  return out;
};
export const fxAt = () => [];
