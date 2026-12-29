// Adadaki yerler. Her şey kodla kurulur: k = düz parçalar, i = ışıklı parçalar, c = kıpırdayanlar, L = yazılı levhalar.
import * as THREE from '../vendor/three.module.min.js';
import { Yapici, Levhalar, tohumlu, fbm, yumusak } from './yapici.js';
import { YER, ARENA, YOLLAR, PIST, yukseklik, kiyi, arenaDis, yolaUzak } from './arazi.js';

const YZ = '"Overpass","Segoe UI",sans-serif';
function levhaCiz(L, veri) {
  const yaz = (c, t, x, y, px, renk, kalin = 900, ek = '') => { c.font = `${ek} ${kalin} ${px}px ${YZ}`; c.fillStyle = renk; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); };
  L.ciz('iz', 640, 288, (c, w, h) => { c.fillStyle = '#12142c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a3070'; c.lineWidth = 2; for (let i = 0; i <= w; i += 40) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); } for (let i = 4; i <= h; i += 40) { c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
    c.save(); c.transform(1, 0, -.2, 1, 40, 0); yaz(c, 'İ', w / 2 - 62, h / 2 + 24, 220, '#4be6ff'); yaz(c, 'Z', w / 2 + 52, h / 2 + 24, 220, '#ff4f9e'); c.restore(); });
  L.ciz('garaj', 1000, 200, (c, w, h) => { c.fillStyle = '#23323a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f0b93a'; c.lineWidth = 9; c.strokeRect(14, 14, w - 28, h - 28); yaz(c, veri.garaj.toLocaleUpperCase('tr'), w / 2, h / 2 + 12, 136, '#ffd462'); });
  L.ciz('ralli', 760, 190, (c, w, h) => { c.fillStyle = '#26424f'; c.fillRect(0, 0, w, h); yaz(c, veri.ralli.toLocaleUpperCase("tr"), w / 2, h / 2 + 10, 94, '#fff1d0', 800); });
  L.ciz('hotel', 1100, 190, (c, w, h) => { c.fillStyle = '#24493a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d3aa57'; c.lineWidth = 8; c.strokeRect(12, 12, w - 24, h - 24); yaz(c, veri.hotel.toUpperCase(), w / 2, h / 2 + 11, 126, '#f0cd80', 800); });
  veri.yapimcilar.forEach((ad, i) => L.ciz('yelken' + i, 340, 130, (c, w, h) => { c.fillStyle = '#f7f1e2'; c.fillRect(0, 0, w, h); yaz(c, ad.toLocaleUpperCase('tr'), w / 2, h / 2 + 6, ad.length > 6 ? 68 : 84, ['#2f5f78', '#a4481f', '#3c6b45'][i % 3], 800); }));
  for (let n = 0; n < 4; n++) L.ciz('ilan' + n, 120, 150, (c, w, h) => { c.fillStyle = ['#fffdf6', '#fdf2cf', '#fffdf6', '#e4eff2'][n]; c.fillRect(0, 0, w, h); c.fillStyle = ['#a4481f', '#2f5f78', '#2f5f78', '#a4481f'][n]; c.fillRect(14, 20, 70, 16); c.fillStyle = '#7e8689'; for (let i = 0; i < 5; i++) c.fillRect(14, 54 + i * 17, [90, 82, 92, 70, 44][i], 6); });
}

const TEN = [0xe8b893, 0xd39b74, 0xb97f58, 0xf0c6a2];
function insan(c, x, y, z, ry, { ust, alt = 0x3f4b63, sac = 0x4a342a, ten = 0, bavul, sapka, boy = 1, cins = 0 }) {
  c.can = [x * 3.1 + z * 1.7, .03, .035, y]; c.git(x, y, z, ry, boy);
  for (const s of [-1, 1]) { c.kutu(.2, .66, .22, s * .13, .05, 0, alt); c.kutu(.21, .1, .34, s * .13, 0, .05, 0xf2efe8); }
  c.kutu(.56, .62, .34, 0, .68, 0, ust); if (cins) c.kutu(.62, .3, .38, 0, .52, 0, ust);
  for (const s of [-1, 1]) c.kutu(.15, .56, .18, s * .36, .72, .03, ust, { rz: s * .12 });
  c.boru(.09, .1, .1, 6, 0, 1.28, 0, TEN[ten]); c.kutu(.4, .4, .38, 0, 1.36, 0, TEN[ten]);
  c.kutu(.46, .2, .44, 0, 1.64, -.02, sac); c.kutu(.46, .36, .16, 0, 1.4, -.19, sac); if (cins) { c.kutu(.1, .46, .3, .2, 1.3, -.08, sac); c.kutu(.1, .46, .3, -.2, 1.3, -.08, sac); }
  if (sapka) { c.boru(.25, .27, .2, 8, 0, 1.76, 0, sapka); c.kutu(.36, .05, .22, 0, 1.76, .26, sapka); }
  if (bavul) { c.kutu(.34, .62, .5, .62, .1, .02, bavul, { ao: false }); c.kutu(.05, .42, .3, .62, .7, .02, 0x8b8f92, { ao: false }); c.kutu(.36, .06, .52, .62, .34, .02, 0xe6d9b8, { ao: false }); }
  c.don(); c.can = [0, 0, 0, 0];
}
const saksi = (k, x, y, z, r = .34, yap = 0x4f7f45) => { k.boru(r, r * .72, r * 1.3, 8, x, y, z, 0xb9643f); k.top(r * 1.25, x, y + r * 2.2, z, yap, { ao: false }); k.top(r * .8, x + r * .6, y + r * 2.9, z - r * .2, 0x679a52, { ao: false }); };
const lamba = (k, i, x, y, z, ry = 0) => { k.git(x, y, z, ry); k.boru(.07, .11, 4, 6, 0, 0, 0, 0x3d4a50); k.kutu(.09, .09, 1.1, 0, 3.95, .5, 0x3d4a50); k.kutu(.34, .14, .5, 0, 3.86, 1, 0x3d4a50); const o = i.m; i.m = k.m; i.kutu(.24, .05, .38, 0, 3.8, 1, 0xfff0c4); i.m = o; k.don(); };
function araba(k, renk) { k.kutu(1.5, .62, 3.3, 0, .36, 0, renk); k.kutu(1.34, .56, 1.85, 0, .96, -.15, 0x35464f); k.kutu(1.38, .1, 1.7, 0, 1.5, -.15, renk); for (const s of [-1, 1]) { k.kutu(.1, .56, .12, s * .64, .96, .3, renk); for (const t of [-1, 1]) k.boru(.36, .36, .26, 10, s * .78 + .13, .36, t * 1.05, 0x23272b, { rz: Math.PI / 2, ao: false }); k.kutu(.34, .16, .06, s * .48, .62, 1.66, 0xfff3cf); k.kutu(.3, .14, .06, s * .52, .66, -1.67, 0xc23b2e); } k.kutu(1.54, .16, .14, 0, .34, 1.62, 0x3a4348); k.kutu(1.54, .16, .14, 0, .34, -1.62, 0x3a4348); }

function ev(k, i, x, z, ry, t, r) {
  const y = yukseklik(x, z) - .15, w = 3.4 + r() * 1.1, d = 3 + r() * .9, h = 2.5 + (r() > .62 ? 1.9 : 0), D = [0xf2e8d5, 0xe9d3b4, 0xd9e2de, 0xf0d9cf, 0xe5dcb9][t % 5], C = [0xc8765a, 0xb8694f, 0xd08a68, 0xa5614c][t % 4];
  k.git(x, y, z, ry); k.kutu(w + .2, .35, d + .2, 0, 0, 0, 0xa89f92); k.kutu(w, h, d, 0, .2, 0, D);
  k.besik(d, 1.25, w, 0, h + .2, 0, C, D, { ry: Math.PI / 2, sacak: .32, kalin: .2 });
  k.kutu(.42, 1.1, .42, w * .26, h + .75, -d * .16, 0xc9a58c, { ao: false }); k.kutu(.52, .12, .52, w * .26, h + 1.85, -d * .16, 0x7c6a60, { ao: false });
  k.kutu(.72, 1.4, .1, -w * .2, .3, d / 2 + .03, [0x47707c, 0x7a4a33, 0x5d7a4d][t % 3]); k.kutu(.95, .1, .5, -w * .2, 1.8, d / 2 + .2, C);
  for (let kat = 0; kat < (h > 3 ? 2 : 1); kat++) for (const s of kat ? [-.24, .24] : [.24]) { const wy = 1.05 + kat * 1.85; for (const u of [-1, 1]) if (kat || u < 0) { k.kutu(.86, .92, .08, w * -s, wy - .06, -d / 2 - .02, 0xfbf8f0); k.kutu(.64, .7, .1, w * -s, wy + .05, -d / 2 - .03, 0x5c7f8e); for (const q of [-1, 1]) k.kutu(.24, .8, .07, w * -s + q * .55, wy, -d / 2 - .05, [0x47707c, 0x8b5a3c, 0x5d7a4d][t % 3]); break; } k.kutu(.86, .92, .08, w * s, wy - .06, d / 2 + .02, 0xfbf8f0); k.kutu(.64, .7, .1, w * s, wy + .05, d / 2 + .03, 0x5c7f8e); for (const q of [-1, 1]) k.kutu(.24, .8, .07, w * s + q * .55, wy, d / 2 + .05, [0x47707c, 0x8b5a3c, 0x5d7a4d][t % 3]); }
  for (const s of [-1, 1]) { k.kutu(.08, .8, .74, s * (w / 2 + .02), 1.05, 0, 0xfbf8f0); k.kutu(.1, .6, .54, s * (w / 2 + .03), 1.15, 0, 0x5c7f8e); }
  k.don(); return [w, d, y];
}

function arena(k, i, c, L) {
  const { x, z, y } = YER.iz, t = y - 2, { hw, hd, c: ch } = ARENA; k.git(x, t, z); i.m = k.m; c.m = k.m.clone();
  const kose = o => { const e = .4142 * o, W = hw + o, H = hd + o; return [[W, hd - ch + e], [hw - ch + e, H], [-(hw - ch + e), H], [-W, hd - ch + e], [-W, -(hd - ch + e)], [-(hw - ch + e), -H], [hw - ch + e, -H], [W, -(hd - ch + e)]]; };
  const profil = [[0, 0, 0], [0, .85, 0x2a2e57], [.3, .85, 0xe7e3d8], [.3, .7, 0xb9b4a8], [1.2, .7, 0xcfc9bb], [1.2, 1.25, 0x9fb0b8], [2.05, 1.25, 0xd8d2c4], [2.05, 1.8, 0x9fb0b8], [2.9, 1.8, 0xd8d2c4], [2.9, 2.75, 0xb7b2a6], [3.5, 2.75, 0xf2efe6], [3.75, 1.4, 0xc9c4b7]];
  const yuzey = (Y, o1, y1, o2, y2, renk, kenar) => { const A = kose(o1), B = kose(o2), p = []; for (let n = 0; n < 8; n++) { if (kenar && !kenar(n)) continue; const m = (n + 1) % 8, a = [A[n][0], y1, A[n][1]], b = [A[m][0], y1, A[m][1]], d = [B[n][0], y2, B[n][1]], e = [B[m][0], y2, B[m][1]]; p.push(...a, ...b, ...d, ...b, ...e, ...d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); Y.ekle(g, renk, { ao: false }); };
  for (let n = 1; n < profil.length; n++) yuzey(k, profil[n - 1][0], profil[n - 1][1], profil[n][0], profil[n][1], profil[n][2]);
  yuzey(i, -.03, .5, -.03, .66, 0x46dcf2, n => n > 1 && n < 5); yuzey(i, -.03, .5, -.03, .66, 0xf2559a, n => n < 2 || n > 4);
  yuzey(i, 3.56, 2.42, 3.6, 2.2, 0x3fc8de, n => n > 1 && n < 5); yuzey(i, 3.56, 2.42, 3.6, 2.2, 0xe84f92, n => n < 2 || n > 4);
  const zeminK = kose(0), tp = []; for (let n = 0; n < 8; n++) { const m = (n + 1) % 8; tp.push(0, 0, 0, zeminK[m][0], 0, zeminK[m][1], zeminK[n][0], 0, zeminK[n][1]); } const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); i.ekle(tg, 0x171a3a, { y: .02 });
  for (let a = -9; a <= 9; a++) { const b = Math.min(hd, hd - ch + (hw - Math.abs(a))); i.kutu(.035, .01, b * 2, a, .025, 0, 0x343b7e); } for (let a = -6; a <= 6; a++) { const b = Math.min(hw, hw - ch + (hd - Math.abs(a))); i.kutu(b * 2, .01, .035, 0, .025, a, 0x343b7e); }
  // merdivenli iki giriş
  for (const s of [-1, 1]) { for (let n = 0; n < 5; n++) k.kutu(1.7, .36 * n + .5, .56, 0, .4, s * (hd + .55 + n * .52), 0xe9e4d8, { ao: false }); }
  k.kutu(.4, 3.4, .5, -1.5, 2, hd + 3.2, 0x2a2e57); k.kutu(.4, 3.4, .5, 1.5, 2, hd + 3.2, 0x2a2e57); k.kutu(3.7, .55, .6, 0, 5.2, hd + 3.2, 0x2a2e57); i.kutu(.1, 3.1, .1, -1.5, 2.1, hd + 3.5, 0x46dcf2); i.kutu(.1, 3.1, .1, 1.5, 2.1, hd + 3.5, 0xf2559a); i.kutu(1.6, .1, .1, -.8, 5.42, hd + 3.52, 0x46dcf2); i.kutu(1.6, .1, .1, .8, 5.42, hd + 3.52, 0xf2559a);
  // skor tabelası
  for (const s of [-1, 1]) { k.kutu(.36, 4.4, .36, s * 2.6, 1.8, -hd - 3.3, 0x46505c); k.cubuk([s * 2.6, 1.8, -hd - 5], [s * 2.6, 5.4, -hd - 3.4], .2, 0x46505c); } k.kutu(7.4, 3.5, .5, 0, 4, -hd - 3.25, 0x2b3040); L.as('iz', 7, 3.15, k.m, { y: 5.75, z: -hd - 2.97 });
  // ışık kuleleri
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const px = a * (hw + 2.2), pz = b * (hd + 2.2); k.git(px, 1.6, pz, Math.atan2(-px, -pz)); k.boru(.13, .2, 5.6, 6, 0, 0, 0, 0x5b6670); k.kutu(1.9, 1, .24, 0, 5.4, .1, 0x3b444d, { rx: .35 }); i.m = k.m; for (const u of [-.6, 0, .6]) i.kutu(.46, .7, .06, u, 5.5, .3, 0xfffbe8, { rx: .35 }); k.don(); i.m = k.m; }
  // seyirci
  const r = tohumlu(12), Rk = [0xe2674a, 0x4a8fa8, 0xf0c04c, 0xf5f0e4, 0x7c5a9c, 0x4c9a72, 0xd8547f];
  for (let n = 0; n < 92; n++) { const kat = n % 3, o = [.8, 1.65, 2.5][kat], yy = [.7, 1.25, 1.8][kat], A = kose(o), e = Math.floor(r() * 8), f = .06 + r() * .88, a = A[e], b = A[(e + 1) % 8], sx = a[0] + (b[0] - a[0]) * f, sz = a[1] + (b[1] - a[1]) * f; if (Math.abs(sx) < 1.3) continue; c.can = [r() * 6.3, r() > .7 ? .22 : .04, .03, t + yy]; const q = Rk[Math.floor(r() * 7)]; c.kutu(.4, .52, .32, sx, yy, sz, q); c.kutu(.26, .27, .26, sx, yy + .55, sz, TEN[n % 4]); c.kutu(.29, .11, .29, sx, yy + .76, sz, [0x3a2a22, 0x7a4a2a, 0x222831, 0xd0a050][n % 4]); }
  c.can = [0, 0, 0, 0]; k.don();
}

function garaj(k, i, c, L) {
  const { x, z, y } = YER.garaj; k.git(x, y, z, .1); i.m = k.m; c.m = k.m.clone(); const W = 9.6, H = 4.5, D = 6.6, on = D / 2, KR = 0xe8d8b8, TK = 0x5d9488, a0 = -3.9, a1 = 1.1, ak = 3.35;
  k.kutu(W + 4.4, .16, D + 5, .6, -.04, .9, 0xb9b3a8); for (let n = 0; n < 4; n++) k.kutu(.05, .012, D + 5, -3.6 + n * 2.9, .12, .9, 0x969086, { ao: false });
  const duvar = (w, d, X, Z) => { k.kutu(w, 1.35, d, X, .1, Z, TK); k.kutu(w, H - 1.35, d, X, 1.45, Z, KR); };
  duvar(W, .3, 0, -on + .15); duvar(.3, D, -W / 2 + .15, 0); duvar(.3, D, W / 2 - .15, 0); duvar(a0 + W / 2, .3, (a0 - W / 2) / 2, on - .15); duvar(W / 2 - a1, .3, (a1 + W / 2) / 2, on - .15);
  k.kutu(a1 - a0, H - ak, .3, (a0 + a1) / 2, ak + .1, on - .15, KR);
  for (const [X, Y, w, h] of [[-4.45, 2.6, .5, .35], [-4.2, 2.3, .34, .22], [4.2, 1.7, .6, .3], [3.9, 1.45, .36, .22]]) k.kutu(w, h, .04, X, Y, on + .01, 0xb8694a, { ao: false });
  // kepenk: üstte sarılı kasa, yarıya inmiş dilimler
  k.kutu(a1 - a0 + .3, .55, .5, (a0 + a1) / 2, ak - .3, on + .1, 0x7d878c); for (let n = 0; n < 6; n++) k.kutu(a1 - a0, .15, .12, (a0 + a1) / 2, ak - .48 - n * .17, on - .02, n % 2 ? 0xaab4b8 : 0x8f9a9f, { ao: false }); k.kutu(a1 - a0, .12, .18, (a0 + a1) / 2, ak - 1.5, on, 0x59646a, { ao: false });
  for (const X of [a0, a1]) k.kutu(.14, ak, .24, X, .1, on, 0x59646a);
  // içerisi
  i.kutu(W - .7, .04, D - .7, 0, .1, 0, 0x4c5560); i.kutu(W - .7, H - .4, .04, 0, .2, -on + .34, 0x2f4c55); i.kutu(.04, H - .4, D - .7, -W / 2 + .34, .2, 0, 0x2a3f49);
  k.kutu(2.9, .03, 1.7, -1.2, .14, 1.4, 0x9f3b30, { ao: false }); k.kutu(2.5, .035, 1.3, -1.2, .145, 1.4, 0xc9884a, { ao: false }); k.kutu(1.6, .04, .7, -1.2, .15, 1.4, 0x8a2f2a, { ao: false });
  [[-2.9, 0x6fe0ff, 0x4aa8e8], [-.9, 0xffb870, 0xf0884a], [.7, 0x9af0b0, 0x54c890]].forEach(([X, m, g]) => { k.kutu(1.6, .1, .8, X, .92, .1, 0x9a6b42); for (const s of [-.7, .7]) k.kutu(.1, .85, .7, X + s, .1, .1, 0x5a4634); k.kutu(1.02, .7, .1, X, 1.16, -.1, 0x1d2226); i.kutu(.92, .58, .03, X, 1.22, -.03, m); i.kutu(1.5, .02, .55, X, 1.03, .25, g); k.kutu(.36, .72, .6, X + .62, 1.02, -.05, 0x20262b); i.kutu(.05, .6, .04, X + .62, 1.08, .27, g);
    k.kutu(.62, .85, .16, X, .75, 1.2, 0xc33a34); k.kutu(.2, .85, .17, X, .75, 1.21, 0x24282c); k.kutu(.62, .14, .6, X, .6, .95, 0x24282c); k.boru(.05, .05, .5, 6, X, .12, .95, 0x24282c); k.kutu(.4, .38, .36, X, 1.42, .98, [0x3a2a22, 0xb0642e, 0x32505c][X < -2 ? 0 : X < 0 ? 1 : 2]); i.kutu(1.7, .012, 1.4, X, .16, 1.9, g === 0x4aa8e8 ? 0x55707f : 0x6d6a5c); });
  i.kutu(.5, .08, .5, -1.4, 3.1, .6, 0xfff0c0);
  // cephe: kapı, pencere, tabela
  k.kutu(1.15, 2.35, .12, 2.15, .1, on + .02, 0x7a4a30); k.kutu(.85, .8, .14, 2.15, 1.45, on + .03, 0x3b2a20); i.kutu(.72, .66, .02, 2.15, 1.52, on + .11, 0xffd894); k.top(.07, 2.55, 1.2, on + .14, 0xe0b04a, { ao: false }); k.kutu(1.4, .16, .7, 2.15, .02, on + .45, 0x9b958a);
  k.kutu(1.45, 1.15, .1, 3.75, 1.75, on + .02, 0xf5f0e2); i.kutu(1.2, .9, .03, 3.75, 1.87, on + .07, 0x8fdcf0); for (const s of [-.3, .3]) k.kutu(.06, .95, .06, 3.75 + s, 1.85, on + .1, 0x59646a, { ao: false }); k.kutu(1.6, .12, .3, 3.75, 1.68, on + .12, 0xf5f0e2, { ao: false });
  k.kutu(6.5, 1.36, .22, -1.2, 4.02, on + .3, 0x23323a, { ao: false }); L.as('garaj', 6.3, 1.26, k.m, { x: -1.2, y: 4.7, z: on + .42 }); for (const s of [-3, -.6, 1.8]) { k.cubuk([s - .6, 5.35, on + .1], [s - .6, 5.75, on + .75], .06, 0x3d4a50, { ao: false }); k.kutu(.4, .16, .3, s - .6, 5.62, on + .8, 0x3d4a50, { ao: false }); i.kutu(.3, .03, .2, s - .6, 5.6, on + .8, 0xfff0c0); }
  // çatı: korkuluk, depo, çanak, klima, çamaşır ipi
  k.kutu(W + .3, .25, D + .3, 0, H + .1, 0, 0x9a8c7c, { ao: false }); for (const s of [-1, 1]) { k.kutu(W + .3, .5, .24, 0, H + .3, s * on, 0xf0e3c8, { ao: false }); k.kutu(.24, .5, D + .3, s * W / 2, H + .3, 0, 0xf0e3c8, { ao: false }); }
  k.git(-3, H + .35, -1.6); for (const [a, b] of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]) k.kutu(.1, .8, .1, a, 0, b, 0x5a6469, { ao: false }); k.boru(.8, .8, 1.5, 12, 0, .8, 0, 0x4f87a6, { ao: false }); k.boru(.3, .8, .25, 12, 0, 2.3, 0, 0x3f7391, { ao: false }); k.don();
  k.git(3.3, H + .35, -1.2, .7); k.boru(.05, .05, 1, 6, 0, 0, 0, 0x5a6469, { ao: false }); k.boru(.95, .3, .3, 12, 0, 1, .1, 0xe9ecec, { rx: 1, ao: false }); k.cubuk([0, 1.1, .2], [0, 1.75, .8], .05, 0x5a6469, { ao: false }); k.don();
  k.kutu(1.2, .85, .8, .6, H + .35, -2, 0xdfe3e2, { ao: false }); k.boru(.3, .3, .05, 10, .6, H + .75, -1.62, 0x5a6469, { rx: Math.PI / 2, ao: false });
  k.kutu(.08, 1.7, .08, -1.4, H + .35, .9, 0x7a5a40, { ao: false }); k.kutu(.08, 1.7, .08, 3.9, H + .35, .9, 0x7a5a40, { ao: false }); k.cubuk([-1.4, H + 1.95, .9], [3.9, H + 1.95, .9], .03, 0xeeeeee, { ao: false });
  [[-.6, 0xd8644a], [.4, 0xf4f1ea], [1.3, 0x5d86a0], [2.2, 0xf0c050], [3.1, 0xf4f1ea]].forEach(([X, r], n) => { c.can = [n, 0, .0, 0]; c.kutu(.62, .8, .05, X, H + 1.12, .9, r); }); c.can = [0, 0, 0, 0];
  // önü: lastikler, bisiklet, kasalar, direk
  for (const [X, Y, Z] of [[-5.5, .3, 3], [-5.5, .62, 3], [-5.5, .94, 3.02], [-5.9, .3, 2.1]]) k.halka(.42, .19, X, Y, Z, 0x2b2f33, { rx: Math.PI / 2, ao: false });
  k.git(-5.15, .1, .4, .12); for (const Z of [-.75, .75]) k.halka(.5, .045, 0, .55, Z, 0x2b2f33, { ry: Math.PI / 2, ao: false }); for (const [a, b] of [[[0, .55, -.75], [0, 1.05, -.2]], [[0, 1.05, -.2], [0, 1.1, .5]], [[0, 1.1, .5], [0, .55, .75]], [[0, 1.05, -.2], [0, .5, 0]], [[0, .5, 0], [0, 1.1, .5]], [[0, .5, 0], [0, .55, -.75]], [[0, 1.1, .5], [0, 1.35, .45]]]) k.cubuk(a, b, .07, 0x3f7fae, { ao: false }); k.kutu(.16, .07, .36, 0, 1.12, -.25, 0x2b2f33, { ao: false }); k.kutu(.6, .05, .05, 0, 1.35, .45, 0x2b2f33, { ao: false }); k.don();
  k.kutu(.9, .8, .8, 5.6, .1, 1.7, 0xc79a62); k.kutu(.8, .65, .7, 5.65, .9, 1.65, 0xd6ab74, { ry: .3 }); k.kutu(.6, 1, .9, 5.7, .1, .6, 0x2a3036); i.kutu(.04, .8, .06, 5.72, .2, 1.07, 0xff6f5a); saksi(k, 1.35, .1, on + .5, .3);
  // tek sıra müşteri
  [[1.75, { ust: 0x8a62b4, sac: 0x39b5ae, alt: 0xe8dfc8 }], [2.85, { ust: 0x5f86ac, sac: 0xa8502c, alt: 0x2d3340, cins: 1 }], [3.95, { ust: 0xa9b56a, sac: 0xd8d4cc, alt: 0x6b5a48, ten: 1, sapka: 0x7a6a55 }], [5.05, { ust: 0xe0704a, sac: 0x2c2420, alt: 0x44546c, ten: 2 }], [6.15, { ust: 0xf0c552, sac: 0x5a3a26, alt: 0x3a4a5c, cins: 1, boy: .88 }], [7.2, { ust: 0x4c7d6a, sac: 0x3a2a22, alt: 0x7c6a58, ten: 3 }]].forEach(([X, o], n) => insan(c, X, .12, 4.75 + Math.sin(n * 1.7) * .12, -Math.PI / 2 + .1, o));
  for (let n = 0; n < 4; n++) { k.boru(.06, .1, .9, 6, 1.4 + n * 2, .12, 5.45, 0xd8b04a); if (n < 3) k.cubuk([1.4 + n * 2, .92, 5.45], [3.4 + n * 2, .92, 5.45], .05, 0xa4402f); }
  lamba(k, i, -6.4, .05, 4.6, .4); k.don();
}

function dagOteli(k, i, c, L) {
  const { x, z, y } = YER.ralli; k.git(x, y, z, -.12, .92); i.m = k.m; c.m = k.m.clone(); const T = 0x6d4530, T2 = 0x8a5a3c, A = 0x4c2f22, W = 12, D = 7, on = D / 2;
  k.kutu(W + .6, 1.3, D + .4, 0, -.4, 0, 0x8d8a88); for (let n = 0; n < 22; n++) k.kutu(.7 + (n % 3) * .25, .36, .1, -W / 2 + .2 + (n * 1.37) % W, (n % 3) * .36 - .1, on + .2, n % 2 ? 0x9e9a96 : 0x7c7a7a);
  for (let n = 0; n < 13; n++) k.kutu(W + (n % 2 ? .0 : .1), .4, D, 0, .9 + n * .4, 0, n % 2 ? T : T2, { ao: false });
  for (const X of [-W / 2, W / 2]) for (const Z of [-on, on]) k.kutu(.42, 5.3, .42, X, .8, Z, A, { ao: false });
  k.besik(W + .6, 3.1, D, 0, 6.05, 0, A, T, { sacak: .9, kalin: .26, kar: .42 });
  for (const s of [-1, 1]) k.cubuk([0, 8.7, on + .45], [s * 5.6, 6.1, on + .45], .28, A, { ao: false }); k.kutu(.26, 2.6, .26, 0, 6.1, on + .1, A, { ao: false }); k.kutu(7, .24, .26, 0, 6.6, on + .12, A, { ao: false });
  const pen = (X, Y, w, h) => { k.kutu(w + .3, h + .3, .14, X, Y - .15, on + .06, 0xe2c79a, { ao: false }); i.kutu(w, h, .05, X, Y, on + .13, 0xffd183); k.kutu(.08, h, .08, X, Y, on + .17, A, { ao: false }); k.kutu(w, .08, .08, X, Y + h * .55, on + .17, A, { ao: false }); };
  for (const X of [-4.5, -2.7, 2.7, 4.5]) pen(X, 1.6, 1.1, 1.35); for (const X of [-4.5, -2.4, 0, 2.4, 4.5]) pen(X, 4.2, 1.05, 1.2); for (const X of [-1.1, 1.1]) pen(X, 6.95, .95, .8);
  k.kutu(W + 1.4, .22, 1.7, 0, 3.55, on + .75, A, { ao: false }); k.kutu(W + 1.4, .12, 1.5, 0, 3.77, on + .75, 0xeef4f9, { ao: false }); k.kutu(W + 1.4, .14, .14, 0, 4.55, on + 1.55, A, { ao: false }); for (let n = 0; n <= 26; n++) k.kutu(.09, .9, .09, -W / 2 - .65 + n * .512, 3.7, on + 1.55, n % 13 ? T2 : A, { ao: false });
  for (const X of [-6.4, -3.1, 3.1, 6.4]) { k.kutu(.3, 3.5, .3, X, 0, on + 1.45, A); k.kutu(.6, .5, .6, X, -.1, on + 1.45, 0x8d8a88); }
  // giriş sundurması ve tabela
  k.besik(5, 1.5, 2.5, 0, 3.25, on + 1.7, A, T2, { sacak: .5, kalin: .2, kar: .32 }); for (const s of [-1, 1]) k.kutu(.32, 3.3, .32, s * 2.1, 0, on + 2.8, A); L.as('ralli', 3.4, .85, k.m, { y: 3.42, z: on + 3.13 }); k.kutu(3.6, 1, .12, 0, 2.92, on + 3.03, A, { ao: false });
  k.kutu(1.9, 2.2, .14, 0, .6, on + .1, 0x8e3b2c, { ao: false }); for (const s of [-.45, .45]) i.kutu(.6, 1.2, .04, s, 1.3, on + .19, 0xffd183); for (let n = 0; n < 3; n++) k.kutu(3.2, .24, .5, 0, .38 - n * .24, on + 1.7 + n * .5, 0xd9dde0, { ao: false }); k.kutu(1.6, .05, 1.1, 0, .04, on + 3, 0x9b3a30, { ao: false });
  k.kutu(1.5, 5.4, 1.3, 3.9, 5, -1.2, 0x8d8a88, { ao: false }); k.kutu(1.8, .3, 1.6, 3.9, 10.3, -1.2, 0x6f6d6d, { ao: false }); k.kutu(1.7, .22, 1.5, 3.9, 10.6, -1.2, 0xf6f9fb, { ao: false });
  for (let n = 0; n < 15; n++) i.top(.1, -7 + n, 3.35 - .22 * Math.sin((n % 5) / 4 * Math.PI), on + 1.72, [0xffd27a, 0xff8a6a, 0x8fe0ff][n % 3]);
  // önü: kırmızı araç, kardan adam, odunlar, çit
  k.git(8.3, .1, 1.6, .35); araba(k, 0xc23a30); k.kutu(1.2, .2, 1.7, 0, 1.6, -.15, 0x2f363a, { ao: false }); k.kutu(1, .16, 1.4, 0, 1.8, -.15, 0xf6f9fb, { ao: false }); k.don();
  k.git(-1.1, 0, -.3); k.top(.62, -4.3, .5, 6.3, 0xf6f9fb, { d: 1 }); k.top(.44, -4.3, 1.35, 6.3, 0xf6f9fb, { d: 1, ao: false }); k.top(.3, -4.3, 1.95, 6.3, 0xf6f9fb, { d: 1, ao: false }); k.boru(.01, .07, .36, 5, -4.3, 1.95, 6.55, 0xe8843a, { rx: Math.PI / 2, ao: false }); k.boru(.24, .24, .3, 8, -4.3, 2.18, 6.3, 0x2c3238, { ao: false }); k.boru(.38, .38, .05, 8, -4.3, 2.16, 6.3, 0x2c3238, { ao: false }); k.halka(.3, .08, -4.3, 1.68, 6.3, 0xc23a30, { rx: Math.PI / 2, ao: false });
  k.don(); for (let n = 0; n < 9; n++) k.boru(.18, .18, 1.3, 7, -7.3 + (n % 5) * .36 + (n > 4 ? .18 : 0), .2 + (n > 4 ? .32 : 0), 2.4, 0xb58352, { rx: Math.PI / 2, ao: false });
  insan(c, -1.35, .05, 6.5, .95, { ust: 0x3f8fb0, alt: 0x2d3340, sapka: 0xd8543f }); insan(c, -.35, .05, 6.45, -.6, { ust: 0xe8b13f, alt: 0x5a4a6a, cins: 1, sac: 0x8a5a30, sapka: 0xf4f1ea }); insan(c, 2.9, .05, 6.55, -.9, { ust: 0xc9524a, alt: 0x2d3340, bavul: 0x3d6b5a, sapka: 0x37586a });
  k.don();
}

export const HAT = { alt: [PIST[1][0] - 5.4, PIST[1][1] - 2.7], ust: [PIST[0][0] - 3.4, PIST[0][1] - 1.2] };
function telesiyej(k) {
  const a = HAT.alt, b = HAT.ust, n = 5, ya = yukseklik(...a), yb = yukseklik(...b), yon = Math.atan2(b[0] - a[0], b[1] - a[1]); HAT.yon = yon; HAT.k = [];
  for (let q = 0; q <= n; q++) { const u = q / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, y0 = yukseklik(x, z), y = Math.max(y0 + (q && q < n ? 4 : 3.4), ya + 3.4 + (yb - ya) * u); HAT.k.push([x, y, z]); k.git(x, y0 - .4, z, yon);
    k.boru(.16, .28, y - y0 + .4, 7, 0, 0, 0, 0x3f5562, { ao: false }); k.kutu(2.9, .22, .3, 0, y - y0 + .3, 0, 0x3f5562, { ao: false }); for (const s of [-1.3, 1.3]) k.kutu(.14, .3, .9, s, y - y0 + .12, 0, 0x2c3a43, { ao: false }); k.don(); }
  for (let q = 0; q < n; q++) for (const s of [-1.3, 1.3]) { const f = p => [p[0] + Math.cos(yon) * s, p[1] + .02, p[2] - Math.sin(yon) * s]; k.cubuk(f(HAT.k[q]), f(HAT.k[q + 1]), .055, 0x2c3a43, { ao: false }); }
  for (const [p, y] of [[a, ya], [b, yb]]) { k.git(p[0], y - .3, p[1], yon); k.kutu(3.6, 1.2, 2.6, 0, 0, 0, 0x8a5a3c); k.kutu(3.2, .6, .1, 0, .8, p === a ? -1.34 : 1.34, 0x35505c); for (const s of [-1.6, 1.6]) for (const t of [-1.1, 1.1]) k.kutu(.18, 3.2, .18, s, 1, t, 0x4c2f22, { ao: false }); k.besik(4, 1, 3.2, 0, 4.4, 0, 0x4c2f22, 0x8a5a3c, { sacak: .4, kalin: .16, kar: .3 }); k.don(); }
  // slalom kapıları
  const [u, v] = PIST, L = Math.hypot(v[0] - u[0], v[1] - u[1]), dx = (v[0] - u[0]) / L, dz = (v[1] - u[1]) / L; for (let q = 1; q < 7; q++) { const s = (q % 2 ? 1 : -1) * .95, X = u[0] + dx * L * q / 7 - dz * s, Z = u[1] + dz * L * q / 7 + dx * s, Y = yukseklik(X, Z); for (const w of [-.42, .42]) k.boru(.04, .04, 1.35, 5, X + w, Y - .1, Z, 0xf4f4f0, { ao: false }); k.kutu(.84, .5, .04, X, Y + .72, Z, q % 2 ? 0xc8402f : 0x2f6fa8, { ao: false }); }
}

function palmiye(k, x, y, z, h = 4.2, e = .1) { k.git(x, y, z, x); let px = 0; for (let n = 0; n < 6; n++) { k.boru(.15 - n * .008, .19 - n * .008, h / 6 + .06, 7, px, n * h / 6, 0, n % 2 ? 0xa07d58 : 0x8d6c4a, { rz: -e * n * .3 }); px += e * n * .09; }
  for (let n = 0; n < 9; n++) { const a = n / 9 * 6.283; for (const [r0, w, ey, rz] of [[.55, .5, .12, -.1], [1.35, .42, -.12, -.62]]) k.kutu(1, .05, w, px + Math.cos(a) * r0, h + ey, -Math.sin(a) * r0, n % 2 ? 0x5f9148 : 0x4d8042, { ry: a, rz, ao: false }); } for (let n = 0; n < 3; n++) k.top(.15, px + Math.cos(n * 2.1) * .22, h - .1, Math.sin(n * 2.1) * .22, 0xb0763a, { ao: false }); k.don(); }

function otel(k, i, c, L) {
  const { x, z, y } = YER.hotel; k.git(x, y, z, .24); i.m = k.m; c.m = k.m.clone(); const W = 10.5, D = 6.4, on = D / 2, Y1 = 0x47806a, Y2 = 0x3c705c, P = 0xcfa14e, KR = 0xf4ead6;
  k.kutu(19, .24, 12.6, -.6, -.1, 1.8, 0xe2d8c4); for (let n = 0; n < 9; n++) k.kutu(.04, .01, 12.6, -9 + n * 2.1, .145, 1.8, 0xc9bda6, { ao: false });
  k.kutu(W, 3, D, 0, .1, 0, KR); k.kutu(W + .3, .3, D + .3, 0, 3, 0, P, { ao: false }); for (let n = 0; n < 3; n++) { k.kutu(W - .1, 2.15, D - .1, 0, 3.3 + n * 2.3, 0, n % 2 ? Y2 : Y1, { ao: false }); k.kutu(W + .14, .17, D + .14, 0, 5.44 + n * 2.3, 0, P, { ao: false }); }
  k.kutu(W + .5, .4, D + .5, 0, 10.2, 0, KR, { ao: false }); k.kutu(W - .4, .1, D - .4, 0, 10.58, 0, 0xb9ab94, { ao: false });
  const cam = [0x9fd0d8, 0xffdf9a, 0x86bcc8, 0xb4dce0];
  const kemer = (X, Y, w, h, n, Z = on) => { k.kutu(w + .3, h + .2, .14, X, Y - .12, Z + .03, KR, { ao: false }); k.boru((w + .3) / 2, (w + .3) / 2, .14, 12, X, Y + h, Z - .04, KR, { rx: Math.PI / 2, ao: false }); i.kutu(w, h, .05, X, Y, Z + .09, cam[n % 4]); i.boru(w / 2, w / 2, .05, 12, X, Y + h, Z + .065, cam[n % 4], { rx: Math.PI / 2 }); k.kutu(.06, h + w / 2 - .06, .05, X, Y, Z + .125, 0x2f5546, { ao: false }); k.kutu(w, .06, .05, X, Y + h, Z + .125, 0x2f5546, { ao: false }); };
  for (let kat = 0; kat < 3; kat++) for (let n = 0; n < 5; n++) { const X = -4 + n * 1.72; kemer(X, 3.75 + kat * 2.3, .74, .85, n * 3 + kat * 5); k.kutu(1.2, .1, .42, X, 3.58 + kat * 2.3, on + .2, P, { ao: false }); for (let q = 0; q < 5; q++) k.kutu(.04, .36, .04, X - .52 + q * .26, 3.66 + kat * 2.3, on + .38, 0x2c3a34, { ao: false }); k.kutu(1.16, .05, .05, X, 4 + kat * 2.3, on + .38, 0x2c3a34, { ao: false }); if ((n + kat) % 2) for (const q of [-.3, 0, .3]) k.top(.15, X + q, 3.86 + kat * 2.3, on + .36, [0xe0667a, 0xf0b84a, 0xf4f1ea][(n + kat) % 3], { ao: false }); }
  for (const X of [-4, -2.3]) kemer(X, .7, 1, 1.25, X < -3 ? 1 : 2);
  // köşe kulesi ve pirinç kubbe
  k.git(W / 2 - .3, 0, on - .3); k.boru(2.15, 2.15, 3, 14, 0, .1, 0, KR); k.boru(2.3, 2.3, .3, 14, 0, 3, 0, P, { ao: false }); for (let n = 0; n < 3; n++) { k.boru(2.06, 2.06, 2.15, 14, 0, 3.3 + n * 2.3, 0, n % 2 ? Y2 : Y1, { ao: false }); k.boru(2.2, 2.2, .17, 14, 0, 5.44 + n * 2.3, 0, P, { ao: false }); } k.boru(1.98, 1.98, 1.5, 14, 0, 10.2, 0, KR, { ao: false }); k.boru(2.35, 2.35, .24, 14, 0, 11.7, 0, P, { ao: false });
  for (const [r1, r2, h, Y] of [[1.85, 2.15, .75, 11.9], [1.3, 1.85, .7, 12.65], [.5, 1.3, .5, 13.35], [.12, .3, .7, 13.8]]) k.boru(r1, r2, h, 14, 0, Y, 0, Y > 13.7 ? 0xe8c06a : 0xd6a850, { ao: false }); k.boru(.05, .05, 2.4, 5, 0, 14.4, 0, 0x6d5a38, { ao: false });
  for (const a of [.1, .95, 1.8]) for (let n = 0; n < 4; n++) { k.git(0, 0, 0, a - .3); i.m = k.m; if (n < 3) kemer(0, 3.8 + n * 2.3, .7, .9, n * 2 + Math.round(a * 3), 2.03); else { i.kutu(.8, .8, .06, 0, 10.5, 1.97, 0xffdf9a); } k.don(); i.m = k.m; } k.don(); i.m = k.m;
  // çatı yazısı
  for (const s of [-1, 1]) k.kutu(.16, 1.8, .16, s * 3 - 1.2, 10.6, on - .5, 0x6d5a38, { ao: false }); k.kutu(8, 1.5, .18, -1.2, 11.3, on - .4, 0x24493a, { ao: false }); L.as('hotel', 7.8, 1.35, k.m, { x: -1.2, y: 12.05, z: on - .3 });
  // saçaklı giriş, halı
  k.kutu(2.6, .24, 2.6, 1.2, 2.95, on + 1.2, 0x24493a, { ao: false }); k.kutu(2.76, .1, 2.76, 1.2, 2.86, on + 1.2, P, { ao: false }); for (const s of [-1.1, 1.1]) { k.boru(.1, .1, 2.8, 8, 1.2 + s, .1, on + 2.3, P); saksi(k, 1.2 + s * 1.5, .12, on + 2.4, .36, 0x3f7a4a); } k.kutu(1.7, 2.3, .1, 1.2, .1, on + .03, 0x6d4a2a); for (const s of [-.4, .4]) i.kutu(.64, 1.9, .03, 1.2 + s, .3, on + .1, 0xffe0a0); k.kutu(1.5, .05, 5.2, 1.2, .14, on + 2.6, 0xa5342f, { ao: false });
  // teras kafe: çizgili tente, masalar, şemsiyeler
  k.kutu(7.2, .22, 4.4, -5.6, .1, on + 2.1, 0xb98556); for (let n = 0; n < 12; n++) k.kutu(7.2, .01, .04, -5.6, .33, on + .1 + n * .36, 0x96683f, { ao: false });
  for (let n = 0; n < 12; n++) { const X = -5 + n * .4; k.kutu(.4, .07, 1.9, X, 2.66, on + .86, n % 2 ? 0xf7f0de : 0x3a7a5c, { rx: .36, ao: false }); k.kutu(.4, .32, .06, X, 2.06, on + 1.78, n % 2 ? 0xf7f0de : 0x3a7a5c, { ao: false }); }
  [[-7.9, 1.9, 0], [-5.7, 3, 1], [-3.4, 3, 0], [-7.7, 3.6, 1]].forEach(([X, Z, s], n) => { Z += on; k.boru(.5, .5, .07, 10, X, 1.05, Z, 0xf6f1e4); k.boru(.05, .05, .8, 6, X, .3, Z, 0x49584f); k.boru(.05, .05, 1.8, 6, X, 1.1, Z, 0xe9dcc0, { ao: false }); k.boru(.02, 1.3, .62, 8, X, 2.55, Z, s ? 0xf3e4c4 : 0x3f8063, { ao: false }); k.boru(1.3, 1.3, .07, 8, X, 2.5, Z, s ? 0xd3aa57 : 0xf7f0de, { ao: false }); for (const a of [.4, 2.5, 4.6]) { const cx = X + Math.cos(a) * .85, cz = Z + Math.sin(a) * .85; k.kutu(.4, .08, .4, cx, .72, cz, 0xcfa14e); k.kutu(.4, .5, .07, cx + Math.cos(a) * .18, .75, cz + Math.sin(a) * .18, 0xcfa14e, { ry: Math.PI / 2 - a }); k.kutu(.3, .4, .3, cx, .32, cz, 0x7a5f38); } });
  insan(c, -7.05, .32, on + 1.7, -1.4, { ust: 0xd8644a, sac: 0x3a2a22, cins: 1, boy: .82 }); insan(c, -4.85, .32, on + 3.1, -1.6, { ust: 0x5d86a0, sac: 0x6a4a30, boy: .82 }); insan(c, -2.4, .32, on + 2.1, .3, { ust: 0xf4f1ea, alt: 0x24493a, sac: 0x5a3324, cins: 1 });
  for (let n = 0; n < 8; n++) if (n !== 5) { k.boru(.2, .16, .34, 7, -9 + n * .98, .32, on + 4.15, 0xf4ead6); k.top(.3, -9 + n * .98, .86, on + 4.15, n % 2 ? 0x4f8a4c : 0x6b9c50, { ao: false }); }
  // misafirler, bavul arabası, palmiyeler
  insan(c, 1.9, .14, on + 5.6, Math.PI - .25, { ust: 0xe0b04a, alt: 0x4a5a6e, sac: 0x4a2f22, bavul: 0x2f6f86 }); insan(c, .4, .14, on + 6.2, Math.PI + .3, { ust: 0x9c4f78, alt: 0x3a4250, sac: 0xb0642e, cins: 1, bavul: 0xb4452f }); insan(c, 2.75, .14, on + 2.6, -.5, { ust: 0x24493a, alt: 0x24493a, sapka: 0xcfa14e });
  k.kutu(.9, .12, 1.5, 4.3, .4, on + 3.6, P); for (const s of [-.4, .4]) { k.cubuk([4.3 + s, .5, on + 2.9], [4.3 + s, 2, on + 3.6], .06, P, { ao: false }); k.cubuk([4.3 + s, .5, on + 4.3], [4.3 + s, 2, on + 3.6], .06, P, { ao: false }); } k.kutu(.7, .5, .9, 4.3, .52, on + 3.4, 0x8d4a34); k.kutu(.6, .35, .7, 4.3, 1.02, on + 3.5, 0x3f6b7c); k.kutu(.5, .6, .35, 4.3, .52, on + 4.1, 0xd9b25e);
  k.kutu(.5, 10.4, .5, -W / 2 + .1, .1, on - .1, KR, { ao: false });
  palmiye(k, 7.9, .1, 5.4, 4.8); palmiye(k, -9.6, .1, 2.2, 5.2); palmiye(k, 8.3, .1, .4, 4.2); lamba(k, i, 6.4, .1, 7.2, -.3); lamba(k, i, -1, .1, 7.9, .1);
  k.don();
}

function iskele(k, i, c, L, veri) {
  const X = 8, z0 = 32.5, U = 13, y = 1.15; for (let n = 0; n < 32; n++) k.kutu(2.7, .14, .37, X, y, z0 + n * .41, n % 3 ? 0xb58a5e : 0xa67b50, { ao: false }); for (const s of [-1.2, 1.2]) k.kutu(.16, .2, U, X + s, y - .18, z0 + U / 2, 0x7c5a3c, { ao: false });
  for (let n = 0; n < 6; n++) for (const s of [-1.35, 1.35]) k.boru(.15, .17, 5, 7, X + s, -3, z0 + .5 + n * 2.45, 0x7c5a3c, { ao: false }); k.kutu(5.4, .14, 2.6, X, y, z0 + U, 0xb58a5e, { ao: false }); for (const [a, b] of [[-2.5, .9], [2.5, .9], [-2.5, -1], [2.5, -1]]) k.boru(.15, .17, 5, 7, X + a, -3, z0 + U + b, 0x7c5a3c, { ao: false });
  // üç tekne, yelkende yapımcı adı
  [[-4.3, 5.4, .22, 0x2f6f8c], [4.4, 6.4, -.2, 0xb5532a], [-4.4, 11.6, .1, 0x4c7d52]].forEach(([dx, dz, ry, r], n) => { const can = [n * 2.1, .14, .035, 0]; c.can = can; c.git(X + dx, -.1, z0 + dz, ry);
    const g = new THREE.BufferGeometry(), S = [[-2.3, .55], [-1.2, .95], [.6, .95], [1.7, .55], [2.6, .04]], p = [], ic = []; for (let q = 0; q < 4; q++) { const [a, w] = S[q], [b, v] = S[q + 1]; for (const s of [-1, 1]) { const A = [s * w, .85, a], B = [s * v, .85 + (q === 3 ? .25 : 0), b], C = [s * w * .5, 0, a], Dd = [s * v * .5, 0, b]; p.push(...(s > 0 ? [...A, ...C, ...B, ...B, ...C, ...Dd] : [...A, ...B, ...C, ...B, ...Dd, ...C])); ic.push(...(s > 0 ? [0, .6, a, ...B, ...A] : [0, .6, a, ...A, ...B]), ...(s > 0 ? [0, .6, a, 0, .6, b, ...B] : [0, .6, a, ...B, 0, .6, b])); } } p.push(-.55, .85, -2.3, -.27, 0, -2.3, .55, .85, -2.3, .55, .85, -2.3, -.27, 0, -2.3, .27, 0, -2.3); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    c.ekle(g, r); const gi = new THREE.BufferGeometry(); gi.setAttribute('position', new THREE.Float32BufferAttribute(ic, 3)); c.ekle(gi, 0xc99a66); c.kutu(1.5, .1, .4, 0, .75, -.9, 0x8d6240); c.boru(.05, .07, 5.6, 6, 0, .6, .7, 0x7c5a3c); c.kutu(.07, .07, 2.9, 0, 1.45, -.72, 0x7c5a3c);
    const y3 = new THREE.BufferGeometry(); y3.setAttribute('position', new THREE.Float32BufferAttribute([0, 1.6, .6, 0, 1.6, -2.1, 0, 6, .62, 0, 1.6, .8, 0, 5.4, .72, 0, 1.3, 2.4], 3)); c.ekle(y3, 0xfffaf0, { ao: false, parlak: 1.5 });
    for (const s of [-1, 1]) L.as('yelken' + n, 1.75, .67, c.m, { x: s * .03, y: 2.18, z: -.52, ry: s * Math.PI / 2 }, can); c.don(); c.can = [0, 0, 0, 0]; k.cubuk([X + dx * .8, .8, z0 + dz], [X + Math.sign(dx) * 1.3, 1.3, z0 + dz - .8], .05, 0xe6d9b8, { ao: false }); });
  k.kutu(.8, .6, .7, X - .7, y + .14, z0 + 12.6, 0xc79a62); k.kutu(.7, .5, .6, X - 1.5, y + .14, z0 + 13.4, 0xd6ab74); k.boru(.36, .3, .7, 9, X + 1.7, y + .14, z0 + 12.8, 0x4f87a6); insan(c, X + .4, y + .14, z0 + 12.9, .3, { ust: 0xf4f1ea, alt: 0x2f5f78, sapka: 0x2f5f78 });
  // ilan panosu
  const px = 14.6, pz = 30.4, py = yukseklik(px, pz); k.git(px, py - .1, pz, .22); for (const s of [-1, 1]) k.kutu(.24, 4.2, .24, s * 2.1, 0, 0, 0x7a4a30); k.kutu(4, 2.3, .16, 0, 1.4, 0, 0xc79a62, { ao: false }); k.besik(1.5, .7, 4.9, 0, 3.95, 0, 0xa4481f, 0x7a4a30, { ry: Math.PI / 2, sacak: .15, kalin: .16 }); for (let n = 0; n < 4; n++) L.as('ilan' + n, .8, 1, k.m, { x: -1.42 + n * .95, y: 2.6 + (n % 2 ? -.18 : .12), z: .1, rz: [.05, -.04, .03, -.06][n] }); saksi(k, -2.9, .1, .4, .34); c.m = k.m.clone(); insan(c, -.9, .1, 2, Math.PI + .2, { ust: 0xb5532a, alt: 0x3a4250, sac: 0x2c2420 }); insan(c, .5, .1, 2.4, Math.PI - .3, { ust: 0x5e7a8c, alt: 0x4a3a30, sac: 0xc08a4a, cins: 1 }); k.don(); c.m = new THREE.Matrix4();
}

function fener(k, i) { const x = -45.5, z = 21.5, y = yukseklik(x, z); k.git(x, y - .3, z); k.boru(2.6, 3, .8, 10, 0, 0, 0, 0xa89f92); for (let n = 0; n < 5; n++) k.boru(1.5 - n * .15, 1.65 - n * .15, 1.75, 12, 0, .8 + n * 1.75, 0, n % 2 ? 0xb5532a : 0xf7f3ea, { ao: n < 1 }); k.boru(1.35, 1.35, .2, 12, 0, 9.55, 0, 0x3d4a50, { ao: false }); i.m = k.m; i.boru(.68, .68, 1.1, 10, 0, 9.75, 0, 0xfff2c0); for (let n = 0; n < 6; n++) k.kutu(.07, 1.1, .07, Math.cos(n * 1.047) * .74, 9.75, Math.sin(n * 1.047) * .74, 0x3d4a50, { ao: false }); k.boru(.05, 1, .9, 12, 0, 10.85, 0, 0xb5532a, { ao: false }); k.kutu(2.6, 1.9, 2.2, 3, .3, .4, 0xf7f3ea); k.besik(2.2, 1, 2.6, 3, 2.2, .4, 0xb95a38, 0xf7f3ea, { ry: Math.PI / 2, sacak: .25 }); k.kutu(.6, 1.2, .1, 3, .4, 1.52, 0x47707c); k.don(); i.m = new THREE.Matrix4(); }

function agac(tur) {
  const y = new Yapici({ ao: false, titre: .05 });
  if (tur < 2) { const kar = tur === 1; y.boru(.12, .18, .8, 6, 0, 0, 0, 0x6d4e38); [[1.15, 1.5, .55], [.92, 1.35, 1.3], [.66, 1.2, 2.05], [.4, 1, 2.75]].forEach(([r, h, b], n) => { y.boru(.02, r, h, 7, 0, b, 0, (a, q, d, ny) => ny < 0 ? 0x2c4a38 : [0x3d6b4a, 0x457552, 0x4e7f58, 0x588a5e][n], { ry: n * .5 }); if (kar) y.boru(.01, r * .74, h * .74, 7, 0, b + h * .3, 0, 0xf0f5f9, { ry: n * .5 + .1 }); }); }
  else if (tur === 2) { y.boru(.11, .19, 1.1, 6, 0, 0, 0, 0x7a5a40); y.top(1, 0, 1.75, 0, (a, b) => b > 1.9 ? 0x8fb25c : b > 1.5 ? 0x7da352 : 0x5f8646, { d: 1, ey: .88 }); y.top(.62, .62, 1.45, .25, (a, b) => b > 1.6 ? 0x86aa58 : 0x64894a, { ey: .85 }); y.top(.55, -.5, 2.2, -.2, 0x97ba62, { ey: .85 }); }
  else { y.boru(.09, .12, .4, 6, 0, 0, 0, 0x6d4e38); y.boru(.3, .38, 1.4, 7, 0, .3, 0, 0x4a7048); y.boru(.02, .3, 1.6, 7, 0, 1.7, 0, 0x568052); }
  return y.geometri();
}

export async function kur(boya, veri, nefes) {
  const k = new Yapici(), i = new Yapici({ ao: false, titre: 0 }), c = new Yapici({ can: true, titre: .02 }), L = new Levhalar(), r = tohumlu(77); levhaCiz(L, veri);
  boya.tarla(-15.5, 7.2, 8, 6.5, .2, '#dcbf66', '#cba94f'); boya.tarla(-15, -.6, 7.4, 6, .12, '#a9bd62', '#8fa84e'); boya.tarla(-47, 7, 7, 9, -.1, '#d8c070', '#c6a955'); boya.tarla(47, -6, 6, 8, .3, '#b3c468', '#97ae54');
  boya.alan(YER.garaj.x, YER.garaj.z + 1.5, 19, 14, .1, 'rgba(202,194,178,.9)', 1.2); boya.alan(YER.hotel.x, YER.hotel.z + 1.6, 23, 16, .24, 'rgba(226,212,184,.95)', 2); boya.alan(14.8, 31.4, 8, 5, .22, 'rgba(214,200,170,.9)', 2.4); boya.yollar();
  { const [a, b] = PIST, g = boya.c; for (const s of [-.5, .5]) { g.beginPath(); for (let n = 0; n <= 60; n++) { const u = n / 60, o = Math.sin(u * 22) * .8 + s * .25; const X = a[0] + (b[0] - a[0]) * u + .69 * o, Z = a[1] + (b[1] - a[1]) * u - .72 * o; n ? g.lineTo(X, Z) : g.moveTo(X, Z); } g.lineWidth = .1; g.strokeStyle = 'rgba(140,165,190,.8)'; g.stroke(); } }
  await nefes(); arena(k, i, c, L); garaj(k, i, c, L); await nefes(); dagOteli(k, i, c, L); telesiyej(k); otel(k, i, c, L); i.m = new THREE.Matrix4(); c.m = new THREE.Matrix4(); iskele(k, i, c, L, veri); fener(k, i);
  boya.golge(YER.garaj.x, YER.garaj.z, 14, 11, .1, .6); boya.golge(YER.hotel.x, YER.hotel.z, 16, 11, .24, .6); boya.golge(YER.ralli.x, YER.ralli.z, 17, 12, -.12, .42); boya.golge(YER.iz.x, YER.iz.z, 33, 27.5, 0, .55); boya.golge(14.6, 30.4, 6, 2.6, .22, .5); boya.golge(-45.5, 21.5, 7, 7, 0, .5); for (const p of HAT.k) boya.golge(p[0], p[2], 2, 2, 0, .3); for (const p of [HAT.alt, HAT.ust]) boya.golge(p[0], p[1], 6, 5, HAT.yon, .4);
  await nefes();
  // mahalle
  const evler = [[-13.5, 24.8, 3.05], [-19.5, 23.4, 2.7], [13.5, 25.2, 3.25], [18.8, 23.2, 2.9], [25.2, 22.6, 3.3], [11.6, 15.6, .05], [15.2, 13.8, -.2], [8.6, 11.2, .4], [23.8, 12.7, -.15], [-13, 15, .35], [-14.6, 28.8, 2.9], [21.6, 27.4, 3], [-44.5, -4.5, .9], [-40, -11, .5], [44.5, -1.4, -.8], [-23.2, 26.6, 2.6], [46.5, 7, -1.2]], dolu = [];
  evler.forEach(([x, z, a], n) => { if (kiyi(x, z) < 2.5) return; const [w, d] = ev(k, i, x, z, a, n, r); boya.golge(x, z, w * 1.9, d * 1.9, a, .5); dolu.push([x, z, 3.1]); if (r() > .35) { const e = a + .9; const X = x + Math.sin(e) * 3.1, Z = z + Math.cos(e) * 3.1; if (yolaUzak(X, Z)[0] > 2) saksi(k, X, yukseklik(X, Z) - .1, Z, .3); } });
  // mahalle sahası
  { const sx = -2.2, sz = 27.4, a = .06; boya.saha(sx, sz, 11, 6.6, a); dolu.push([sx - 3, sz, 4.4], [sx + 3, sz, 4.4]); k.git(sx, yukseklik(sx, sz), sz, a); for (const s of [-1, 1]) { for (const q of [-1, 1]) k.kutu(.1, 1.1, .1, s * 5.2, 0, q * 1.05, 0xffffff, { ao: false }); k.kutu(.1, .1, 2.2, s * 5.2, 1.1, 0, 0xffffff, { ao: false }); } k.top(.17, 1.2, .2, .4, 0xffffff, { d: 1, ao: false }); k.don();
    [[1.75, .75, -2.2, 0], [.2, -.3, 1.5, 1], [-2.6, 1.4, 1.7, 0], [3.4, -1.4, -1.2, 1], [-4.7, 0, 1.57, 1], [4.7, .2, -1.57, 0]].forEach(([x, z, y, t], n) => insan(c, sx + x, yukseklik(sx + x, sz + z), sz + z, y, { ust: t ? 0xd9583a : 0x3f8fb0, alt: 0xf4f1ea, sac: [0x3a2a22, 0x7a4a2a, 0x222831][n % 3], ten: n % 4, boy: .72 })); }
  // koyunlar ve çit
  k.git(0, 0, 0); for (let n = 0; n < 9; n++) { const x = -22 + r() * 6 + n * .2, z = -5.8 + r() * 5, y = yukseklik(x, z), a = r() * 6; if (n < 7) { c.can = [r() * 6, .03, 0, y]; c.git(x, y, z, a); c.top(.5, 0, .62, 0, 0xf6f1e6, { ex: .85, ez: 1.25, ey: .85 }); c.kutu(.28, .3, .36, 0, .66, .66, 0x3f3a38); for (const [p, q] of [[-.2, -.3], [.2, -.3], [-.2, .3], [.2, .3]]) c.kutu(.1, .34, .1, p, 0, q, 0x3f3a38); c.don(); } } c.can = [0, 0, 0, 0]; k.don(); dolu.push([-19, -3.4, 4.6], [-15.5, 7.2, 5.2], [-15, -.6, 4.8], [-47, 7, 5], [47, -6, 5], [14.8, 31, 5], [-45.5, 21.5, 5], [8, 31, 5.2], [3.6, 33, 4.6]);
  for (let n = 0; n < 6; n++) { const x = -17.6 + (n % 3) * 2.2, z = 5.6 + Math.floor(n / 3) * 2.8, y = yukseklik(x, z); k.boru(.55, .55, 1, 9, x, y + .5, z - .5, 0xe3c36c, { rx: Math.PI / 2, ao: false }); boya.golge(x, z, 1.9, 1.9, 0, .45); }
  // ağaçlar (yakın planların önü açık kalır)
  const gorusAcik = (x, z) => [[-3, 15, -.22, 5], [34, 9, .36, 6], [14.6, 30, .34, 3], [8, 36, .62, 5]].every(([a, b, q, w]) => { const u = (x - a) * Math.sin(q) + (z - b) * Math.cos(q), y = Math.abs((x - a) * Math.cos(q) - (z - b) * Math.sin(q)); return u < 1 || u > 34 || y > w + u * .12; });
  await nefes(); const yerler = [[], [], [], []], bos = (x, z, b) => dolu.every(q => Math.hypot(q[0] - x, q[1] - z) > q[2] + b) && yolaUzak(x, z)[0] > 2.4 + b && arenaDis(x, z) > 5 && Math.hypot((x - YER.garaj.x) / 1.35, z - YER.garaj.z - 1) > 7.6 && Math.hypot(x - YER.hotel.x, z - YER.hotel.z - 1.5) > 11.2 && gorusAcik(x, z) && Math.hypot((x - YER.ralli.x) / 1.2, z - YER.ralli.z - 1) > 8.2;
  const [p0, p1] = PIST, hatta = (x, z) => { const dx = p1[0] - p0[0], dz = p1[1] - p0[1], t = Math.min(1.1, Math.max(-.1, ((x - p0[0]) * dx + (z - p0[1]) * dz) / (dx * dx + dz * dz))); const s = ((x - p0[0]) * dz - (z - p0[1]) * dx) / Math.hypot(dx, dz), u = Math.hypot(x - p0[0] - dx * t, z - p0[1] - dz * t); return u < 3 || (u < 6.6 && s < 0); };
  const ekli = []; for (let n = 0; n < 5200; n++) { const x = (r() - .5) * 112, z = (r() - .5) * 82, s = kiyi(x, z); if (s < 3.4) continue; const y = yukseklik(x, z); if (y > 19 || y < .9) continue; const yogun = fbm(x * .075 + 60, z * .075), dagda = y > 4.2; if (r() > (dagda ? .55 : yogun > .52 ? .5 : .045)) continue; if (!bos(x, z, 0) || hatta(x, z)) continue;
    const e = Math.hypot(yukseklik(x + .8, z) - y, yukseklik(x, z + .8) - y); if (e > 1.05) continue; const b = .72 + r() * .62; if (ekli.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < (dagda ? 2.1 : 2.6))) continue; ekli.push([x, z]);
    const t = y > 7.6 ? 1 : dagda ? 0 : yogun > .6 && !(z > 20 && x > -16) ? (r() > .4 ? 0 : 2) : r() > .86 ? 3 : 2; yerler[t].push([x, y - .08, z, b, r() * 6.28, r()]); boya.golge(x, z, 2.7 * b, 2.7 * b, 0, t === 1 ? .28 : .5); }
  const parca = [], mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: false }), D = new THREE.Object3D(), R = new THREE.Color();
  yerler.forEach((y, t) => { if (!y.length) return; const m = new THREE.InstancedMesh(agac(t), mat, y.length); y.forEach(([a, b, d, s, w, q], n) => { D.position.set(a, b, d); D.rotation.set((q - .5) * .08, w, 0); D.scale.set(s, s * (.9 + q * .3), s); D.updateMatrix(); m.setMatrixAt(n, D.matrix); m.setColorAt(n, R.setHSL(.12 + q * .1, .3, .93 + q * .05).lerp(new THREE.Color(1, 1, 1), t === 1 ? .8 : .2)); }); parca.push(m); });
  // kıyı kayaları
  { const g = new Yapici({ ao: false, titre: .05 }); g.top(1, 0, .1, 0, (a, b, d, ny) => ny > .1 ? 0xb4aca2 : 0x8e8780, { ey: .75 }); const y = []; for (let n = 0; n < 1500 && y.length < 95; n++) { const x = (r() - .5) * 124, z = (r() - .5) * 92, s = kiyi(x, z); if (s < -3.4 || s > 1.4 || (Math.abs(x - 8) < 9 && z > 24) || (Math.abs(x - 37) < 16 && z > 6)) continue; if (fbm(x * .09, z * .09 + 80) < .47) continue; y.push([x, Math.max(-.5, yukseklik(x, z)), z, .4 + r() ** 2 * 1.5, r() * 6]); }
    const m = new THREE.InstancedMesh(g.geometri(), mat, y.length); y.forEach(([a, b, d, s, w], n) => { D.position.set(a, b, d); D.rotation.set(w, w * 2, 0); D.scale.setScalar(s); D.updateMatrix(); m.setMatrixAt(n, D.matrix); }); parca.push(m); }
  // uzak adacıklar
  for (const [x, z, s, h] of [[-118, -92, 17, 13], [-88, -126, 11, 8], [104, -118, 20, 15], [138, -74, 10, 6], [-146, -40, 9, 5], [60, -165, 26, 17]]) { k.top(1, x, -1.5, z, (a, b, d, ny) => b < .8 ? 0xe0cf9f : ny > .4 ? 0x86a35c : 0x9a9488, { d: 1, ex: s, ey: h, ez: s * .72, ry: x, ao: false }); k.top(1, x + s * .7, -1.5, z + 3, (a, b, d, ny) => b < .8 ? 0xe0cf9f : 0x7c9a56, { d: 1, ex: s * .6, ey: h * .5, ez: s * .5, ao: false }); for (let n = 0; n < 9; n++) { const u = r() * 6.3, q = .15 + r() * .5, X = x + Math.cos(u) * q * s, Z = z + Math.sin(u) * q * s * .7, Y = h * Math.sqrt(1 - q * q) - 2.4, b = 1.5 + r(); k.boru(.05, b, b * 2.6, 6, X, Y, Z, n % 2 ? 0x5d8a5a : 0x6d9a5e, { ao: false }); } }
  // plaj: şezlong ve şemsiye
  for (let n = 0; n < 9; n++) { const a = -.15 + n * .1, R0 = .5; let x = YER.hotel.x + 13, z = 0; for (let q = 0; q < 60; q++) { x = YER.hotel.x + (8 + q * .35) * Math.cos(a), z = YER.hotel.z + (8 + q * .35) * Math.sin(a) * 1.4; if (kiyi(x, z) < 2) break; } const y = yukseklik(x, z); if (y < .15 || y > 1.4) continue; k.git(x, y, z, -a + 1.57); k.kutu(.6, .16, 1.5, 0, .12, 0, n % 2 ? 0xf7f0de : 0x3f8063); k.kutu(.6, .12, .6, 0, .3, -.8, n % 2 ? 0xf7f0de : 0x3f8063, { rx: .7 }); if (n % 2) { k.boru(.05, .05, 2.2, 5, .8, 0, -.3, 0xe9dcc0); k.boru(.02, 1.15, .55, 8, .8, 2, -.3, [0xd8644a, 0x3f8063, 0xe0b04a][n % 3], { ao: false }); } k.don(); }
  return { k, i, c, L, parca, sayi: yerler.map(y => y.length) };
}
export { araba, insan };

