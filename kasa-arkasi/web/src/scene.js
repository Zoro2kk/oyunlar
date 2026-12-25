// Kafenin eğik açılı görünümü. Kasaba, oda zemini ve duvarı önbelleğe çizilir, her karede yalnız eşyalar ve insanlar yenilenir.
const Art = /*GORSEL*/;
const Scene = (() => {
'use strict';
const cv = document.getElementById('tuval'), g = cv.getContext('2d');
const bg = document.createElement('canvas'), b = bg.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let W = 0, H = 0, dpr = 1, u = 30, ox = 0, oy = 0, room = 0, bgKey = '', hot = [], floats = [], ctx = g;
const { WALL, dims, deskBox, decorBox, deskPoint } = Core;
const pic = {}; let loaded = 0; // build.cjs görselleri Art içine gömer
for (const k in Art.img) { const m = pic[k] = new Image(); m.onload = () => { loaded++; bgKey = ''; }; m.src = Art.img[k]; }
const ok = k => pic[k].complete && pic[k].naturalWidth > 0;
const THEME = [
  { floor: '#4a3f78', floor2: '#443a70', wall: '#3a2f6b', wall2: '#322861', neon: '#b48cff' },
  { floor: '#4b4568', floor2: '#454060', wall: '#38325c', wall2: '#2f2a50', neon: '#ff9ecb' },
  { floor: '#35476b', floor2: '#304163', wall: '#2a3a60', wall2: '#243254', neon: '#3fe3d2' },
  { floor: '#5d3a5e', floor2: '#553456', wall: '#4a2d58', wall2: '#40264d', neon: '#ffcb77' },
  { floor: '#38507a', floor2: '#334a71', wall: '#2e3f72', wall2: '#273664', neon: '#7db4ff' },
  { floor: '#3c5862', floor2: '#36515a', wall: '#2c4658', wall2: '#263d4d', neon: '#3fe3d2' },
  { floor: '#57516f', floor2: '#504a67', wall: '#3b3560', wall2: '#332e55', neon: '#ffcb77' }
];
// Oda görünümü için satılan boyalar; -1 odanın kendi rengidir.
const PAINT = {
  wall: [['Mor', '#4d3a92'], ['Gül kurusu', '#a85876'], ['Şeftali', '#c67d5c'], ['Nane', '#43897b'], ['Gök', '#4874b5'], ['Krem', '#b8a684'], ['Gece', '#28214e']],
  floor: [['Ahşap', '#9a6b45'], ['Açık ahşap', '#bd9565'], ['Beyaz fayans', '#b9b2d2'], ['Turkuaz', '#38807d'], ['Kiraz', '#7f4349'], ['Antrasit', '#3b3850'], ['Leylak', '#8569b5']]
};
const TIER = ['#c9bfa5', '#7db4ff', '#3fe3d2', '#b48cff', '#ffcb77'];
const tier = l => TIER[Math.floor(l / 3)];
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

function sprite(k, x, y, w, h, flip) {
  if (!ok('sprites')) return; const q = Art.map.s[k]; if (!flip) return ctx.drawImage(pic.sprites, q[0], q[1], q[2], q[3], x, y, w, h);
  ctx.save(); ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.drawImage(pic.sprites, q[0], q[1], q[2], q[3], 0, 0, w, h); ctx.restore();
}
// Dışarısı: aşağı katlarda kasaba meydanı, yukarı katlarda bulutlar. Gece görseli saatle yavaşça belirir.
const PLAZA = { cx: 0.4978, cy: 0.5029, w: 0.6 }; // kasaba görselindeki boş meydan
const nightAt = m => Math.round(Math.max(0, Math.min(1, (m - 990) / 200)) * 12) / 12;
function outside(m) {
  const { w, d } = dims(room), high = room === 3 || room === 4 || room === 6, a = high ? 'bulut-gun' : 'kasaba-gun', z = high ? 'bulut-gece' : 'kasaba-gece', n = nightAt(m);
  b.fillStyle = high ? '#a9c4f5' : '#5b4a86'; b.fillRect(0, 0, W, H);
  let iw = Math.max(W, H * 1.5), ih, x = (W - iw) / 2, y;
  if (!high) { // meydanı odanın altına oturt, görünümü boşluk bırakmadan kapla
    const [cx, cy] = P(w / 2, d / 2); iw = Math.max((w + d) * 0.866 * u * 1.1 / PLAZA.w, cx / PLAZA.cx, (W - cx) / (1 - PLAZA.cx), cy / PLAZA.cy * 1.5, (H - cy) / (1 - PLAZA.cy) * 1.5);
    x = cx - iw * PLAZA.cx; y = cy - iw / 1.5 * PLAZA.cy;
  } else y = (H - iw / 1.5) / 2;
  ih = iw / 1.5; if (ok(a)) b.drawImage(pic[a], x, y, iw, ih);
  if (n > 0 && n < 1) { b.fillStyle = `rgba(255,120,70,${0.3 * Math.sin(n * Math.PI)})`; b.fillRect(0, 0, W, H); }
  if (n && ok(z)) { b.globalAlpha = n; b.drawImage(pic[z], x, y, iw, ih); b.globalAlpha = 1; }
  // odanın yere düşen gölgesi
  if (!high) poly([P(0.1, d + 0.5, -0.35), P(w + 0.6, d + 0.5, -0.35), P(w + 0.6, 0.2, -0.35), P(w + 0.1, 0, -0.35), P(0, 0, -0.35)], 'rgba(30,16,60,.35)');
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
  const { w, d } = dims(room), R = s.rooms[room], base = THEME[room], roof = room === 6, wh = roof ? 0.6 : WALL;
  const T = { ...base }, wl = PAINT.wall[R.wall], fl = PAINT.floor[R.floor];
  if (wl) { T.wall = wl[1]; T.wall2 = shade(wl[1], 0.86); } if (fl) { T.floor = fl[1]; T.floor2 = shade(fl[1], 0.93); }
  outside(s.min);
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
  for (const q of s.decor) if (q.room === room && Core.DECOR[q.k].at === 'hali' && q.id !== held) decor(q);
  for (const q of s.decor) if (q.room === room && Core.DECOR[q.k].at === 'duvar' && q.id !== held) decor(q);
}
// Süsler. Duvardakiler duvara, halılar yere eğilerek yapışır; yerdekiler ayak izine göre ölçeklenir.
const LEAN = { yaprak: [1.62, 0.63], cicek: [1.5, 0.63], kaktus: [1.45, 0.68], lamba: [1.3, 0.86] }; // [genişlik, tabanın payı]
function decor(q, t) {
  const D = Core.DECOR[q.k], B = decorBox(q), S = u;
  if (D.at === 'duvar') {
    ctx.save(); const [x, y] = q.dir ? P(0, q.x + D.w, q.y + D.h) : P(q.x, 0, q.y + D.h); ctx.transform(0.866, q.dir ? -0.5 : 0.5, 0, 1, x, y);
    if (q.k === 'pencere') { const g2 = ctx.createLinearGradient(0, 0, 0, D.h * S), sk = skyAt(clockAt); g2.addColorStop(0, sk[0]); g2.addColorStop(1, sk[1]); ctx.fillStyle = g2; ctx.fillRect(D.w * S * 0.06, D.h * S * 0.05, D.w * S * 0.88, D.h * S * 0.8); }
    if (q.k === 'simsek') { ctx.shadowColor = '#ffcb77'; ctx.shadowBlur = u * 0.4 * dpr; }
    sprite(q.k, 0, 0, D.w * S, D.h * S); ctx.restore(); return;
  }
  if (D.at === 'hali') { ctx.save(); const [x, y] = q.dir ? P(B.x + B.w, B.y) : P(B.x, B.y); if (q.dir) ctx.transform(-0.866, 0.5, -0.866, -0.5, ...P(B.x + B.w, B.y + B.h)); else ctx.transform(0.866, 0.5, -0.866, 0.5, x, y); sprite(q.k, 0, 0, D.w * S, D.h * S); ctx.restore(); return; }
  const m = Art.map.s[q.k], [fx, fy] = P(B.x + B.w, B.y + B.h), left = P(B.x, B.y + B.h)[0], full = (B.w + B.h) * 0.866 * u, lean = LEAN[q.k], w = lean ? full * lean[0] : full, h = w * m[3] / m[2], mid = left + full / 2;
  const [gx, gy] = P(B.x + B.w / 2, B.y + B.h / 2); ctx.fillStyle = 'rgba(15,9,32,.28)'; ctx.beginPath(); ctx.ellipse(gx, gy, full * 0.55, full * 0.3, 0, 0, 7); ctx.fill();
  if (q.k === 'lamba') { const [lx, ly] = P(B.x + B.w / 2, B.y + B.h / 2, h / u * 0.72), gl = ctx.createRadialGradient(lx, ly, 0, lx, ly, u * 1.5); gl.addColorStop(0, 'rgba(255,214,140,.38)'); gl.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = gl; ctx.fillRect(lx - u * 1.5, ly - u * 1.5, u * 3, u * 3); }
  sprite(q.k, lean ? mid - w / 2 : left, fy - h, w, h, !!q.dir);
}
let held = 0, clockAt = 600;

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
  const p = d.parts, on = Core.powered(s) && d.st === 'ok' && !d.off, c = s.cust.find(k => k.id === d.cust && k.st === 'sit'), front = d.dir === 0 || d.dir === 3; // front: ekran bize bakıyor
  const L = (x, y, z = 0) => P(...deskPoint(d, x, y), z), B = (x, y, z, w, e, h, color) => { const [ax, ay] = deskPoint(d, x, y), [bx, by] = deskPoint(d, x + w, y + e); box(Math.min(ax, bx), Math.min(ay, by), z, Math.abs(ax - bx), Math.abs(ay - by), h, color); };
  const far = l => l.map(f => { const [x, y] = deskPoint(d, f[0], f[1]); return [x + y, f[2]]; }).sort((a, z) => a[0] - z[0]).forEach(f => f[1]());
  const wood = ['#8a6a4d', '#7d7596', '#4b5b80', '#4a3f78', '#352d5c'][Math.floor(p[6] / 3)], ch = ['#a39bb8', '#5d6f9e', '#3a7f8c', '#6c4fb0', '#b08434'][Math.floor(p[5] / 3)];
  if (sel) { ctx.lineWidth = 3; poly([L(-0.12, -0.12), L(1.62, -0.12), L(1.62, 1.57), L(-0.12, 1.57)], 'rgba(63,227,210,.12)', '#3fe3d2'); }
  const table = () => {
    const tw = 0.24 + p[0] * 0.006, cx = 1.4 - tw;
    far([[0.04, 0.37, () => B(0, 0, 0, 0.08, 0.75, 0.68, wood)], [1.46, 0.37, () => B(1.42, 0, 0, 0.08, 0.75, 0.68, wood)],
      [cx + tw / 2, 0.4, () => { B(cx, 0.1, 0.03, tw, 0.6, 0.55, p[0] < 3 ? '#cbbf9f' : '#241d45'); if (on && front) line(L(cx + tw / 2, 0.71, 0.12), L(cx + tw / 2, 0.71, 0.48), tier(p[0]), Math.max(1.5, u * 0.05), p[0] > 5); }]]);
    B(0, 0, 0.68, 1.5, 0.75, 0.07, wood);
    if (p[6] > 6 && on) { const e = front ? 0.76 : -0.01; line(L(0.03, e, 0.69), L(1.47, e, 0.69), tier(p[6]), 2, true); }
    const mw = 0.55 + p[1] * 0.032, mh = 0.42 + p[1] * 0.012, mx = 0.62 - mw / 2, old = p[1] < 2;
    const monitor = () => {
      if (old) B(mx, 0.05, 0.78, mw, 0.32, mh, '#cbbf9f'); else { B(0.57, 0.18, 0.75, 0.1, 0.06, 0.14, '#241d45'); B(mx, 0.18, 0.86, mw, 0.06, mh, '#241d45'); }
      if (!front) { if (on && !old) line(L(mx + mw * 0.35, 0.17, 0.86 + mh * 0.5), L(mx + mw * 0.65, 0.17, 0.86 + mh * 0.5), tier(p[1]), 2, true); return; }
      const sy = old ? 0.375 : 0.245, z0 = (old ? 0.78 : 0.86) + 0.04, scr = [L(mx + 0.04, sy, z0), L(mx + mw - 0.04, sy, z0), L(mx + mw - 0.04, sy, z0 + mh - 0.08), L(mx + 0.04, sy, z0 + mh - 0.08)];
      poly(scr, !on ? '#0d0920' : c ? ['#3b7bd8', '#2fa58f', '#c0508f', '#c78a35', '#6a55d6'][c.look % 5] : '#2c2560');
      if (on && c) { ctx.save(); poly(scr); ctx.clip(); const k = calm ? 0.4 : (t / 900 + c.id * 0.37) % 1; poly([L(mx, sy, z0 + 0.03), L(mx + mw, sy, z0 + 0.03), L(mx + mw, sy, z0 + 0.13), L(mx, sy, z0 + 0.16)], 'rgba(10,8,30,.5)'); const [ax, ay] = L(mx + mw * (0.15 + k * 0.7), sy, z0 + mh * 0.5); ctx.fillStyle = '#fff'; ctx.fillRect(ax, ay, u * 0.07, u * 0.07); ctx.restore(); }
    };
    far([[0.62, 0.2, monitor], [0.58, 0.55, () => { B(0.32, 0.47, 0.75, 0.52, 0.16, 0.03, p[2] < 3 ? '#d8cfb4' : '#1d1738'); if (on && p[2] > 2) line(L(0.35, 0.64, 0.78), L(0.82, 0.64, 0.78), tier(p[2]), 1.5); }],
      [0.98, 0.56, () => B(0.94, 0.5, 0.75, 0.09, 0.13, 0.04, tier(p[3]))], [1.22, 0.36, () => { if (!c) B(1.14, 0.28, 0.75, 0.16, 0.16, 0.1, tier(p[4])); }]]);
  };
  const back = () => B(0.36, 1.32, 0.44, 0.48, 0.07, 0.42 + p[5] * 0.018, ch), seat = () => { B(0.55, 1.07, 0, 0.1, 0.1, 0.36, '#1d1738'); B(0.35, 0.9, 0.36, 0.5, 0.46, 0.09, ch); if (c) person(...deskPoint(d, 0.6, 1.12), c, true, t, p[4]); };
  if (front) { table(); seat(); back(); } else { back(); seat(); table(); }
  const [tx, ty] = L(0.7, 0.5, 1.75);
  if (d.st === 'broken' && !calm) for (let i = 0; i < 3; i++) { const k = (t / 1600 + i / 3) % 1, [q, r] = L(1.2, 0.4, 0.7 + k * 1.3); ctx.globalAlpha = (1 - k) * 0.6; ctx.fillStyle = '#c9c2e2'; ctx.beginPath(); ctx.arc(q, r, u * (0.08 + k * 0.16), 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  if (d.st === 'broken') tag(tx, ty, 'Arıza', '#ff7a90');
  else if (d.st === 'fixing') tag(tx, ty, `Bakım %${Math.round((1 - d.fix / d.fixT) * 100)}`, '#7db4ff');
  else if (d.off) tag(tx, ty, 'Kapalı', '#b5abdc');
  else if (c && !c.order) { // kalan süre halkası, rengi memnuniyet
    const col = c.face > 70 ? '#3fe3d2' : c.face > 45 ? '#ffcb77' : '#ff7a90', r = Math.max(5, u * 0.14); ctx.lineWidth = Math.max(2, u * 0.055);
    ctx.strokeStyle = 'rgba(18,13,38,.8)'; ctx.beginPath(); ctx.arc(tx, ty, r, 0, 7); ctx.stroke(); ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(tx, ty, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * c.left / (c.hours * 60)); ctx.stroke();
  }
  const [hx, hy] = L(0.75, 0.7, 0.5); hot.push({ x: hx, y: hy, r: Math.max(22, u * 0.95), slot: d.slot, id: d.id });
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
function empty(slot, p, sel) {
  const { x, y, w, h } = deskBox(p); ctx.lineWidth = sel ? 3 : 1.5; ctx.setLineDash(sel ? [] : [5, 5]);
  poly([P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], sel ? 'rgba(63,227,210,.16)' : 'rgba(18,13,38,.16)', sel ? '#3fe3d2' : 'rgba(181,171,220,.6)'); ctx.setLineDash([]);
  const [cx, cy] = P(x + w / 2, y + h / 2), r = u * 0.2; line([cx - r, cy], [cx + r, cy], sel ? '#3fe3d2' : '#d9d3ef', 2.5); line([cx, cy - r], [cx, cy + r], sel ? '#3fe3d2' : '#d9d3ef', 2.5);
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
const BROOM = w => P(w - 0.5, 3.45); // süpürgenin kasanın yanındaki yeri
function broom(x, y, a, h) { const m = Art.map.s.supurge, w = h * m[2] / m[3]; ctx.save(); ctx.translate(x, y); ctx.rotate(a); sprite('supurge', -w / 2, -h, w, h); ctx.restore(); }
// Yerdeki çöpler. work: süpürme ilerlemesi (0-1), tutamaç sallandıkça çöp de kıpırdar.
function junk(R, t, work) {
  for (const j of R.junk) {
    const k = Core.JUNK[j.k], m = Art.map.s[k], w = u * 0.5, h = w * m[3] / m[2], [x, y] = P(j.x, j.y), v = work.get(j.id) || 0, dx = v ? Math.sin(t / 45) * u * 0.05 : 0;
    ctx.fillStyle = 'rgba(15,9,32,.3)'; ctx.beginPath(); ctx.ellipse(x, y + h * 0.18, w * 0.5, w * 0.2, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1 - v * 0.35; sprite(k, x - w / 2 + dx, y - h * 0.65, w, h, j.id % 2); ctx.globalAlpha = 1;
    if (v) { ctx.lineWidth = 3; ctx.strokeStyle = '#3fe3d2'; ctx.beginPath(); ctx.arc(x, y - h * 0.2, w * 0.62, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * v); ctx.stroke(); }
    hot.push({ x, y: y - h * 0.15, r: Math.max(15, u * 0.28), junk: j.id });
  }
}
// Müşterinin kapıdan koltuğa yolu: eşyaların arasından en kısa köşeli yol. Yerleşim değişince yeniden bulunur.
const paths = new WeakMap(); let layout = '';
function route(s, k) {
  const { w, d } = dims(room), S = 0.25, nx = Math.ceil(w / S), ny = Math.ceil(d / S), no = new Uint8Array(nx * ny), end = deskPoint(k, 0.6, 1.12);
  const wall = b => { for (let i = Math.max(0, Math.floor((b.x - 0.08) / S)); i < Math.min(nx, (b.x + b.w + 0.08) / S); i++) for (let j = Math.max(0, Math.floor((b.y - 0.08) / S)); j < Math.min(ny, (b.y + b.h + 0.08) / S); j++) no[j * nx + i] = 1; };
  for (const q of s.desks) if (q.room === room) { if (q !== k) wall(deskBox(q)); else { const [ax, ay] = deskPoint(q, 0, 0), [bx, by] = deskPoint(q, 1.5, 0.75); wall({ x: Math.min(ax, bx), y: Math.min(ay, by), w: Math.abs(ax - bx), h: Math.abs(ay - by) }); } }
  for (const q of s.decor) if (q.room === room && Core.DECOR[q.k].at === 'yer') wall(decorBox(q));
  for (const f of Core.fixtures(room).slice(1)) wall(f);
  const cell = (x, y) => Math.min(ny - 1, Math.max(0, Math.floor(y / S))) * nx + Math.min(nx - 1, Math.max(0, Math.floor(x / S))), a = cell(0.15, d - 0.5), z = cell(...end), from = new Int32Array(nx * ny).fill(-1), Q = [z]; no[a] = no[z] = 0; from[z] = z;
  for (let i = 0; i < Q.length && from[a] < 0; i++) { const c = Q[i], x = c % nx; for (const n of [c + nx, x ? c - 1 : -1, x < nx - 1 ? c + 1 : -1, c - nx]) if (n >= 0 && n < no.length && !no[n] && from[n] < 0) { from[n] = c; Q.push(n); } }
  const pts = [[0.1, d - 0.5]];
  if (from[a] < 0) pts.push([end[0], d - 0.5]); // sıkışık köşe: düz git
  else for (let c = a, dir = 0; c !== z;) { const n = from[c], v = n - c; if (v !== dir && c !== a) pts.push([(c % nx + 0.5) * S, (Math.floor(c / nx) + 0.5) * S]); dir = v; c = n; }
  pts.push(end); return pts;
}
function pathAt(s, c, k) {
  let q = paths.get(c); const e = s.desks.find(v => v.id === c.desk);
  if (e && (!q || q.key !== layout)) { q = { key: layout, pts: route(s, e) }; paths.set(c, q); }
  if (!q) return null;
  const p = q.pts, len = p.slice(1).map((v, i) => Math.hypot(v[0] - p[i][0], v[1] - p[i][1])); let r = k * len.reduce((a, v) => a + v, 0);
  for (let i = 0; i < len.length; i++) { if (r <= len[i] || i === len.length - 1) { const f = len[i] ? Math.min(1, r / len[i]) : 1; return [p[i][0] + (p[i + 1][0] - p[i][0]) * f, p[i][1] + (p[i + 1][1] - p[i][1]) * f]; } r -= len[i]; }
}
// Arkadan öne sıra: kesişmeyen kutularda hangisinin önde olduğu kesindir, kalanı merkezine göre.
function paint(items) {
  const n = items.length, seen = new Uint8Array(n), mid = b => b.x + b.y + (b.w + b.h) / 2; items.sort((a, z) => mid(a.b) - mid(z.b));
  const behind = (a, z) => (a.x + a.w <= z.x + 1e-6 || a.y + a.h <= z.y + 1e-6) && !(z.x + z.w <= a.x + 1e-6 || z.y + z.h <= a.y + 1e-6);
  const visit = i => { if (seen[i]) return; seen[i] = 1; for (let j = 0; j < n; j++) if (!seen[j] && behind(items[j].b, items[i].b)) visit(j); items[i].f(); };
  for (let i = 0; i < n; i++) visit(i);
}
const outline = (b, color, fill) => { ctx.lineWidth = 3; poly([P(b.x, b.y), P(b.x + b.w, b.y), P(b.x + b.w, b.y + b.h), P(b.x, b.y + b.h)], fill, color); };
const wallShape = q => { const D = Core.DECOR[q.k]; return q.dir ? onLeft(q.x, q.x + D.w, q.y, q.y + D.h) : onBack(q.x, q.x + D.w, q.y, q.y + D.h); };
let puffs = [];
const puff = (x, y, t) => { puffs.push({ x, y, t, a: Math.random() * 6 }); if (puffs.length > 24) puffs.shift(); };

// o.edit: yerleşim kipi; o.pick: seçili eşya; o.ghost: sürüklenen eşyanın yeri; o.broom: elde süpürge; o.work: süpürme ilerlemesi
function draw(s, r, sel, t, frac, o = {}) {
  if (r !== room) { room = r; bgKey = ''; floats = []; puffs = []; }
  if (!W) return;
  fit(); hot = [];
  const R = s.rooms[room], key = [room, W, H, R.own, R.wall, R.floor, R.ac, Core.powered(s), nightAt(s.min), s.min < 1020 ? 0 : s.min < 1140 ? 1 : 2, document.fonts.status, loaded, held = o.ghost ? o.ghost.id : 0, s.decor.map(q => q.room === room && Core.DECOR[q.k].at !== 'yer' ? [q.id, q.x, q.y, q.dir].join('.') : '').join('')].join();
  clockAt = s.min; if (key !== bgKey) { drawBg(s); bgKey = key; }
  layout = room + '|' + s.desks.map(q => q.room === room ? [q.id, q.x, q.y, q.dir].join('.') : '').join('') + s.decor.map(q => q.room === room ? [q.id, q.x, q.y, q.dir].join('.') : '').join('');
  ctx = g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bg, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const { w, d } = dims(room), items = [], add = (b, f) => items.push({ b, f }), body = (x, y) => ({ x: x - 0.16, y: y - 0.16, w: 0.32, h: 0.32 }), at = q => o.ghost && o.ghost.id === q.id ? { ...q, ...o.ghost } : q;
  if (o.edit) { // zemin ızgarası ve dolu yerler
    ctx.lineWidth = 1; for (let x = 0; x <= w + 0.01; x += 0.5) line(P(x, 0), P(x, d), 'rgba(241,236,255,.16)', 1); for (let y = 0; y <= d + 0.01; y += 0.5) line(P(0, y), P(w, y), 'rgba(241,236,255,.16)', 1);
    for (const f of Core.fixtures(room)) outline({ x: f.x, y: f.y, w: f.w, h: f.h }, 'rgba(255,122,144,.5)', 'rgba(255,122,144,.12)'); outline({ x: 0, y: d - 0.85, w, h: 0.85 }, 'rgba(255,122,144,.3)', 'rgba(255,122,144,.08)');
  }
  const mine = s.decor.filter(q => q.room === room).map(at);
  for (const q of mine) if (q.id === held && Core.DECOR[q.k].at !== 'yer') decor(q);
  if (R.own) junk(R, t, o.work || new Map());
  for (const q of mine) { const D = Core.DECOR[q.k], b = decorBox(q); if (D.at === 'yer') add(b, () => decor(q)); if (o.edit) { const z = D.at === 'duvar' ? wallShape(q) : 0, [x, y] = z ? [(z[0][0] + z[2][0]) / 2, (z[0][1] + z[2][1]) / 2] : P(b.x + b.w / 2, b.y + b.h / 2, D.at === 'yer' ? 0.4 : 0); hot.push({ x, y, r: Math.max(20, u * (D.at === 'hali' ? 0.8 : 0.6)), id: q.id, low: D.at === 'hali' }); } }
  const spots = R.own && !R.shut && !o.edit ? Core.places(s, room) : null;
  if (spots) for (const [i, p] of spots) empty(i, p, sel === i);
  for (const k of s.desks) if (k.room === room) { const q = at(k); add(deskBox(q), () => desk(s, q, t, !o.edit && sel === k.slot)); }
  if (room === 0) { add({ x: w - 1.55, y: 0.1, w: 1.5, h: 3.05 }, () => counter(s, w, d)); if (!o.broom) add({ x: w - 0.7, y: 3.2, w: 0.4, h: 0.4 }, () => { const [x, y] = BROOM(w), h = u * 1.25; broom(x, y, 0.12, h); if (!o.edit) hot.push({ x: x + u * 0.05, y: y - h * 0.45, r: Math.max(20, u * 0.45), broom: true }); }); }
  let q = 0;
  for (const c of s.cust) {
    if (c.st === 'queue') { if (room === 0) { const x = 0.7 + q * 0.75, y = d - 0.45; q++; add(body(x, y), () => person(x, y, c, false, 0)); } continue; }
    if (c.room !== room || c.st === 'sit' || c.quiet) continue;
    const f = Math.min(1, (c.t + frac) / c.T), pt = pathAt(s, c, c.st === 'walk' ? f : 1 - f); if (pt) add(body(pt[0], pt[1]), () => person(pt[0], pt[1], c, false, t));
  }
  paint(items);
  if (o.edit) for (const q of [...s.desks.filter(v => v.room === room).map(at), ...mine]) if (q.id === o.pick) { const bad = Core.blocked(s, room, q.k ? { k: q.k, x: q.x, y: q.y, dir: q.dir } : { x: q.x, y: q.y, dir: q.dir }, q.id), color = bad ? '#ff7a90' : '#3fe3d2', fill = bad ? 'rgba(255,122,144,.3)' : 'rgba(63,227,210,.2)'; if (q.k && Core.DECOR[q.k].at === 'duvar') { ctx.lineWidth = 3; poly(wallShape(q), fill, color); } else outline(q.k ? decorBox(q) : deskBox(q), color, fill); }
  for (const c of s.cust) if (c.order && c.room === room && c.st === 'sit') { const k = s.desks.find(v => v.id === c.desk); if (k) { const [x, y] = P(...deskPoint(at(k), 0.7, 0.6), 1.95); bubble(x, y, c, t); } }
  if (!Core.powered(s)) { g.fillStyle = 'rgba(8,5,20,.55)'; g.fillRect(0, 0, W, H); }
  if (!R.own || R.shut) { g.fillStyle = 'rgba(14,9,32,.62)'; g.fillRect(0, 0, W, H); const [x, y] = P(w / 2, d / 2, 0.6); u = Math.max(u, 40); tag(x, y, R.own ? 'Bu alan kapalı' : 'Açılış: ' + Core.ROOMS[room].price.toLocaleString('tr-TR') + ' TL', '#ffcb77'); }
  floats = floats.filter(f => t - f.t < 1400);
  for (const f of floats) { const k = (t - f.t) / 1400, [x, y] = P(f.x, f.y, f.z); g.globalAlpha = Math.min(1, 2.4 - k * 2.4); g.font = `700 ${Math.max(16, u * 0.38)}px Saira, sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#1a1433'; const yy = y - (calm ? 0 : k * u * 0.9); g.strokeText(f.text, x, yy); g.fillStyle = '#ffcb77'; g.fillText(f.text, x, yy); g.globalAlpha = 1; }
  puffs = puffs.filter(f => t - f.t < 500);
  for (const f of puffs) { const k = (t - f.t) / 500, z = u * (0.25 + k * 0.45); g.globalAlpha = (1 - k) * 0.8; sprite('toz', f.x - z / 2 + Math.cos(f.a) * k * u * 0.4, f.y - z / 2 - k * u * 0.25, z, z * 0.85); g.globalAlpha = 1; }
  if (o.broom && o.broom.x !== undefined) broom(o.broom.x, o.broom.y + u * 0.15, o.broom.a, Math.max(62, u * 1.5));
}
// Ekran noktasının zemindeki ve duvardaki karşılığı.
const ground = (X, Y) => { const a = (X - ox) / (0.866 * u), e = (Y - oy) / (0.5 * u); return [(a + e) / 2, (e - a) / 2]; };
const onWall = (X, Y) => { const dir = X < ox ? 1 : 0, along = Math.abs(X - ox) / (0.866 * u); return { dir, x: along, z: (oy + along * 0.5 * u - Y) / u }; };
function hit(x, y, only) {
  let best = null, bd = 1e9;
  for (const h of hot) { if (only && !only(h)) continue; const q = Math.hypot(h.x - x, h.y - y) / h.r - (h.order ? 0.5 : h.low ? -1 : 0); if (Math.hypot(h.x - x, h.y - y) < h.r && q < bd) { bd = q; best = h; } }
  return best;
}
const float = (x, y, z, text, t) => { floats.push({ x, y, z, text, t }); if (floats.length > 30) floats.shift(); };
return { draw, resize, hit, float, puff, ground, onWall, cv, PAINT, THEME, pic, map: Art.map.s, unit: () => u, hotspots: () => hot };
})();
