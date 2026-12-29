// Ada: yükseklik, yollar, zemin rengi, zemin boyası (yol, tarla, dip gölgesi) ve deniz.
import * as THREE from '../vendor/three.module.min.js';
import { fbm, gurultu, yumusak, uT, tohumlu } from './yapici.js';

export const YER = { iz: { x: -31, z: 3, y: 2.4 }, garaj: { x: -3, z: 13, y: 2.1 }, hotel: { x: 34, z: 7, y: 1.9 }, ralli: { x: 20.5, z: -10, y: 9 } };
export const ARENA = { hw: 9.5, hd: 7, c: 2.5, dis: 3.9 };
const V = (...a) => new THREE.Vector3(...a);
const egri = n => { const c = new THREE.CatmullRomCurve3(n.map(p => V(p[0], p[2] ?? 2.1, p[1])), false, 'centripetal'); return c; };
export const YOLLAR = {
  ana: egri([[-30, 17, 2.3], [-24, 16.6, 2.2], [-17, 18.8], [-9, 20.6], [2, 20.8], [12, 20.6], [20, 17.6, 2], [27, 17.4, 1.9], [34, 17.2, 1.9], [42, 14.6, 1.9]]),
  iskele: egri([[7, 20.8], [7.4, 26, 1.8], [8, 33, 1.1]]),
  dag: egri([[20.5, 17.4, 2], [18.6, 11.5, 2.7], [11, 7.2, 3.9], [6.4, 2.6, 5.3], [9, -1.6, 7], [15, -2.2, 8.7], [21, -2.3, 9], [25.6, -2.8, 9]]),
};
// yol uçlarındaki dönüş cepleri: merkez, ileri yön
const uc = (c, s) => { const p = c.getPointAt(s), t = c.getTangentAt(s).setY(0).normalize().multiplyScalar(s ? 1 : -1); return { x: p.x + t.x * .9, y: p.y, z: p.z + t.z * .9, t }; };
export const UCLAR = [uc(YOLLAR.ana, 1), uc(YOLLAR.dag, 1), uc(YOLLAR.ana, 0)];
// arabaların tek yönlü turu: sağdan gider, ceplerde döner, kavşakta hep sağa sapar; şeritler hiç kesişmez
export function tur() {
  const P = [], SER = .62, serit = (c, a, b) => { const n = Math.max(2, Math.round(Math.abs(b - a) * c.getLength() / 1.1)), y = Math.sign(b - a); for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n, p = c.getPointAt(s), t = c.getTangentAt(s), L = Math.hypot(t.x, t.z) * y; P.push(V(p.x - t.z / L * SER, 0, p.z + t.x / L * SER)); } };
  const cep = ({ x, z, t }) => { for (let i = 0; i <= 8; i++) { const f = (-35 + i * 31.25) * Math.PI / 180; P.push(V(x - t.z * Math.cos(f) * 1.05 + t.x * Math.sin(f) * 1.05, 0, z + t.x * Math.cos(f) * 1.05 + t.z * Math.sin(f) * 1.05)); } };
  const A = YOLLAR.ana, D = YOLLAR.dag, d0 = D.getPointAt(0); let k = 0, e = 1e9; for (let i = 0; i <= 400; i++) { const m = A.getPointAt(i / 400).distanceToSquared(d0); if (m < e) { e = m; k = i / 400; } } const L = A.getLength();
  serit(A, .012, .988); cep(UCLAR[0]); serit(A, .988, k + 2.4 / L); serit(D, 2.6 / D.getLength(), .975); cep(UCLAR[1]); serit(D, .975, 2.6 / D.getLength()); serit(A, k - 2.4 / L, .012); cep(UCLAR[2]);
  const c = new THREE.CatmullRomCurve3(P, true, 'centripetal'); c.arcLengthDivisions = 1600; return c;
}
const nokta = [...Object.values(YOLLAR).flatMap(c => c.getSpacedPoints(Math.round(c.getLength() / .7))), ...UCLAR.flatMap(u => [V(u.x, u.y, u.z), ...[0, 1, 2, 3, 4, 5].map(n => V(u.x + Math.cos(n * 1.047) * .7, u.y, u.z + Math.sin(n * 1.047) * .7))])];
export function yolaUzak(x, z) { let e = 1e9, h = 0; for (const p of nokta) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < e) { e = d; h = p.y; } } return [Math.sqrt(e), h]; }
export const PIST = [[2, -20, 20.4], [15, -7.5, 9.1]];     // üst istasyon, alt istasyon
const parcaya = (x, z, [a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return [Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t), a[2] + (b[2] - a[2]) * t]; };

export function kiyi(x, z) { const a = Math.atan2(z / 38, x / 54), r = Math.hypot(x / 54, z / 38);
  return (1 + .07 * Math.sin(2 * a + .6) + .06 * Math.sin(3 * a + 2.4) + .045 * Math.sin(5 * a + .4) + .025 * Math.sin(9 * a) + .08 * (gurultu(x * .09 + 5, z * .09) - .5) - r) * 42; }
export const arenaDis = (x, z) => { const dx = Math.abs(x - YER.iz.x) - ARENA.hw, dz = Math.abs(z - YER.iz.z) - ARENA.hd; return Math.max(dx, dz, (dx + dz + ARENA.c) * Math.SQRT1_2); };
export function yukseklik(x, z) {
  const s = kiyi(x, z); if (s < 0) return Math.max(-7, s * .5);
  let h = 2.35 * (1 - Math.exp(-s / 5)) + (fbm(x * .05, z * .05) - .5) * 3 * yumusak(s, 5, 18);
  let m = 0; for (const [cx, cz, H, R, p] of [[1, -25, 27, 27, 1.35], [-21, -24, 14, 19, 1.2], [29, -25, 17, 20, 1.25], [12, -30, 17, 18, 1.2]]) { const q = Math.max(0, 1 - Math.hypot(x - cx, z - cz) / R); m = Math.max(m, H * q ** p) + Math.min(m, H * q ** p) * .18; }
  const sirt = 1 - Math.abs(fbm(x * .11 + 3, z * .11) * 2 - 1); h += m * (.74 + .42 * sirt) * yumusak(s, -1, 9);
  const duz = (d, r, w, H) => { h += (H - h) * (1 - yumusak(d, r, r + w)); };
  duz(Math.hypot((x - YER.garaj.x) / 1.25, z - YER.garaj.z), 9, 7, YER.garaj.y); duz(Math.hypot(x - YER.hotel.x, z - YER.hotel.z), 9.5, 4, YER.hotel.y);
  duz(Math.hypot((x - YER.ralli.x) / 1.15, z - YER.ralli.z), 7.5, 5, YER.ralli.y); duz(arenaDis(x, z), 5, 5, YER.iz.y);
  const [pd, ph] = parcaya(x, z, PIST); if (pd < 6) duz(pd, 2.6, 3.2, ph);
  duz(Math.hypot(x - 9.6, z + 10.2), 2.6, 2.4, 9.1); duz(Math.hypot(x + 1.4, z + 21.2), 2.4, 2, 20.4);
  const [yd, yh] = yolaUzak(x, z); if (yd < 4.5) duz(yd, 1.7, 2.8, yh);
  if (arenaDis(x, z) < 3.5) h = .22;
  return h;
}

const EN = 132, BOY = 104;
export function zemin(boyali) {
  const ad = 1.12, nx = Math.round(EN / ad), nz = Math.round(BOY / ad), r = tohumlu(5), N = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = (i / nx - .5) * EN + (r() - .5) * .55, z = (j / nz - .5) * BOY + (r() - .5) * .55; N.push([x, yukseklik(x, z), z]); }
  const p = [], c = [], R = new THREE.Color(), T = new THREE.Color();
  const yuz = (a, b, d) => {
    const x = (a[0] + b[0] + d[0]) / 3, y = (a[1] + b[1] + d[1]) / 3, z = (a[2] + b[2] + d[2]) / 3; if (y < -5.5 || Math.max(a[1], b[1], d[1]) < -1.6) return;
    const n = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(V(d[0] - a[0], d[1] - a[1], d[2] - a[2])).normalize(), g = fbm(x * .1 + 20, z * .1), t = r();
    // çayır: nemli, kuru, orman altı
    R.set(0x93b05e).lerp(T.set(0xc3bd76), yumusak(g, .52, .72)).lerp(T.set(0x76985a), yumusak(fbm(x * .06, z * .06 + 40), .5, .68)).lerp(T.set(0xaebf6c), t * .25);
    const kaya = 1 - yumusak(n.y, .66, .82); if (y > 1) R.lerp(T.set(t > .5 ? 0xa29d99 : 0xb0a69c), kaya);
    if (y > 4.5 && y < 11) R.lerp(T.set(0x9c9a72), yumusak(y, 4.5, 8) * .5 * (1 - kaya));
    const kar = yumusak(y + (gurultu(x * .35, z * .35) - .5) * 3.2 + (n.y - .75) * 5, 7.4, 8.8) * (n.y > .5 ? 1 : .15); R.lerp(T.set(t > .6 ? 0xeaf1f7 : 0xf6f9fb), kar);
    const kum = 1 - yumusak(y + (gurultu(x * .3, z * .3) - .5) * .35, .62, .95); R.lerp(T.set(t > .5 ? 0xf0dfb6 : 0xebd7a8), kum * (1 - kaya * .6)); if (y < .12) R.multiplyScalar(.86);
    R.multiplyScalar(.965 + r() * .07);
    p.push(...a, ...b, ...d); for (let i = 0; i < 3; i++) c.push(R.r, R.g, R.b);
  };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = N[j * (nx + 1) + i], b = N[j * (nx + 1) + i + 1], d = N[(j + 1) * (nx + 1) + i], e = N[(j + 1) * (nx + 1) + i + 1]; if ((i + j) % 2) { yuz(a, d, b); yuz(b, d, e); } else { yuz(a, d, e); yuz(a, e, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.onBeforeCompile = s => { s.uniforms.uBoya = { value: boyali };
    s.vertexShader = 'varying vec2 vYer;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvYer = vec2(position.x / ${EN}.0 + .5, .5 - position.z / ${BOY}.0);`);
    s.fragmentShader = 'varying vec2 vYer; uniform sampler2D uBoya;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec4 by = texture2D(uBoya, vYer); diffuseColor.rgb = mix(diffuseColor.rgb, by.rgb, by.a);'); };
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = true; return m;
}

// Kuş bakışı boya: yollar, tarlalar ve nesnelerin dibindeki yumuşak gölge
export class Boya {
  constructor(o) { this.t = document.createElement('canvas'); this.t.width = 132 * o; this.t.height = 104 * o; this.c = this.t.getContext('2d'); this.c.setTransform(o, 0, 0, o, 66 * o, 52 * o); this.c.lineCap = this.c.lineJoin = 'round'; this.dip = []; }
  yol(c, w, renk, kesik) { const g = this.c; g.beginPath(); c.getSpacedPoints(160).forEach((p, i) => i ? g.lineTo(p.x, p.z) : g.moveTo(p.x, p.z)); g.lineWidth = w; g.strokeStyle = renk; g.setLineDash(kesik || []); g.stroke(); g.setLineDash([]); }
  yollar() { const cep = (r, renk) => { this.c.fillStyle = renk; for (const u of UCLAR) { this.c.beginPath(); this.c.arc(u.x, u.z, r, 0, 7); this.c.fill(); } }; for (const k in YOLLAR) this.yol(YOLLAR[k], 3.7, 'rgba(222,208,176,.9)'); cep(2.5, 'rgba(222,208,176,.9)'); for (const k in YOLLAR) this.yol(YOLLAR[k], 2.7, '#9b9794'); cep(2, '#9b9794'); this.yol(YOLLAR.ana, .13, 'rgba(255,255,255,.85)', [.9, .9]); this.yol(YOLLAR.dag, .11, 'rgba(255,255,255,.7)', [.7, 1]); }
  tarla(x, z, w, d, a, r1, r2) { const g = this.c; g.save(); g.translate(x, z); g.rotate(a); g.fillStyle = r1; g.beginPath(); g.roundRect(-w / 2, -d / 2, w, d, .5); g.fill(); g.fillStyle = r2; for (let i = -w / 2 + .3; i < w / 2 - .2; i += .7) g.fillRect(i, -d / 2 + .25, .3, d - .5); g.restore(); }
  alan(x, z, w, d, a, renk, r = .4) { const g = this.c; g.save(); g.translate(x, z); g.rotate(-a); g.fillStyle = renk; g.beginPath(); g.roundRect(-w / 2, -d / 2, w, d, r); g.fill(); g.restore(); }
  saha(x, z, w, d, a) { this.alan(x, z, w, d, a, '#86b15a', .3); const g = this.c; g.save(); g.translate(x, z); g.rotate(-a); g.fillStyle = 'rgba(255,255,255,.1)'; for (let n = 0; n < 5; n += 2) g.fillRect(-w / 2 + n * w / 5, -d / 2, w / 5, d); g.strokeStyle = 'rgba(255,255,255,.88)'; g.lineWidth = .13; const e = .35; g.strokeRect(-w / 2 + e, -d / 2 + e, w - 2 * e, d - 2 * e); g.beginPath(); g.moveTo(0, -d / 2 + e); g.lineTo(0, d / 2 - e); g.moveTo(1.1, 0); g.arc(0, 0, 1.1, 0, 7); g.stroke(); for (const s of [-1, 1]) g.strokeRect(s > 0 ? w / 2 - e - 1.5 : -w / 2 + e, -1.5, 1.5, 3); g.restore(); }
  golge(x, z, w, d, a = 0, guc = .5) { this.dip.push([x, z, w, d, a, guc]); }
  doku() { const g = this.c; for (const [x, z, w, d, a, k] of this.dip) { g.save(); g.translate(x, z); g.rotate(-a); g.scale(w, d); const s = g.createRadialGradient(0, 0, .25, 0, 0, .78); s.addColorStop(0, `rgba(44,52,60,${k})`); s.addColorStop(.45, `rgba(44,52,60,${k * .55})`); s.addColorStop(1, 'rgba(44,52,60,0)'); g.fillStyle = s; g.fillRect(-.8, -.8, 1.6, 1.6); g.restore(); }
    const t = new THREE.CanvasTexture(this.t); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
}

export function deniz() {
  const W = 256, veri = new Uint8Array(W * W * 4); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = (i / (W - 1) - .5) * 170, z = (j / (W - 1) - .5) * 140, k = (j * W + i) * 4; const s = kiyi(x, z); veri[k] = s > 0 ? 0 : Math.min(1, -s * .5 / 7) * 255; veri[k + 3] = 255; }
  const dt = new THREE.DataTexture(veri, W, W); dt.minFilter = dt.magFilter = THREE.LinearFilter; dt.needsUpdate = true;
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  mat.onBeforeCompile = s => { s.uniforms.uT = uT; s.uniforms.uDip = { value: dt };
    s.vertexShader = 'varying vec3 vD;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvD = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = `varying vec3 vD; uniform float uT; uniform sampler2D uDip;
      float hh(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float nn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }
      ` + s.fragmentShader.replace('#include <color_fragment>', `
      vec2 q = vD.xz; float ic = step(abs(q.x), 84.) * step(abs(q.y), 69.);
      float d = mix(7., texture2D(uDip, vec2(q.x / 170. + .5, q.y / 140. + .5)).r * 7., ic), n = nn(q * .35 + uT * .12) , n2 = nn(q * .07 - uT * .02);
      vec3 s = mix(vec3(.62, .88, .82), vec3(.30, .69, .75), smoothstep(.0, 2.4, d)); s = mix(s, vec3(.185, .53, .67), smoothstep(1.8, 6.6, d)); s *= .93 + .14 * n2 + .05 * n;
      float yakin = 1. - smoothstep(.1, 1.5, d), dalga = smoothstep(.72, .96, sin(d * 6.5 + uT * .9 + n * 3.4)) * yakin * smoothstep(.35, .6, nn(q * .5 + 9.));
      dalga = max(dalga, 1. - smoothstep(.05, .2, d + n * .1));
      float iz = smoothstep(.79, .83, nn(vec2(q.x * .55 + uT * .1, q.y * 2.6))) * smoothstep(.45, .7, nn(q * .06 + uT * .015)) * smoothstep(1.5, 3., d);
      float uz = length(vViewPosition); iz *= .8 - .8 * smoothstep(90., 230., uz);
      diffuseColor.rgb = mix(s, vec3(.93, .97, .96), clamp(dalga * .85 + iz * .42, 0., 1.));`); };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), mat); m.receiveShadow = true; return m;
}

