import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import * as P2 from './paint2.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });
// helmet
const helmetIn = P.tex(P.helmetInside()); helmetIn.wrapS = helmetIn.wrapT = THREE.ClampToEdgeWrapping;
M.helmIn = new THREE.MeshToonMaterial({ gradientMap: grad, map: helmetIn, side: THREE.BackSide });
M.helmOut = toon({ color: '#8f8a7e' });

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const canteen = new THREE.Group(); world.add(canteen);
const KX = 200; const room = new THREE.Group(); world.add(room); room.visible = false;
const basic = (map, o = {}) => new THREE.MeshBasicMaterial({ map, fog: true, ...o });
const colM = (c) => toon({ color: c });
const M2 = {
  tile: texM(P2.tiles(1), 40, 40), tileBlue: texM(P2.tiles(2, 200, 18, 80), 40, 40), wallC: texM(P2.wall(5, 44, 86, '#d9a441'), 1, 1), wallS: texM(P2.wall(6, 190, 88, '#3b7fb0'), 1, 1),
  tin: texM(P2.tin(), 1, 1), parquet: texM(P2.parquet(), 3, 2.5), awnR: texM(P2.awning('#d0342c', '#fbf1de'), 1, 1), awnG: texM(P2.awning('#2f8a4a', '#fbf1de'), 1, 1),
  awnB: texM(P2.awning('#2f66c4', '#fbf1de'), 1, 1), awnY: texM(P2.awning('#e0a020', '#fbf1de'), 1, 1),
  wood: colM('#b07a44'), woodD: colM('#7a5232'), top: colM('#f0e2c0'), steel: colM('#b9c0c8'), gold: colM('#e2a030'), goldL: colM('#f2c860'), white: colM('#f4f2ec'),
  amber: colM('#d8832a'), cream: colM('#f3e9d0'), green: colM('#4f9a46'), leaf: colM('#5fae4a'), leaf2: colM('#4a9a3c'), trunk: colM('#6a4a32'), wallPale: colM('#efe4c8'),
  ceil: colM('#f6f3ea'), desk: colM('#d9b57c'), deskLeg: colM('#6b6f78'), chair: colM('#3f7fb8'), grey: colM('#8a8f98'), black: colM('#24262c'),
};
// ground
const ground = add(new THREE.PlaneGeometry(180, 180), M2.tile, 0, 0, 0, canteen, { cast: false }); ground.rotation.x = -Math.PI / 2;
const lawn = add(new THREE.PlaneGeometry(180, 60), M.grass.clone(), 0, 0.02, -44, canteen, { cast: false }); lawn.rotation.x = -Math.PI / 2; lawn.material.map = P.tex(P.grass(6), 30, 10);
// canteen back wall + roof
add(tbox(34, 3.8, 0.4, 2), M.plaster2, 0, 1.9, -6.7, canteen);
const roofSlab = add(tbox(34, 0.16, 4.6, 2), M2.tin, 0, 3.72, -4.55, canteen); roofSlab.rotation.x = 0.17;
add(tbox(34, 0.5, 0.18, 2), M2.tin, 0, 3.4, -2.3, canteen);
for (const x of [-14, -10, -6, -2.1, 2.1, 6, 10, 14]) add(new THREE.CylinderGeometry(0.08, 0.08, 3.4, 8), M2.woodD, x, 1.7, -2.4, canteen);
const bigSign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.78), basic(P.tex(P2.sign('KANTIN SEKOLAH', '#fff0b8', '#2f66c4', 768, 144, 84)), {})); bigSign.position.set(0, 3.05, -2.2); canteen.add(bigSign);
const stalls = [[-4, 'ES TEH', '#bfe8f0', '#1d5a78', M2.awnB], [0, 'GORENGAN', '#ffe08a', '#8a3a10', M2.awnR], [4, 'BAKSO', '#f4d4c0', '#7a2418', M2.awnG], [8, 'MI AYAM', '#fff0b0', '#a0341c', M2.awnY], [-8, 'NASI UDUK', '#e0f0c8', '#2f6a2a', M2.awnG], [12, 'SOTO', '#ffe0c0', '#8a3a10', M2.awnB]];
const stallTop = (x, mat, wd = 3.4) => {};
for (const [x, name, bg, fg, awn] of stalls) {
  add(tbox(3.4, 1.0, 0.9, 1.2), M2.wood, x, 0.5, -5.45, canteen);
  add(tbox(3.6, 0.08, 1.05, 1), M2.top, x, 1.04, -5.45, canteen);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.9), basic(P.tex(P2.sign(name, bg, fg, 512, 192, name.length > 7 ? 60 : 96)))); sg.position.set(x, 2.55, -6.45); canteen.add(sg);
  const aw = add(tbox(3.8, 0.06, 1.7, 1.8), awn, x, 2.38, -4.6, canteen); aw.rotation.x = 0.28; aw.userData.sc = 1;
  // stall dressing
  if (name === 'ES TEH') { for (let i = 0; i < 2; i++) add(new THREE.CylinderGeometry(0.2, 0.2, 0.46, 12), M2.amber, x - 0.9 + i * 0.55, 1.31, -5.7, canteen); for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.07, 0.055, 0.14, 8), M2.white, x + 0.2 + i * 0.22, 1.15, -5.25, canteen); }
  if (name === 'BAKSO') { add(new THREE.CylinderGeometry(0.36, 0.34, 0.5, 14), M2.steel, x - 0.8, 1.33, -5.7, canteen); for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.12, 0.08, 0.08, 10), M2.white, x + 0.3 + i * 0.3, 1.12, -5.25, canteen); }
  if (name === 'MI AYAM') { add(new THREE.CylinderGeometry(0.3, 0.3, 0.4, 14), M2.steel, x - 0.9, 1.3, -5.7, canteen); for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.12, 0.08, 0.08, 10), M2.white, x + 0.2 + i * 0.3, 1.12, -5.25, canteen); }
  if (name === 'NASI UDUK' || name === 'SOTO') for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.22, 0.22, 0.3, 12), M2.steel, x - 0.9 + i * 0.6, 1.23, -5.7, canteen);
}
// gorengan: tray of fritters + wok
const fritters = [];
{ const gx = 0; add(tbox(1.5, 0.06, 0.7, 1), M2.steel, gx - 0.75, 1.1, -5.15, canteen);
  const r = P.rng(5);
  for (let i = 0; i < 16; i++) { const m = add(new THREE.SphereGeometry(0.11, 10, 8), i % 3 ? M2.gold : M2.goldL, gx - 1.3 + (i % 6) * 0.17 + r() * 0.03, 1.17 + Math.floor(i / 6) * 0.07, -5.0 - (i % 3) * 0.14, canteen); m.scale.set(1.1, 0.65, 1); fritters.push(m); }
  const wok = add(new THREE.SphereGeometry(0.46, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.iron, gx + 0.75, 1.32, -5.75, canteen); wok.rotation.x = Math.PI; wok.position.y = 1.56;
  add(new THREE.CylinderGeometry(0.4, 0.4, 0.03, 18), M2.gold, gx + 0.75, 1.4, -5.75, canteen);
  for (let i = 0; i < 5; i++) { const m = add(new THREE.SphereGeometry(0.09, 10, 8), M2.goldL, gx + 0.6 + (i % 3) * 0.16, 1.45, -5.85 + (i % 2) * 0.14, canteen); m.scale.set(1.1, 0.6, 1); }
}
// tables / benches
for (const [x, z, rot] of [[-9, 3.5, 0], [9.5, 3.8, 0]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; canteen.add(g); add(tbox(2.2, 0.08, 0.9, 1), M2.top, 0, 0.76, 0, g); add(tbox(0.12, 0.76, 0.8, 1), M2.woodD, -0.9, 0.38, 0, g); add(tbox(0.12, 0.76, 0.8, 1), M2.woodD, 0.9, 0.38, 0, g); for (const s of [-1, 1]) { add(tbox(2.2, 0.06, 0.32, 1), M2.wood, 0, 0.44, s * 0.8, g); } add(new THREE.CylinderGeometry(0.12, 0.09, 0.1, 10), M2.white, -0.4, 0.85, 0.1, g); }
// school building (far)
{ const g = new THREE.Group(); g.position.set(0, 0, -40); canteen.add(g);
  add(tbox(78, 10, 12, 3), M.plaster, 0, 5, 0, g); const rf = add(tbox(80, 0.6, 15, 3), M2.tin, 0, 10.4, 1, g); rf.rotation.x = 0.1;
  for (let i = -8; i <= 8; i++) { if (Math.abs(i) < 2) continue; for (const y of [3, 7]) add(box(2.0, 1.8, 0.12), M.window, i * 4.4, y, 6.05, g, { cast: false }); }
  add(tbox(8, 6.4, 0.4, 3), M.plaster2, 0, 3.2, 6.1, g); add(box(2.6, 3.6, 0.2), M.door, 0, 1.8, 6.35, g, { cast: false });
  const bs = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.6), basic(P.tex(P2.sign('SEKOLAH CERIA', '#ffffff', '#c8222b', 1024, 192, 120)))); bs.position.set(0, 8.3, 6.2); g.add(bs); }
// flag pole
{ add(new THREE.CylinderGeometry(0.09, 0.12, 14, 8), M.iron, 16, 7, -22, canteen); const fl = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.3, 8, 4), basic(P.tex(P2.flag()), { side: THREE.DoubleSide })); fl.position.set(17.7, 12.6, -22); canteen.add(fl); fl.userData.flag = fl.geometry.attributes.position.array.slice(); window.__flag = fl; }
// trees + hedges
const treeAt = (x, z, h = 5) => { add(new THREE.CylinderGeometry(0.22, 0.32, h, 8), M2.trunk, x, h / 2, z, canteen); const c1 = add(new THREE.SphereGeometry(2.1, 12, 10), M2.leaf, x, h + 1.1, z, canteen); c1.scale.set(1, 0.9, 1); const c2 = add(new THREE.SphereGeometry(1.5, 12, 10), M2.leaf2, x + 1.1, h + 0.5, z + 0.5, canteen); };
{ const r = P.rng(21); for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1; treeAt(side * (13 + r() * 14), -10 + r() * 14, 4 + r() * 2); } for (let i = 0; i < 10; i++) treeAt((r() - 0.5) * 70, -22 - r() * 6, 5 + r() * 2); }
for (let i = 0; i < 18; i++) { const b = add(new THREE.SphereGeometry(0.8, 10, 8), M2.leaf, -17 + i * 2, 0.5, -8.2, canteen); b.scale.set(1.3, 0.8, 1); }
// clouds: painted billboards far away (no fog, no ink)
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 120 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- classroom ----------
const R_ = (g) => g; // readability
{
  const fl = add(new THREE.PlaneGeometry(12, 10), M2.parquet, KX, 0, 0, room, { cast: false }); fl.rotation.x = -Math.PI / 2;
  const ce = add(new THREE.PlaneGeometry(12, 10), M2.ceil, KX, 3.4, 0, room, { cast: false }); ce.rotation.x = Math.PI / 2;
  const wl = (w, x, z, ry, mat) => { const m = add(new THREE.PlaneGeometry(w, 3.4), mat, x, 1.7, z, room, { cast: false }); m.rotation.y = ry; return m; };
  wl(10, KX - 6, 0, Math.PI / 2, texM(P2.wall(5, 48, 86, '#3f8a7a'), 1, 1)); wl(10, KX + 6, 0, -Math.PI / 2, texM(P2.wall(5, 48, 86, '#3f8a7a'), 1, 1));
  wl(12, KX, -5, 0, texM(P2.wall(7, 44, 86, '#3f8a7a'), 1, 1)); wl(12, KX, 5, Math.PI, texM(P2.wall(7, 44, 86, '#3f8a7a'), 1, 1));
  for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.5), new THREE.MeshBasicMaterial({ map: P.tex(P2.windowTex()) })); w.position.set(KX - 3.8 + i * 3.0, 1.95, -4.97); room.add(w); }
  for (let i = 0; i < 3; i++) add(box(1.1, 0.1, 0.12), M2.white, KX - 3.2 + i * 3.0, 3.36, 0, room, { cast: false }).material = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  // board wall: whiteboard + screen
  const bdT = [P.tex(P2.board(false)), P.tex(P2.board(true))]; bdT.forEach((t) => { t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; });
  window.__boardMat = new THREE.MeshBasicMaterial({ map: bdT[0] }); window.__bdT = bdT;
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(4.7, 1.62), window.__boardMat); bd.position.set(KX + 5.88, 1.72, -1.7); bd.rotation.y = -Math.PI / 2; room.add(bd);
  // projector screen
  add(tbox(0.18, 0.18, 3.7, 1), M2.black, KX + 5.88, 3.2, 2.9, room, { cast: false });
  const offC = document.createElement('canvas'); offC.width = 64; offC.height = 48; { const g = offC.getContext('2d'); g.fillStyle = '#e9edf0'; g.fillRect(0, 0, 64, 48); }
  window.__scrT = [P.tex(offC)];
  window.__SCR = { cx: KX + 5.86, cz: 2.9, cy: 1.95, w: 3.3, h: 2.475 };
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.475), new THREE.MeshBasicMaterial({ map: window.__scrT[0] })); scr.position.set(window.__SCR.cx, window.__SCR.cy, window.__SCR.cz); scr.rotation.y = -Math.PI / 2; room.add(scr); window.__scr = scr;
  // clock, bulletin board
  const clk = add(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 20), M2.white, KX - 5.95, 2.7, 0, room, { cast: false }); clk.rotation.z = Math.PI / 2;
  const clkF = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshBasicMaterial({ map: P.tex((() => { const [c, g] = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; return [c, c.getContext('2d')]; })(); g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 6; g.stroke(); g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 24); g.moveTo(64, 64); g.lineTo(92, 76); g.stroke(); return c; })()) })); clkF.position.set(KX - 5.9, 2.7, 0); clkF.rotation.y = Math.PI / 2; room.add(clkF);
  const cols = ['#e86a5a', '#f2c24a', '#5aa0e8', '#6ac07a'];
  for (let i = 0; i < 4; i++) { const m = add(box(0.02, 0.6, 0.45), toon({ color: cols[i] }), KX - 5.93, 1.9 + (i % 2) * 0.7, -2.6 + Math.floor(i / 2) * 0.6 - 1.2, room, { cast: false }); }
  // desks + chairs (3 rows x 4 columns), students face +x
  for (const xr of [-4.6, -3.0, -1.4]) for (const zc of [-3.3, -1.1, 1.1, 3.3]) {
    add(tbox(0.62, 0.07, 1.1, 1), M2.desk, KX + xr, 0.76, zc, room); add(tbox(0.5, 0.5, 0.06, 1), M2.deskLeg, KX + xr, 0.38, zc - 0.5, room); add(tbox(0.5, 0.5, 0.06, 1), M2.deskLeg, KX + xr, 0.38, zc + 0.5, room);
    add(tbox(0.42, 0.06, 0.45, 1), M2.chair, KX + xr - 0.7, 0.44, zc, room); add(tbox(0.06, 0.45, 0.45, 1), M2.chair, KX + xr - 0.92, 0.7, zc, room);
  }
  // teacher desk + laptop
  add(tbox(0.8, 0.08, 1.6, 1), M2.desk, KX + 4.3, 0.76, -4.0, room); add(tbox(0.7, 0.72, 1.5, 1), M2.woodD, KX + 4.3, 0.37, -4.0, room); add(tbox(0.3, 0.02, 0.4, 1), M2.grey, KX + 4.3, 0.82, -4.0, room);
}

// ---------- extra detail ----------
{
  const lab = (text, bg, fg, w, h, x, y, z, ry, g, size = 70, cw = 512, ch = 192) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic(P.tex(P2.sign(text, bg, fg, cw, ch, size)))); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  // price plates on the counters
  [[-4, 'Rp 2.000', '#bfe8f0', '#1d5a78'], [0, 'Rp 1.000', '#ffe08a', '#8a3a10'], [4, 'Rp 8.000', '#f4d4c0', '#7a2418'], [8, 'Rp 9.000', '#fff0b0', '#a0341c']].forEach(([x, t, bg, fg]) => lab(t, bg, fg, 1.1, 0.34, x, 0.62, -4.96, 0, canteen, 64));
  // bunting along the roof edge
  { const cols = ['#e84a3a', '#f2c24a', '#4a9ae8', '#5ac07a', '#f08ab0']; for (let i = 0; i < 44; i++) { const x = -15 + i * 0.7, y = 3.05 - 0.12 * Math.sin((i % 11) / 11 * Math.PI); const c = add(new THREE.ConeGeometry(0.17, 0.36, 3), toon({ color: cols[i % 5] }), x, y - 0.2, -2.0, canteen, { cast: false }); c.rotation.z = Math.PI; c.rotation.y = Math.PI / 2; } }
  // plants, bins, school bags
  for (const x of [-2.9, 2.9, -6.9, 6.9]) { add(new THREE.CylinderGeometry(0.26, 0.2, 0.4, 10), toon({ color: '#c0623a' }), x, 0.2, -2.1, canteen); const pl = add(new THREE.SphereGeometry(0.4, 10, 8), M2.leaf, x, 0.72, -2.1, canteen); pl.scale.y = 1.1; }
  for (const x of [-6, 10.6]) { add(new THREE.CylinderGeometry(0.28, 0.24, 0.7, 12), toon({ color: '#3a8a52' }), x, 0.35, -3.0, canteen); add(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 12), toon({ color: '#2a6a3c' }), x, 0.72, -3.0, canteen); }
  [[-9.6, 4.3, '#e04848'], [-8.6, 4.3, '#4a7ae0'], [9.0, 4.4, '#e0a020'], [10.0, 4.3, '#3aa05a']].forEach(([x, z, c]) => { const b = add(box(0.4, 0.5, 0.2), toon({ color: c }), x, 0.58, z, canteen); b.rotation.y = 0.3; });
  // menu boards (chalk) next to the stalls
  lab('MENU HARI INI', '#2f3a34', '#f4f1e6', 1.5, 0.56, -2.0, 1.55, -6.55, 0, canteen, 44, 512, 192);
  // fence + bicycles line at the far side
  for (let i = 0; i < 30; i++) add(box(0.08, 1.0, 0.08), M2.woodD, -26 + i * 1.8, 0.5, 9.5 - 0.0, canteen, { cast: false });
  add(box(54, 0.07, 0.07), M2.woodD, 0, 0.85, 9.5, canteen, { cast: false });
  // classroom extras
  const rl = (text, bg, fg, w, h, x, y, z, ry, size = 60, cw = 512, ch = 192) => lab(text, bg, fg, w, h, x, y, z, ry, room, size, cw, ch);
  rl('KELAS 5 SD CERIA', '#fff3c4', '#2f66c4', 2.6, 0.46, KX - 5.94, 3.05, 0.0, Math.PI / 2, 50, 768, 144);
  rl('A B C D E F', '#ffe08a', '#c8222b', 1.5, 0.6, KX - 5.94, 1.9, -2.7, Math.PI / 2, 66);
  { const mc = document.createElement('canvas'); mc.width = 512; mc.height = 320; const g = mc.getContext('2d'); g.fillStyle = '#7fc4f0'; g.fillRect(0, 0, 512, 320); g.fillStyle = '#6cc070'; for (const [x, y, w, h] of [[60, 80, 150, 110], [250, 60, 110, 80], [300, 160, 130, 110], [120, 210, 70, 70], [400, 70, 80, 60]]) { g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0.3, 0, 7); g.fill(); } g.strokeStyle = '#241726'; g.lineWidth = 12; g.strokeRect(0, 0, 512, 320);
    const mp = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.2), basic(P.tex(mc))); mp.position.set(KX - 5.94, 1.9, 2.6); mp.rotation.y = Math.PI / 2; room.add(mp); }
  { const fc = document.createElement('canvas'); fc.width = 128; fc.height = 85; const g = fc.getContext('2d'); g.fillStyle = '#d4262b'; g.fillRect(0, 0, 128, 43); g.fillStyle = '#fff'; g.fillRect(0, 43, 128, 42); const fm = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), basic(P.tex(fc))); fm.position.set(KX + 5.9, 2.35, 4.55); fm.rotation.y = -Math.PI / 2; room.add(fm); add(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 6), M2.grey, KX + 5.9, 2.9, 4.0, room, { cast: false }).rotation.x = Math.PI / 2; }
  // bookshelf with colourful books, plants, water dispenser
  add(tbox(2.6, 1.9, 0.45, 1), M2.woodD, KX - 2.0, 0.95, 4.72, room);
  { const bc = ['#e84a3a', '#f2c24a', '#4a9ae8', '#5ac07a', '#f08ab0', '#8a5ae0']; for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) add(box(0.14, 0.34, 0.3), toon({ color: bc[(i + r) % 6] }), KX - 3.1 + i * 0.2, 0.28 + r * 0.45, 4.52, room, { cast: false }); }
  for (const [x, z] of [[-5.3, 4.3], [-5.3, -4.3], [5.2, 4.4]]) { add(new THREE.CylinderGeometry(0.3, 0.22, 0.5, 10), toon({ color: '#c0623a' }), KX + x, 0.25, z, room); const pl = add(new THREE.SphereGeometry(0.5, 10, 8), M2.leaf, KX + x, 0.95, z, room); pl.scale.y = 1.2; }
  add(tbox(0.5, 1.0, 0.5, 1), toon({ color: '#cfe6f2' }), KX - 5.4, 0.5, -2.0 + 0.0, room); add(new THREE.CylinderGeometry(0.18, 0.18, 0.5, 12), toon({ color: '#6ab8e8' }), KX - 5.4, 1.25, -2.0, room);
  // board trim (thin, never blocks the view)
  for (const [w, h, y, z] of [[4.8, 0.06, 2.56, -1.7], [4.8, 0.06, 0.88, -1.7]]) add(tbox(0.05, h, w, 1), M2.steel, KX + 5.9, y, z, room, { cast: false });
}
// photo shown on the projector (drawn once with the same cast, so the kids in it are the kids in class)
const makePhoto = () => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 768; const g = c.getContext('2d');
  const sk = g.createLinearGradient(0, 0, 0, 330); sk.addColorStop(0, '#7db8f0'); sk.addColorStop(1, '#dff0fb'); g.fillStyle = sk; g.fillRect(0, 0, 1024, 330);
  g.fillStyle = '#f0e4c4'; g.fillRect(0, 150, 1024, 230); g.fillStyle = '#c9553a'; g.fillRect(0, 110, 1024, 50);
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#b7452e' : '#d96446'; g.fillRect(i * 64, 110, 32, 50); }
  g.drawImage(P2.sign('GORENGAN', '#ffe08a', '#8a3a10', 512, 192, 60), 340, 150, 340, 112);
  g.fillStyle = '#b07a44'; g.fillRect(0, 340, 1024, 90); g.fillStyle = '#f0e2c0'; g.fillRect(0, 330, 1024, 16);
  g.fillStyle = '#d7cdb8'; g.fillRect(0, 430, 1024, 340); g.strokeStyle = 'rgba(80,70,60,.5)'; g.lineWidth = 3;
  for (let i = -6; i <= 14; i++) { g.beginPath(); g.moveTo(512 + (i - 4) * 40, 430); g.lineTo(512 + (i - 4) * 160, 768); g.stroke(); } for (let y = 450, d = 22; y < 768; y += d, d *= 1.25) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  const pen = new T.Pen(g);
  const put = (who, o, xc, soles, sc) => { g.save(); g.translate(xc - 300 * sc, soles - 975 * sc); g.scale(sc, sc); T.romanFront(pen, who, o); g.restore(); };
  ['siswa5', 'siswa2', 'siswa1', 'siswa4'].forEach((w, i) => put(w, { expr: 'angry', seed: 50 + i, R: 'cross', L: 'cross', facing: 0 }, 330 + i * 90, 470, 0.2));
  const five = [['kawanB', 'grin', 'cup'], ['kawanA', 'laugh', 'bowl'], ['raka', 'sly', 'noodle'], ['dimas', 'drool', 'fritter'], ['kawanC', 'grin', 'cup']];
  const xs = [312, 412, 512, 612, 712]; window.__photoX = xs;
  five.forEach(([w, ex, hold], i) => put(w, { expr: ex, seed: [21, 12, 3, 8, 33][i], L: 'up', R: 'hip', holdL: hold, tilt: (i - 2) * 3, look: -0.5 }, xs[i], 740, 0.46));
  return c;
};
{ const pc = makePhoto(); window.__photoC = pc; const pt = P.tex(pc); pt.wrapS = pt.wrapT = THREE.ClampToEdgeWrapping; window.__scrT.push(pt); }
// marker rings over the five in the photo
window.__markers = [];
{ const mt = P.tex(P2.marker()); const SC = window.__SCR; for (let i = 0; i < 5; i++) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: mt, transparent: true, depthWrite: false })); m.userData.ndSkip = true; m.renderOrder = 6; m.rotation.y = -Math.PI / 2;
  const u = window.__photoX[i] / 1024, v = 480 / 768; m.position.set(SC.cx - 0.02, SC.cy + SC.h / 2 - v * SC.h, SC.cz - SC.w / 2 + u * SC.w); m.visible = false; room.add(m); window.__markers.push(m); } }

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  canteen.visible = S.env === 'canteen'; room.visible = S.env === 'class';
  for (const c of clouds) c.visible = canteen.visible;
  const fl = window.__flag; if (fl) { const pa = fl.geometry.attributes.position, base = fl.userData.flag; for (let i = 0; i < pa.count; i++) { const x = base[i * 3]; pa.setZ(i, Math.sin(f * 0.2 + x * 2.2) * 0.18 * (x + 1.7) / 3.4); } pa.needsUpdate = true; }
  window.__scr.material.map = window.__scrT[S.screen ? 1 : 0];
  window.__boardMat.map = window.__bdT[S.board ? 1 : 0];
  window.__markers.forEach((m, i) => { const k = S.markers ? S.markers[i] : 0; m.visible = k > 0.001; const sc = 0.95 * k; m.scale.set(sc * 0.42, sc * 0.78, 1); });
  for (const m of fritters) m.position.y += 0;
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}


const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState({ ...W_, env: S.env }, f);
  S.env = S.env;
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
