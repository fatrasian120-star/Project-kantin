// Painted textures for the school world (flat colour, dark seams, same style as paint.js)
import { rng } from './paint.js';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
const INK = '#241726';

/** courtyard / floor tiles: 4x4 tiles per canvas */
export function tiles(seed = 1, hue = 38, sat = 16, lig = 78) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#6e6458'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const L = lig - 4 + r() * 8; g.fillStyle = hsl(hue + r() * 6, sat, L); g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122);
    g.fillStyle = hsl(hue, sat, L + 6, .6); g.fillRect(i * 128 + 6, j * 128 + 5, 110, 5);
    for (let k = 0; k < 5; k++) { g.fillStyle = hsl(hue, sat, L - 8, .35); g.beginPath(); g.ellipse(i * 128 + r() * 128, j * 128 + r() * 128, 2 + r() * 8, 1 + r() * 4, 0, 0, 7); g.fill(); }
  }
  return c;
}
/** wooden parquet for the classroom */
export function parquet(seed = 3) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#4a3322'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {
    const x = i * 64, y = j * 128 + (i % 2) * 64, L = 52 + r() * 8; g.fillStyle = hsl(30, 48, L); g.fillRect(x + 2, y + 2, 60, 124);
    for (let k = 0; k < 5; k++) { g.strokeStyle = hsl(28, 45, L - 10, .5); g.lineWidth = 1.5; g.beginPath(); const xx = x + 8 + r() * 48; g.moveTo(xx, y + 4); g.lineTo(xx + (r() - .5) * 6, y + 124); g.stroke(); }
  }
  return c;
}
/** painted wall with a darker skirting band */
export function wall(seed = 5, hue = 48, lig = 84, band = '#3f8a7a') {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = hsl(hue, 55, lig); g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 30; i++) { g.fillStyle = hsl(hue, 40, lig - 4 - r() * 6, .45); g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 6 + r() * 16, 0, 0, 7); g.fill(); }
  g.fillStyle = band; g.fillRect(0, 196, 256, 60); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 194, 256, 4);
  return c;
}
/** red / white striped awning cloth */
export function awning(c1 = '#d0342c', c2 = '#fbf1de') {
  const [c, g] = cv(256, 128);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? c2 : c1; g.fillRect(i * 32, 0, 32, 128); }
  g.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 3, 128);
  return c;
}
/** wooden sign with text (diegetic: must read correctly) */
export function sign(text, bg = '#f3d36b', fg = '#7a2418', w = 512, h = 192, size = 96) {
  const [c, g] = cv(w, h);
  g.fillStyle = INK; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(10, 10, w - 20, h - 20);
  g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(22, 22, w - 44, h - 44);
  g.fillStyle = fg; g.font = `900 ${size}px Arial Black, DejaVu Sans, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 + 6);
  return c;
}
/** school flag */
export function flag() { const [c, g] = cv(128, 85); g.fillStyle = '#d4262b'; g.fillRect(0, 0, 128, 43); g.fillStyle = '#ffffff'; g.fillRect(0, 43, 128, 42); return c; }
/** cloth sheet for the roof tin */
export function tin(seed = 9) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#c9553a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#b7452e' : '#d96446'; g.fillRect(i * 16, 0, 16, 256); }
  g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 16; i++) g.fillRect(i * 16, 0, 2, 256);
  for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(255,230,200,.18)'; g.fillRect(r() * 256, r() * 256, 4, 20 + r() * 40); }
  return c;
}
/** whiteboard: title + notes. concl=true adds the big conclusion line */
export function board(concl = false) {
  const [c, g] = cv(1024, 384);
  g.fillStyle = '#f7f9fb'; g.fillRect(0, 0, 1024, 384);
  const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(180,195,210,.35)'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 384);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#1f4fa8'; g.font = '900 64px Arial Black, DejaVu Sans, sans-serif'; g.fillText('HASIL PENGAMATAN', 512, 62);
  g.strokeStyle = '#1f4fa8'; g.lineWidth = 6; g.beginPath(); g.moveTo(190, 104); g.lineTo(834, 104); g.stroke();
  // little queue diagram (stick figures in a line + stall)
  g.strokeStyle = '#2a2a2a'; g.lineWidth = 5; g.fillStyle = '#f7f9fb';
  for (let i = 0; i < 7; i++) { const x = 140 + i * 90; g.beginPath(); g.arc(x, 170, 17, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x, 187); g.lineTo(x, 240); g.moveTo(x - 20, 205); g.lineTo(x + 20, 205); g.stroke(); }
  g.fillStyle = '#c4452c'; g.fillRect(790, 150, 120, 100); g.strokeStyle = '#2a2a2a'; g.strokeRect(790, 150, 120, 100);
  g.fillStyle = '#d02a2a'; g.font = '700 42px Arial, DejaVu Sans, sans-serif'; g.fillText('→', 760, 215);
  if (concl) {
    g.fillStyle = '#d02a2a'; g.font = '900 52px Arial Black, DejaVu Sans, sans-serif'; g.fillText('PENYEBAB: SISWA MENYEROBOT!', 512, 318);
    g.strokeStyle = '#d02a2a'; g.lineWidth = 7; g.beginPath(); g.moveTo(80, 356); g.lineTo(940, 352); g.stroke();
  } else { g.fillStyle = '#555'; g.font = '700 40px Arial, DejaVu Sans, sans-serif'; g.fillText('Antrean kantin: Selasa, 12.00', 512, 318); }
  return c;
}
/** assignment sheet held by the teacher in the hook */
export function paper() {
  const [c, g] = cv(300, 400);
  g.fillStyle = '#fffdf5'; g.fillRect(0, 0, 300, 400); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, 292, 392);
  g.fillStyle = '#c0392b'; g.font = '900 44px Arial Black, DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.fillText('TUGAS', 150, 62);
  g.fillStyle = '#222'; g.font = '700 30px Arial, DejaVu Sans, sans-serif'; g.fillText('Amati', 150, 132); g.fillText('antrean', 150, 172); g.fillText('kantin!', 150, 212);
  g.strokeStyle = '#999'; g.lineWidth = 4; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(40, 260 + i * 34); g.lineTo(260, 260 + i * 34); g.stroke(); }
  return c;
}
/** soft glow disc */
export function glow(col = '255,240,200') {
  const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${col},.9)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c;
}
/** red hand-drawn marker ellipse */
export function marker() {
  const [c, g] = cv(256, 256); g.strokeStyle = '#e0261f'; g.lineWidth = 14; g.lineCap = 'round';
  g.beginPath(); for (let i = 0; i <= 44; i++) { const a = -2.2 + i / 44 * 6.9, rr = 1 + 0.04 * Math.sin(i * 0.9); const x = 128 + Math.cos(a) * 108 * rr, y = 128 + Math.sin(a) * 112 * rr; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
  return c;
}
/** window with sky and mullions */
export function windowTex() {
  const [c, g] = cv(256, 192); const gr = g.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, '#6fb0ee'); gr.addColorStop(1, '#d9eefc'); g.fillStyle = gr; g.fillRect(0, 0, 256, 192);
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(70, 70, 40, 16, 0, 0, 7); g.ellipse(100, 62, 30, 14, 0, 0, 7); g.ellipse(190, 120, 36, 13, 0, 0, 7); g.fill();
  g.strokeStyle = '#f2efe6'; g.lineWidth = 12; g.strokeRect(6, 6, 244, 180); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 192); g.moveTo(0, 96); g.lineTo(256, 96); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(0, 0, 256, 192);
  return c;
}
