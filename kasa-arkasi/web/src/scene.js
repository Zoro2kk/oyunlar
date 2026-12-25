// Kafenin eğik açılı görünümü. Oda zemini ve duvarı önbelleğe çizilir, her karede yalnız masalar ve insanlar yenilenir.
const Scene = (() => {
'use strict';
const cv = document.getElementById('tuval'), g = cv.getContext('2d');
const bg = document.createElement('canvas'), b = bg.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let W = 0, H = 0, dpr = 1, u = 30, ox = 0, oy = 0, room = 0, bgKey = '', hot = [], floats = [], ctx = g;
const COLX = 2.3, ROWY = 2.7, WALL = 2.7;
const THEME = [
  { floor: '#4a3f78', floor2: '#443a70', wall: '#3a2f6b', wall2: '#322861', neon: '#b48cff' },
  { floor: '#4b4568', floor2: '#454060', wall: '#38325c', wall2: '#2f2a50', neon: '#ff9ecb' },
  { floor: '#35476b', floor2: '#304163', wall: '#2a3a60', wall2: '#243254', neon: '#3fe3d2' },
  { floor: '#5d3a5e', floor2: '#553456', wall: '#4a2d58', wall2: '#40264d', neon: '#ffcb77' },
  { floor: '#38507a', floor2: '#334a71', wall: '#2e3f72', wall2: '#273664', neon: '#7db4ff' },
  { floor: '#3c5862', floor2: '#36515a', wall: '#2c4658', wall2: '#263d4d', neon: '#3fe3d2' },
  { floor: '#57516f', floor2: '#504a67', wall: '#3b3560', wall2: '#332e55', neon: '#ffcb77' }
];
const TIER = ['#c9bfa5', '#7db4ff', '#3fe3d2', '#b48cff', '#ffcb77'];
const tier = l => TIER[Math.floor(l / 3)];
const dims = r => { const R = Core.ROOMS[r]; return { w: R.cols * COLX + 1.1 + (r === 0 ? 2 : 0), d: R.rows * ROWY + 1.3 }; };
const spot = (r, slot) => { const c = Core.ROOMS[r].cols; return { x: 1 + (slot % c) * COLX, y: 0.7 + Math.floor(slot / c) * ROWY }; };
const P = (x, y, z = 0) => [ox + (x - y) * u * 0.866, oy + (x + y) * u * 0.5 - z * u];
const shades = new Map();
function shade(hex, k) {
  const key = hex + k; let v = shades.get(key);
  if (!v) { const n = parseInt(hex.slice(1), 16), f = c => Math.min(255, Math.round(c * k)); v = `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; shades.set(key, v); }
  return v;
}
function poly(pts, fill, stroke) {
  ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
}
function box(x, y, z, w, d, h, c) {
  poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], shade(c, 1.12));
  poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], shade(c, 0.82));
  poly([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], shade(c, 0.6));
}
const onBack = (x1, x2, z1, z2) => [P(x1, 0, z1), P(x2, 0, z1), P(x2, 0, z2), P(x1, 0, z2)]; // y=0 duvarı
const onLeft = (y1, y2, z1, z2) => [P(0, y1, z1), P(0, y2, z1), P(0, y2, z2), P(0, y1, z2)]; // x=0 duvarı
function line(p, q, color, w, glow) {
  if (glow) { ctx.strokeStyle = color; ctx.globalAlpha = 0.22; ctx.lineWidth = w * 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.stroke(); ctx.globalAlpha = 1; }
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.stroke();
}

function resize() {
  const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
  W = r.width; H = r.height; cv.width = bg.width = Math.max(1, Math.round(W * dpr)); cv.height = bg.height = Math.max(1, Math.round(H * dpr)); bgKey = '';
}
function fit() {
  const { w, d } = dims(room), small = W < 620, top = small || H < 400 ? 104 : 24, bottom = small ? 52 : 46;
  const left = small ? 6 : 24, right = small ? 6 : 24;
  u = Math.min((W - left - right) / ((w + d) * 0.866), (H - top - bottom) / ((w + d) * 0.5 + WALL), 74);
  ox = left + (W - left - right) / 2 - (w - d) * 0.433 * u;
  oy = top + (H - top - bottom - ((w + d) * 0.5 + WALL) * u) / 2 + WALL * u;
}

const skyAt = m => m < 1020 ? ['#7f9be0', '#c9b6f0'] : m < 1140 ? ['#5a4aa0', '#ff9e88'] : ['#140f2e', '#3b2a72'];
function windowAt(x1, x2, z1, z2, m) {
  const p = onBack(x1, x2, z1, z2), sky = skyAt(m), gr = ctx.createLinearGradient(0, p[2][1], 0, p[0][1]);
  gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); poly(p, gr);
  ctx.save(); poly(p); ctx.clip();
  for (let i = 0, x = x1; x < x2; i++, x += 0.42) {
    const h = z1 + 0.25 + (i * 37 % 7) / 9 * (z2 - z1);
    poly(onBack(x, x + 0.4, z1, h), m < 1020 ? '#6a6fb4' : '#1d1642');
    if (m >= 1020) for (let k = 0; k < 3; k++) if ((i * 5 + k * 3) % 4 < 2) poly(onBack(x + 0.08 + k * 0.1, x + 0.13 + k * 0.1, h - 0.22 - k * 0.06, h - 0.14 - k * 0.06), '#ffcb77');
  }
  ctx.restore(); ctx.lineWidth = 3; poly(p, null, '#1c1540');
}
function drawBg(s) {
  ctx = b; b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H);
  const { w, d } = dims(room), T = THEME[room], R = s.rooms[room], roof = room === 6, wh = roof ? 0.6 : WALL;
  if (roof) { const sk = skyAt(s.min), gr = b.createLinearGradient(0, 0, 0, H * 0.7); gr.addColorStop(0, sk[0]); gr.addColorStop(1, sk[1]); b.fillStyle = gr; b.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { const bw = W / 22, h = H * (0.12 + (i * 53 % 17) / 80); b.fillStyle = s.min < 1020 ? '#8583c4' : '#1d1642'; b.fillRect(i * bw - 8, H * 0.56 - h, bw + 1, H); } }
  // zemin plakası
  poly([P(-0.15, d + 0.15, 0), P(w + 0.15, d + 0.15, 0), P(w + 0.15, d + 0.15, -0.35), P(-0.15, d + 0.15, -0.35)], '#1f183f');
  poly([P(w + 0.15, -0.15, 0), P(w + 0.15, d + 0.15, 0), P(w + 0.15, d + 0.15, -0.35), P(w + 0.15, -0.15, -0.35)], '#171130');
  poly([P(-0.15, -0.15), P(w + 0.15, -0.15), P(w + 0.15, d + 0.15), P(-0.15, d + 0.15)], T.floor);
  for (let x = 0; x < w; x++) for (let y = 0; y < d; y++) if ((x + y) % 2) poly([P(x, y), P(Math.min(w, x + 1), y), P(Math.min(w, x + 1), Math.min(d, y + 1)), P(x, Math.min(d, y + 1))], T.floor2);
  poly(onBack(0, w, 0, wh), T.wall); poly(onLeft(0, d, 0, wh), T.wall2);
  poly([P(0, 0, wh), P(w, 0, wh), P(w, -0.15, wh), P(-0.15, -0.15, wh), P(-0.15, d, wh), P(0, d, wh)], shade(T.wall, 1.35));
  poly(onBack(0, w, 0, 0.12), shade(T.wall, 0.6)); poly(onLeft(0, d, 0, 0.12), shade(T.wall2, 0.6));
  const on = Core.powered(s);
  if (!roof) { // tavan boyunca tek neon hat
    const c = on ? T.neon : '#5b5284';
    line(P(0.02, d - 0.1, wh - 0.22), P(0.02, 0.02, wh - 0.22), c, 2.5, on); line(P(0.02, 0.02, wh - 0.22), P(w - 0.1, 0.02, wh - 0.22), c, 2.5, on);
  }
  // kapı ya da merdiven
  const dy = d - 1.15;
  if (!roof) { poly(onLeft(dy, dy + 0.95, 0, 1.95), room === 0 ? '#120d26' : '#1c1540'); b.lineWidth = 3; poly(onLeft(dy, dy + 0.95, 0, 1.95), null, shade(T.wall, 1.7));
    if (room !== 0) for (let i = 0; i < 5; i++) poly(onLeft(dy + 0.08, dy + 0.87, i * 0.3, i * 0.3 + 0.14), shade('#6d5fae', 1 - i * 0.13)); }
  if (room === 0) {
    const [sx, sy] = P(w * 0.46, 0, 1.55); b.save(); b.transform(0.866, 0.5, 0, 1, sx, sy); b.font = `${u * 0.95}px Neon, Saira, sans-serif`; b.textAlign = 'center'; b.textBaseline = 'middle';
    if (on) { b.shadowColor = '#8f5bff'; b.shadowBlur = u * 0.55 * dpr; } b.fillStyle = on ? '#f3eaff' : '#6d629c'; b.fillText('Kasa Arkası', 0, 0); if (on) b.fillText('Kasa Arkası', 0, 0); b.restore();
  }
  if (room === 1) for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) poly(onBack(0.4 + i * 0.52, 0.85 + i * 0.52, 0.95 + k * 0.5, 1.4 + k * 0.5), (i + k) % 2 ? '#4d4578' : '#443d6c');
  if (room === 2) { for (const z of [2.2, 2]) line(P(0.02, d - 0.2, z), P(0.02, 0.1, z), '#6f86b8', 5); for (let i = 0; i < 5; i++) { const x = 1 + i * 2.2; poly([P(x, 0, 2), P(x + 1, 0, 2), P(x + 1, 0, 1), P(x + 0.5, 0, 0.7), P(x, 0, 1)], i % 2 ? '#3fe3d2' : '#b48cff'); } }
  if (room === 3) { windowAt(0.8, w - 0.8, 0.75, 2.15, s.min); poly([P(0.7, 0.5), P(w - 0.4, 0.5), P(w - 0.4, d - 1.3), P(0.7, d - 1.3)], 'rgba(255,203,119,.13)', 'rgba(255,203,119,.5)'); }
  if (room === 4) { windowAt(0.8, w * 0.45, 0.9, 2.1, s.min); for (let i = 0; i < 3; i++) poly(onBack(w * 0.52 + i * 1.6, w * 0.52 + i * 1.6 + 1.2, 0.9, 2.1), ['#ff7a90', '#3fe3d2', '#ffcb77'][i]); }
  if (room === 5) windowAt(0.6, w - 0.6, 0.35, 2.2, s.min);
  if (roof) for (let i = 0; i <= 14; i++) { const t = i / 14, [x, y] = P(t * w, 0, 2.6 - Math.sin(t * Math.PI) * 0.8); b.fillStyle = on ? '#ffcb77' : '#6d629c'; b.globalAlpha = 0.25; b.beginPath(); b.arc(x, y, u * 0.16, 0, 7); b.fill(); b.globalAlpha = 1; b.beginPath(); b.arc(x, y, u * 0.06, 0, 7); b.fill(); }
  for (let i = 0; i < R.ac; i++) { const y = 0.35 + i * 0.85; if (roof) box(w - 0.6, 0.3 + i * 0.9, 0, 0.5, 0.7, 0.6, '#d9d3ef'); else { poly(onLeft(y, y + 0.7, 1.75, 2.1), '#e6e1f7'); line(P(0.02, y + 0.08, 1.82), P(0.02, y + 0.62, 1.82), '#3fe3d2', 2); } }
  // kir: aynı odada hep aynı yerlerde, kirlendikçe çoğalır
  const n = Math.round(R.dirt * 0.45);
  for (let i = 0; i < n; i++) {
    const x = 0.4 + (i * 0.6180339 % 1) * (w - 0.8), y = 0.5 + (i * 0.7548776 % 1) * (d - 0.8), [px, py] = P(x, y), r = u * (0.07 + (i * 7 % 5) * 0.035);
    if (i % 4 === 3) { poly([P(x, y), P(x + 0.22, y + 0.05), P(x + 0.18, y + 0.24), P(x - 0.03, y + 0.18)], '#d8cfe8'); continue; }
    b.fillStyle = i % 3 ? 'rgba(28,17,30,.45)' : 'rgba(120,82,52,.6)'; b.beginPath(); b.ellipse(px, py, r * 1.6, r * 0.8, 0, 0, 7); b.fill();
  }
}

const SKIN = ['#f0c8a4', '#d9a57c', '#b77d56', '#8d5a3b'], HAIR = ['#2a1c1c', '#5a3420', '#c98b3c', '#7a3fa8', '#1d1b2c', '#a03c3c'];
const CLOTH = { ogrenci: '#6fa0f0', mudavim: '#59b98a', rekabetci: '#f0667f', ofisci: '#b9bfd6', gececi: '#7d62d8', yayinci: '#f08ac8', vip: '#e2b04a' };
function person(x, y, c, sit, t, phones) {
  const bob = calm ? 0 : sit ? Math.sin(t / 500 + c.id) * 0.015 : Math.abs(Math.sin(t / 90 + c.id)) * 0.06;
  const z = (sit ? 0.45 : 0.42) + bob, [px, py] = P(x, y, 0), cl = CLOTH[c.type];
  ctx.fillStyle = 'rgba(15,9,32,.35)'; ctx.beginPath(); ctx.ellipse(px, py, u * 0.28, u * 0.14, 0, 0, 7); ctx.fill();
  if (!sit) { const k = calm ? 0 : Math.sin(t / 90 + c.id) * 0.1; box(x - 0.14, y - 0.06 + k, 0, 0.12, 0.13, 0.45, '#2f2858'); box(x + 0.03, y - 0.06 - k, 0, 0.12, 0.13, 0.45, '#2f2858'); }
  box(x - 0.19, y - 0.12, z, 0.38, 0.25, 0.5, cl);
  const [hx, hy] = P(x, y, z + 0.68), r = u * 0.19;
  ctx.fillStyle = SKIN[c.look % 4]; ctx.beginPath(); ctx.arc(hx, hy, r, 0, 7); ctx.fill();
  ctx.fillStyle = HAIR[c.look % 6]; ctx.beginPath(); ctx.arc(hx, hy - r * 0.12, r * 1.06, sit ? 0 : Math.PI * 0.95, sit ? 7 : Math.PI * 2.05); ctx.fill();
  if (c.type === 'vip') { ctx.fillStyle = '#ffcb77'; ctx.beginPath(); ctx.moveTo(hx - r, hy - r * 0.8); ctx.lineTo(hx - r, hy - r * 1.8); ctx.lineTo(hx - r * 0.4, hy - r * 1.3); ctx.lineTo(hx, hy - r * 2); ctx.lineTo(hx + r * 0.4, hy - r * 1.3); ctx.lineTo(hx + r, hy - r * 1.8); ctx.lineTo(hx + r, hy - r * 0.8); ctx.fill(); }
  if (sit && phones !== undefined) { ctx.strokeStyle = tier(phones); ctx.lineWidth = Math.max(1.5, u * 0.06); ctx.beginPath(); ctx.arc(hx, hy, r * 1.12, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.fillStyle = tier(phones); ctx.fillRect(hx - r * 1.35, hy - r * 0.3, r * 0.45, r * 0.8); ctx.fillRect(hx + r * 0.9, hy - r * 0.3, r * 0.45, r * 0.8); }
}
function desk(s, d, t, sel) {
  const { x, y } = spot(room, d.slot), p = d.parts, on = Core.powered(s) && d.st === 'ok' && !d.off, c = s.cust.find(k => k.id === d.cust && k.st === 'sit');
  const wood = ['#8a6a4d', '#7d7596', '#4b5b80', '#4a3f78', '#352d5c'][Math.floor(p[6] / 3)], ch = ['#a39bb8', '#5d6f9e', '#3a7f8c', '#6c4fb0', '#b08434'][Math.floor(p[5] / 3)];
  if (sel) { ctx.lineWidth = 3; poly([P(x - 0.15, y - 0.12), P(x + 1.75, y - 0.12), P(x + 1.75, y + 1.75), P(x - 0.15, y + 1.75)], 'rgba(63,227,210,.12)', '#3fe3d2'); }
  box(x, y, 0, 0.08, 0.75, 0.68, shade(wood, 1) && wood); box(x + 1.42, y, 0, 0.08, 0.75, 0.68, wood);
  // kasa masanın altında, sağda
  const tw = 0.24 + p[0] * 0.006; box(x + 1.4 - tw, y + 0.1, 0.03, tw, 0.6, 0.55, p[0] < 3 ? '#cbbf9f' : '#241d45');
  if (on) line(P(x + 1.4 - tw / 2, y + 0.71, 0.12), P(x + 1.4 - tw / 2, y + 0.71, 0.48), tier(p[0]), Math.max(1.5, u * 0.05), p[0] > 5);
  box(x, y, 0.68, 1.5, 0.75, 0.07, wood);
  if (p[6] > 6 && on) line(P(x + 0.03, y + 0.76, 0.69), P(x + 1.47, y + 0.76, 0.69), tier(p[6]), 2, true);
  const mw = 0.55 + p[1] * 0.032, mh = 0.42 + p[1] * 0.012, mx = x + 0.62 - mw / 2, my = y + 0.18;
  if (p[1] < 2) box(mx, y + 0.05, 0.78, mw, 0.32, mh, '#cbbf9f'); else { box(x + 0.57, my, 0.75, 0.1, 0.06, 0.14, '#241d45'); box(mx, my, 0.86, mw, 0.06, mh, '#241d45'); }
  const sy = p[1] < 2 ? y + 0.375 : my + 0.065, z0 = (p[1] < 2 ? 0.78 : 0.86) + 0.04, scr = [P(mx + 0.04, sy, z0), P(mx + mw - 0.04, sy, z0), P(mx + mw - 0.04, sy, z0 + mh - 0.08), P(mx + 0.04, sy, z0 + mh - 0.08)];
  poly(scr, !on ? '#0d0920' : c ? shade(['#3b7bd8', '#2fa58f', '#c0508f', '#c78a35', '#6a55d6'][c.look % 5], 1) : '#2c2560');
  if (on && c) { ctx.save(); poly(scr); ctx.clip(); const k = calm ? 0.4 : (t / 900 + c.id * 0.37) % 1; poly([P(mx, sy, z0 + 0.03), P(mx + mw, sy, z0 + 0.03), P(mx + mw, sy, z0 + 0.13), P(mx, sy, z0 + 0.16)], 'rgba(10,8,30,.5)'); const [ax, ay] = P(mx + mw * (0.15 + k * 0.7), sy, z0 + mh * 0.5); ctx.fillStyle = '#fff'; ctx.fillRect(ax, ay, u * 0.07, u * 0.07); ctx.restore(); }
  box(x + 0.32, y + 0.47, 0.75, 0.52, 0.16, 0.03, p[2] < 3 ? '#d8cfb4' : '#1d1738'); if (on && p[2] > 2) line(P(x + 0.35, y + 0.64, 0.77), P(x + 0.82, y + 0.64, 0.77), tier(p[2]), 1.5);
  box(x + 0.94, y + 0.5, 0.75, 0.09, 0.13, 0.04, tier(p[3]));
  if (!c) box(x + 1.14, y + 0.28, 0.75, 0.16, 0.16, 0.1, tier(p[4]));
  // koltuk: önce oturak, sonra insan, en son sırtlık
  const cx = x + 0.6, cy = y + 1.12;
  box(cx - 0.05, cy - 0.05, 0, 0.1, 0.1, 0.36, '#1d1738'); box(cx - 0.25, cy - 0.22, 0.36, 0.5, 0.46, 0.09, ch);
  if (c) person(cx, cy, c, true, t, p[4]);
  box(cx - 0.24, cy + 0.2, 0.44, 0.48, 0.07, 0.42 + p[5] * 0.018, ch);
  const [tx, ty] = P(x + 0.7, y + 0.5, 1.75);
  if (d.st === 'broken' && !calm) for (let i = 0; i < 3; i++) { const k = (t / 1600 + i / 3) % 1, [q, r] = P(x + 1.2, y + 0.4, 0.7 + k * 1.3); ctx.globalAlpha = (1 - k) * 0.6; ctx.fillStyle = '#c9c2e2'; ctx.beginPath(); ctx.arc(q, r, u * (0.08 + k * 0.16), 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  if (d.st === 'broken') tag(tx, ty, 'Arıza', '#ff7a90');
  else if (d.st === 'fixing') tag(tx, ty, `Bakım %${Math.round((1 - d.fix / d.fixT) * 100)}`, '#7db4ff');
  else if (d.off) tag(tx, ty, 'Kapalı', '#b5abdc');
  else if (c && !c.order) { // kalan süre halkası, rengi memnuniyet
    const col = c.face > 70 ? '#3fe3d2' : c.face > 45 ? '#ffcb77' : '#ff7a90', r = Math.max(5, u * 0.14); ctx.lineWidth = Math.max(2, u * 0.055);
    ctx.strokeStyle = 'rgba(18,13,38,.8)'; ctx.beginPath(); ctx.arc(tx, ty, r, 0, 7); ctx.stroke(); ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(tx, ty, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * c.left / (c.hours * 60)); ctx.stroke();
  }
  const [hx, hy] = P(x + 0.75, y + 0.7, 0.5); hot.push({ x: hx, y: hy, r: Math.max(22, u * 0.95), slot: d.slot });
}
function tag(x, y, text, color) {
  ctx.font = `700 ${Math.max(12, u * 0.27)}px Saira, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 10, h = Math.max(17, u * 0.4); ctx.fillStyle = color; ctx.fillRect(x - w / 2, y - h / 2, w, h); ctx.fillStyle = '#1a1433'; ctx.fillText(text, x, y + 1);
}
const ICON = {
  su: c => { c.fillStyle = '#4a9fe8'; c.fillRect(-3.5, -4, 7, 11); c.fillStyle = '#1a1433'; c.fillRect(-2, -7.5, 4, 3); },
  kola: c => { c.fillStyle = '#d8384f'; c.fillRect(-4.5, -6.5, 9, 13); c.fillStyle = '#fff'; c.fillRect(-4.5, -1.5, 9, 3); },
  tost: c => { c.fillStyle = '#b06f2d'; c.fillRect(-7, -5, 14, 10); c.fillStyle = '#f2c66d'; c.fillRect(-5, -3, 10, 6); },
  cay: c => { c.fillStyle = '#b8391f'; c.beginPath(); c.moveTo(-4.5, -6); c.lineTo(4.5, -6); c.lineTo(3, 0); c.lineTo(4.5, 6); c.lineTo(-4.5, 6); c.lineTo(-3, 0); c.fill(); },
  cips: c => { c.fillStyle = '#e8a021'; c.fillRect(-5, -7, 10, 14); c.fillStyle = '#c2342f'; c.fillRect(-5, -2, 10, 5); },
  enerji: c => { c.fillStyle = '#5b35c9'; c.fillRect(-4, -7, 8, 14); c.fillStyle = '#3fe3d2'; c.beginPath(); c.moveTo(1, -5); c.lineTo(-3, 1); c.lineTo(0, 1); c.lineTo(-1, 5); c.lineTo(3, -1); c.lineTo(0, -1); c.fill(); },
  meyve: c => { c.fillStyle = '#f08a24'; c.beginPath(); c.arc(0, 1, 6, 0, 7); c.fill(); c.fillStyle = '#3c9a55'; c.fillRect(0, -8, 4, 3); },
  sandvic: c => { c.fillStyle = '#d99a4e'; c.beginPath(); c.moveTo(-7, 5); c.lineTo(7, 5); c.lineTo(0, -7); c.fill(); c.fillStyle = '#3c9a55'; c.fillRect(-6, 3, 12, 2.5); }
};
function bubble(x, y, c, t) {
  const r = Math.max(15, u * 0.38), k = 1 - c.order.t / 26, by = y + (calm ? 0 : Math.sin(t / 260 + c.id) * 2);
  ctx.fillStyle = '#f1ecff'; ctx.beginPath(); ctx.arc(x, by, r, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 5, by + r - 2); ctx.lineTo(x + 5, by + r - 2); ctx.lineTo(x, by + r + 7); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = c.order.t < 14 ? '#1fae9f' : '#e08a2a'; ctx.beginPath(); ctx.arc(x, by, r - 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
  ctx.save(); ctx.translate(x, by); ctx.scale(r / 15, r / 15); ICON[c.order.id](ctx); ctx.restore();
  hot.push({ x, y: by, r: Math.max(24, r + 5), order: c.id });
}
function empty(s, slot, sel) {
  const { x, y } = spot(room, slot); ctx.lineWidth = sel ? 3 : 1.5; ctx.setLineDash(sel ? [] : [5, 5]);
  poly([P(x, y), P(x + 1.5, y), P(x + 1.5, y + 1.4), P(x, y + 1.4)], sel ? 'rgba(63,227,210,.16)' : 'rgba(18,13,38,.16)', sel ? '#3fe3d2' : 'rgba(181,171,220,.6)'); ctx.setLineDash([]);
  const [cx, cy] = P(x + 0.75, y + 0.7), r = u * 0.2; line([cx - r, cy], [cx + r, cy], sel ? '#3fe3d2' : '#d9d3ef', 2.5); line([cx, cy - r], [cx, cy + r], sel ? '#3fe3d2' : '#d9d3ef', 2.5);
  hot.push({ x: cx, y: cy, r: Math.max(20, u * 0.8), slot });
}
function counter(s, w, d) {
  const x = w - 1.45, y = 0.7;
  box(x + 0.75, y - 0.5, 0, 0.6, 0.7, 1.75, '#2f6f86'); // dolap
  poly([P(x + 0.8, y + 0.21, 0.15), P(x + 1.3, y + 0.21, 0.15), P(x + 1.3, y + 0.21, 1.6), P(x + 0.8, y + 0.21, 1.6)], '#a8f2ea');
  const total = Core.FOOD.filter(f => Core.foodOpen(s, f)), full = total.reduce((a, f) => a + Math.min(1, s.stock[f.id] / Core.stockCap(s)), 0) / total.length;
  for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) if ((k * 4 + i) / 16 < full) poly([P(x + 0.84 + i * 0.115, y + 0.22, 0.22 + k * 0.34), P(x + 0.92 + i * 0.115, y + 0.22, 0.22 + k * 0.34), P(x + 0.92 + i * 0.115, y + 0.22, 0.44 + k * 0.34), P(x + 0.84 + i * 0.115, y + 0.22, 0.44 + k * 0.34)], ['#d8384f', '#4a9fe8', '#e8a021', '#5b35c9'][(i + k) % 4]);
  box(x, y + 0.75, 0, 0.5, 2.1, 0.95, '#6c4fb0'); box(x + 0.05, y + 1.2, 0.95, 0.35, 0.4, 0.28, '#241d45');
  line(P(x + 0.05, y + 2.85, 0.12), P(x + 0.45, y + 2.85, 0.12), '#3fe3d2', 2, true);
  person(x + 0.85, y + 1.6, { id: 3, look: 9, type: 'gececi' }, false, 0);
}
function pathAt(c, k) {
  const { d } = dims(c.room), slot = Core && c.slot, p = spot(c.room, slot), sx = p.x + 0.6, sy = p.y + 1.35, ax = p.x + 1.85, dy = d - 0.6;
  const pts = [[0.1, dy], [ax, dy], [ax, sy], [sx, sy]], len = pts.slice(1).map((q, i) => Math.abs(q[0] - pts[i][0]) + Math.abs(q[1] - pts[i][1]));
  let r = k * len.reduce((a, v) => a + v, 0);
  for (let i = 0; i < 3; i++) { if (r <= len[i] || i === 2) { const q = len[i] ? Math.min(1, r / len[i]) : 1; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * q, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * q]; } r -= len[i]; }
}

function draw(s, r, sel, t, frac) {
  if (r !== room) { room = r; bgKey = ''; floats = []; }
  if (!W) return;
  fit(); hot = [];
  const R = s.rooms[room], key = [room, W, H, R.own, Math.round(R.dirt * 0.45), R.ac, Core.powered(s), s.min < 1020 ? 0 : s.min < 1140 ? 1 : 2, document.fonts.status].join();
  if (key !== bgKey) { drawBg(s); bgKey = key; }
  ctx = g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bg, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const { w, d } = dims(room), items = [], add = (k, f) => items.push([k, f]);
  if (R.own) for (let i = 0; i < Core.slots(room); i++) {
    const p = spot(room, i), k = s.desks.find(q => q.room === room && q.slot === i);
    if (k) add(p.x + p.y + 1.2, () => desk(s, k, t, sel === i)); else if (!R.shut) empty(s, i, sel === i);
  }
  if (room === 0) add(w - 1 + 1.8, () => counter(s, w, d));
  let q = 0;
  for (const c of s.cust) {
    if (c.st === 'queue') { if (room === 0) { const x = 0.7 + q * 0.75, y = d - 0.45; q++; add(x + y, () => person(x, y, c, false, 0)); } continue; }
    if (c.room !== room || c.st === 'sit' || c.quiet) continue;
    const k = s.desks.find(v => v.id === c.desk); if (k) c.slot = k.slot; if (c.slot === undefined) continue;
    const f = Math.min(1, (c.t + frac) / c.T), [x, y] = pathAt(c, c.st === 'walk' ? f : 1 - f); add(x + y, () => person(x, y, c, false, t));
  }
  items.sort((a, z) => a[0] - z[0]).forEach(i => i[1]());
  for (const c of s.cust) if (c.order && c.room === room && c.st === 'sit') { const k = s.desks.find(v => v.id === c.desk); if (k) { const p = spot(room, k.slot), [x, y] = P(p.x + 0.7, p.y + 0.6, 1.95); bubble(x, y, c, t); } }
  if (!Core.powered(s)) { g.fillStyle = 'rgba(8,5,20,.55)'; g.fillRect(0, 0, W, H); }
  if (!R.own || R.shut) { g.fillStyle = 'rgba(14,9,32,.62)'; g.fillRect(0, 0, W, H); const [x, y] = P(w / 2, d / 2, 0.6); u = Math.max(u, 40); tag(x, y, R.own ? 'Bu alan kapalı' : 'Kiralık: ' + Core.ROOMS[room].price.toLocaleString('tr-TR') + ' TL', '#ffcb77'); }
  floats = floats.filter(f => t - f.t < 1400);
  for (const f of floats) { const k = (t - f.t) / 1400, p = spot(room, f.slot), [x, y] = P(p.x + 0.7, p.y + 0.5, 1.7); g.globalAlpha = Math.min(1, 2.4 - k * 2.4); g.font = `700 ${Math.max(16, u * 0.38)}px Saira, sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#1a1433'; const yy = y - (calm ? 0 : k * u * 0.9); g.strokeText(f.text, x, yy); g.fillStyle = '#ffcb77'; g.fillText(f.text, x, yy); g.globalAlpha = 1; }
}
function hit(x, y) {
  let best = null, bd = 1e9;
  for (const h of hot) { const q = Math.hypot(h.x - x, h.y - y) / h.r - (h.order ? 0.5 : 0); if (Math.hypot(h.x - x, h.y - y) < h.r && q < bd) { bd = q; best = h; } }
  return best;
}
const float = (slot, text, t) => { floats.push({ slot, text, t }); if (floats.length > 30) floats.shift(); };
return { draw, resize, hit, float, cv, hotspots: () => hot };
})();
