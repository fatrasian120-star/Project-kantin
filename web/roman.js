FACE.angry = { eye: ["lid", "lid"], brow: [7, -5], mouth: "teeth" };
FACE.shout = { eye: ["squeeze", "squeeze"], brow: [7, -5], mouth: "O" };
FACE.sly = { eye: ["dot", "dot"], brow: [-4, 2], mouth: "smirk" };
FACE.drool = { eye: ["happy", "happy"], brow: [-3, -3], mouth: "lick" };
FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
const WH = "#f6f4ee", RD = "#c8222b";
export const OUTFITS = {
  raka: { tunic: WH, skirt: RD, legs: "#8a1c24", skin: "#e8bd92", hair: "#1c1512", glasses: true, belt: "#3a2a22", tie: RD },
  dimas: { tunic: WH, skirt: RD, legs: "#8a1c24", skin: "#d9a273", hair: "#2a1d17", stout: true, belt: "#3a2a22", tie: RD },
  kawanA: { tunic: WH, skirt: RD, legs: "#8a1c24", skin: "#f5c9a0", hair: "#5a3b2a", belt: "#3a2a22", tie: RD },
  kawanB: { tunic: WH, skirt: RD, legs: "#8a1c24", skin: "#c99067", hair: "#1a1411", stout: true, belt: "#3a2a22", tie: RD, bun: true },
  kawanC: { tunic: WH, skirt: RD, legs: "#8a1c24", skin: "#ecd0b6", cap: "#2d4f9e", belt: "#3a2a22", tie: RD },
  guru: { tunic: "#7a2f6e", dress: "#7a2f6e", skin: "#f0c8a2", hair: "#171214", glasses: true, bun: true, belt: "#e2c27a" },
  siswa1: { tunic: WH, skirt: RD, legs: "#8a1c24", skin: "#f1c9a3", hair: "#2a1d17", belt: "#3a2a22", tie: RD },
  siswa2: { tunic: WH, skirt: RD, legs: "#8a1c24", skin: "#c99067", hair: "#1a1411", belt: "#3a2a22", tie: RD, stout: true },
  siswa3: { tunic: WH, skirt: RD, legs: "#8a1c24", skin: "#e8bd92", cap: "#c2392b", belt: "#3a2a22", tie: RD },
  siswa4: { tunic: WH, skirt: RD, legs: "#8a1c24", skin: "#f5c9a0", hair: "#6b4a2e", belt: "#3a2a22", tie: RD, bun: true },
  siswa5: { tunic: WH, skirt: RD, legs: "#8a1c24", skin: "#d9a273", hair: "#111111", belt: "#3a2a22", tie: RD },
  siswa6: { tunic: WH, skirt: RD, legs: "#8a1c24", skin: "#ecd0b6", cap: "#3a8a5a", belt: "#3a2a22", tie: RD, stout: true },
  tall: { tunic: WH, skirt: "#1f3a7a", legs: "#16284f", skin: "#c99067", hair: "#161110", belt: "#3a2a22", tie: "#1f3a7a" },
  vendor: { tunic: "#efe3c8", skin: "#d9a273", hair: "#2a1d17", apron: "#d0402c", cap: "#f5f2ea", stout: true, moustache: "#2a1d17" },
};

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};

/** front-facing Roman-era character. opts: expr, blink, look, facing, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = O.legs ?? mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol);
    const sandal = O.helmet ? LEATHER : "#5a3b2a";
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const holds = [opts.holdL, opts.holdR];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.5 * u);
    const hk = holds[arms.indexOf(a)]; if (hk) heldProp(p, hk, hx, hy, u);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  // skirt / pteruges below the torso
  if (!dress) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    { const sc = O.skirt ?? O.tunic; p.gradFill(sk, sc, mul(sc, SH_CLOTH), light); p.poly(sk, null, ow * 0.8); }
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
      if (old) for (let i = 0; i < 5; i++) p.ell(tcx + Math.sin(i * 1.7) * 0.7 * T.a, top + (bot - top) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    } else {
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.belt ?? (O.apron ? "#5a3b2a" : "#e2c27a"), 0.05 * HH, 1.2 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
      if (O.tie) p.poly([[tcx - 7 * u, chin + 0.04 * HH], [tcx + 7 * u, chin + 0.04 * HH], [tcx + 5 * u, chin + 0.36 * HH], [tcx, chin + 0.42 * HH], [tcx - 5 * u, chin + 0.36 * HH]], O.tie, 1.8 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front) drawArm(a);
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hair && !helmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  if (O.bun && O.hair) { const bc = O.hair; p.ell(cx, hc - H.b * 1.02, 0.34 * H.a, 0.26 * H.b, bc, ow * 0.8); }
  if (opts.flush) { const f = opts.flush; for (const sd of [-1, 1]) p.ell(cx + 7 * u * facing + sd * 27 * u, hc + 12 * u, 13 * u, 8 * u, `rgba(255,60,40,${(0.45 * f).toFixed(2)})`, 0); p.ell(cx + 7 * u * facing, hc - 6 * u, 36 * u, 30 * u, `rgba(255,70,50,${(0.22 * f).toFixed(2)})`, 0); }
  faceFront(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  if (O.glasses) { const gx = cx + 7 * u * facing; for (const sd of [-1, 1]) p.ell(gx + sd * 13 * u, hc, 11 * u, 10 * u, "rgba(255,255,255,0.18)", 2.4 * u); p.stroke([[gx - 3 * u, hc - 2 * u], [gx + 3 * u, hc - 2 * u]], 2.2 * u); }
  if (opts.sweat) { const sw = opts.sweat; p.ell(cx + 44 * u, hc - 28 * u + sw * 24 * u, 4 * u, 6.5 * u, "#9fd4ff", 2 * u); p.ell(cx - 38 * u, hc - 36 * u + sw * 18 * u, 3.4 * u, 5.5 * u, "#9fd4ff", 2 * u); }
  if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, hc - 20 * u, 11 * u, 5 * u, O.brows, 2 * u);
  if (O.beard) { // re-draw the mouth over the beard for open mouths
    if (expr === "shock" || expr === "snore") p.ell(cx + 8 * u * facing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
};

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };


/** small props held in a hand (hx,hy = hand), also drawn big as cards */
export const heldProp = (p, kind, hx, hy, u) => {
  switch (kind) {
    case "clip": { const x0 = hx - 24 * u, y0 = hy - 62 * u; p.poly(rrect(x0, y0, x0 + 48 * u, y0 + 62 * u, 3 * u), "#a8723c", 2.2 * u); p.poly(rrect(x0 + 5 * u, y0 + 9 * u, x0 + 43 * u, y0 + 58 * u, 1 * u), "#ffffff", 1.4 * u);
      for (let i = 0; i < 4; i++) p.stroke([[x0 + 10 * u, y0 + (18 + i * 9) * u], [x0 + 38 * u, y0 + (18 + i * 9) * u]], 1.4 * u, "#8aa0c8"); p.poly(rrect(x0 + 16 * u, y0 + 3 * u, x0 + 32 * u, y0 + 12 * u, 2 * u), "#c9ced4", 1.6 * u); break; }
    case "watch": p.ell(hx, hy - 20 * u, 16 * u, 16 * u, "#ffffff", 2.4 * u); p.ell(hx, hy - 20 * u, 12 * u, 12 * u, "#eef3f8", 1.2 * u); p.stroke([[hx, hy - 20 * u], [hx + 6 * u, hy - 28 * u]], 1.8 * u); p.poly(rrect(hx - 4 * u, hy - 42 * u, hx + 4 * u, hy - 35 * u, 1 * u), "#c9ced4", 1.6 * u); break;
    case "cup": { const x = hx, y = hy; p.poly([[x - 15 * u, y - 52 * u], [x + 15 * u, y - 52 * u], [x + 11 * u, y - 2 * u], [x - 11 * u, y - 2 * u]], "#d8832a", 2.4 * u); p.poly([[x - 15 * u, y - 52 * u], [x + 15 * u, y - 52 * u], [x + 14 * u, y - 44 * u], [x - 14 * u, y - 44 * u]], "rgba(255,255,255,0.55)", 0);
      for (const [dx, dy] of [[-5, -30], [4, -22], [-2, -14]]) p.poly(rrect(x + (dx - 5) * u, y + (dy - 5) * u, x + (dx + 5) * u, y + (dy + 5) * u, 1.5 * u), "rgba(255,255,255,0.75)", 1 * u); p.stroke([[x + 4 * u, y - 52 * u], [x + 12 * u, y - 70 * u]], 3 * u, "#e04848"); break; }
    case "bowl": { const x = hx, y = hy - 6 * u; p.ell(x, y - 20 * u, 26 * u, 9 * u, "#c98a4a", 2 * u); for (const [dx, dy] of [[-12, -26], [2, -30], [14, -24], [-2, -22]]) p.ell(x + dx * u, y + dy * u, 8 * u, 8 * u, "#8a5a3a", 1.8 * u);
      p.poly([[x - 28 * u, y - 20 * u], [x + 28 * u, y - 20 * u], [x + 20 * u, y + 2 * u], [x - 20 * u, y + 2 * u]], "#f4f6f8", 2.4 * u); p.stroke([[x - 24 * u, y - 14 * u], [x + 24 * u, y - 14 * u]], 3 * u, "#3a66b8"); break; }
    case "noodle": { const x = hx, y = hy - 6 * u; for (let i = 0; i < 6; i++) p.stroke([[x - 20 * u + i * 8 * u, y - 18 * u], [x - 14 * u + i * 8 * u, y - 36 * u], [x - 22 * u + i * 8 * u, y - 44 * u]], 3.4 * u, "#f0cc4a");
      p.ell(x - 8 * u, y - 24 * u, 7 * u, 6 * u, "#7a4a2a", 1.8 * u); p.ell(x + 10 * u, y - 22 * u, 6 * u, 5 * u, "#4a9a4a", 1.8 * u);
      p.poly([[x - 28 * u, y - 18 * u], [x + 28 * u, y - 18 * u], [x + 20 * u, y + 2 * u], [x - 20 * u, y + 2 * u]], "#f4f6f8", 2.4 * u); p.stroke([[x - 24 * u, y - 12 * u], [x + 24 * u, y - 12 * u]], 3 * u, "#d0402c"); break; }
    case "fritter": { const x = hx, y = hy; p.poly([[x - 20 * u, y - 36 * u], [x + 20 * u, y - 36 * u], [x + 12 * u, y + 0 * u], [x - 12 * u, y + 0 * u]], "#efe2bd", 2 * u); for (const [dx, dy] of [[-10, -42], [4, -46], [14, -40]]) p.ell(x + dx * u, y + dy * u, 11 * u, 9 * u, "#e0a032", 2 * u); p.ell(x - 2 * u, y - 38 * u, 5 * u, 3 * u, "#f6d070", 0); break; }
    case "remote": p.poly(rrect(hx - 9 * u, hy - 34 * u, hx + 9 * u, hy - 2 * u, 3 * u), "#2a2e36", 2 * u); p.dot(hx, hy - 24 * u, 3 * u, "#e04848"); break;
    case "paper": p.poly(rrect(hx - 22 * u, hy - 56 * u, hx + 22 * u, hy - 2 * u, 1 * u), "#ffffff", 2 * u); for (let i = 0; i < 4; i++) p.stroke([[hx - 14 * u, hy - (44 - i * 9) * u], [hx + 14 * u, hy - (44 - i * 9) * u]], 1.4 * u, "#8aa0c8"); break;
  }
};
export const propCard = (p, kind, k = 1) => { p.g.save(); p.g.translate(0, 120); heldProp(p, kind, 300, 560, 6.2 * k); p.g.restore(); };
/** exclamation / question / spark marks */
export const fxMark = (p, ch, col = "#e84a3a") => { const g = p.g; g.save(); g.font = "900 300px Arial Black, Arial"; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 36; g.strokeStyle = INK; g.strokeText(ch, 300, 560); g.fillStyle = col; g.fillText(ch, 300, 560); g.restore(); };
/** rising steam / anger puffs from the head */
export const fxSteam = (p, t) => { for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1, x = 300 + (i - 1) * 90 + Math.sin(k * 7 + i) * 18, y = 760 - k * 380, r = (26 + 34 * k); p.ell(x, y, r, r * 0.85, `rgba(245,245,245,${(0.95 * (1 - k)).toFixed(2)})`, 0); } };
/** teardrops of laughter / sweat flying out */
export const fxTears = (p, t) => { for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const k = (t + i * 0.5) % 1; p.ell(300 + s * (60 + 120 * k), 520 - 60 * k + 220 * k * k, 14, 22, "#9fd4ff", 6); } };
/** shout lines */
export const fxShout = (p, t) => { const g = p.g; g.save(); g.lineCap = "round"; for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.2, r0 = 190 + 20 * t, r1 = r0 + 90 + 40 * t; p.stroke([[300 + Math.cos(a) * r0, 520 + Math.sin(a) * r0 * 1.2], [300 + Math.cos(a) * r1, 520 + Math.sin(a) * r1 * 1.2]], 14, INK); p.stroke([[300 + Math.cos(a) * r0, 520 + Math.sin(a) * r0 * 1.2], [300 + Math.cos(a) * r1, 520 + Math.sin(a) * r1 * 1.2]], 7, "#ffe14a"); } g.restore(); };
/** floating numbers while counting */
export const fxNum = (p, n) => { const g = p.g; g.save(); g.font = "900 260px Arial Black, Arial"; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 30; g.strokeStyle = INK; g.strokeText(String(n), 300, 600); g.fillStyle = "#fff6b0"; g.fillText(String(n), 300, 600); g.restore(); };
/** drool drop */
export const fxSweat = (p, t) => { p.ell(300, 400 + 220 * t, 36, 58, "rgba(159,212,255,0.95)", 10); };
