// Elde kurulan düz yüzlü parçaları tek örgüde toplar: bir yapıcı = bir çizim çağrısı.
import * as THREE from '../vendor/three.module.min.js';

export function tohumlu(t) { let a = t >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
const h2 = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967295; };
export const yumusak = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function gurultu(x, z) { const i = Math.floor(x), j = Math.floor(z), u = yumusak(x - i, 0, 1), v = yumusak(z - j, 0, 1);
  return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; }
export const fbm = (x, z) => gurultu(x, z) * .55 + gurultu(x * 2.1 + 7, z * 2.1 + 3) * .3 + gurultu(x * 4.3 + 1, z * 4.3 + 9) * .15;

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), R = new THREE.Color();
const kup = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(); kup.translate(0, .5, 0);
const onbellek = new Map();
const al = (k, f) => { if (!onbellek.has(k)) { const g = f(); onbellek.set(k, g.index ? g.toNonIndexed() : g); } return onbellek.get(k); };

export class Yapici {
  constructor({ ao = true, titre = .035, can = false } = {}) { this.p = []; this.c = []; this.k = can ? [] : null; this.can = [0, 0, 0, 0]; this.m = new THREE.Matrix4(); this.yigin = []; this.ao = ao; this.titre = titre; this.r = tohumlu(91); }
  git(x, y, z, ry = 0, s = 1) { this.yigin.push(this.m.clone()); this.m = this.m.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s))); return this; }
  don() { this.m = this.yigin.pop(); return this; }
  ekle(geo, renk, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo, a = g.attributes.position.array;
    M.compose(P.set(o.x || 0, o.y || 0, o.z || 0), Q.setFromEuler(E.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), S.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1));
    const oyna = (o.parlak || 1) + (this.r() - .5) * 2 * this.titre, ao = o.ao ?? this.ao;
    for (let i = 0; i < a.length; i += 9) {
      const v = [A.fromArray(a, i), B.fromArray(a, i + 3), C.fromArray(a, i + 6)]; for (const q of v) q.applyMatrix4(M);
      const ny = (C.z - A.z) * (B.x - A.x) * -1 + (C.x - A.x) * (B.z - A.z), h = typeof renk === 'function' ? renk((A.x + B.x + C.x) / 3, (A.y + B.y + C.y) / 3, (A.z + B.z + C.z) / 3, ny) : renk;
      R.set(h);
      for (const q of v) { let f = oyna; if (ao) f *= .72 + .28 * yumusak(q.y, -.1, 1.7); this.c.push(R.r * f, R.g * f, R.b * f); q.applyMatrix4(this.m); this.p.push(q.x, q.y, q.z); if (this.k) this.k.push(...this.can); }
    }
    return this;
  }
  kutu(w, h, d, x, y, z, renk, o = {}) { return this.ekle(kup, renk, { ...o, x, y, z, sx: w, sy: h, sz: d }); }
  boru(r1, r2, h, n, x, y, z, renk, o = {}) { return this.ekle(al(`b${r1},${r2},${n}`, () => new THREE.CylinderGeometry(r1, r2, 1, n).translate(0, .5, 0)), renk, { ...o, x, y, z, sy: h }); }
  top(r, x, y, z, renk, o = {}) { return this.ekle(al('t' + (o.d || 0), () => new THREE.IcosahedronGeometry(1, o.d || 0)), renk, { ...o, x, y, z, sx: r * (o.ex || 1), sy: r * (o.ey || 1), sz: r * (o.ez || 1) }); }
  halka(r, k, x, y, z, renk, o = {}) { return this.ekle(al(`h${r},${k}`, () => new THREE.TorusGeometry(r, k, 5, 14)), renk, { ...o, x, y, z }); }
  // iki nokta arasında ince çubuk
  cubuk(a, b, k, renk, o = {}) { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); return this.ekle(kup, renk, { ...o, x: a[0], y: a[1], z: a[2], sx: k, sz: k, sy: L, ry: Math.atan2(d.x, d.z), rx: Math.acos(d.y / L) }); }
  // beşik çatı: mahya z boyunca; dolgu üçgeni duvar renginde
  besik(w, h, d, x, y, z, renk, duvar, { sacak = .35, kalin = .22, kar = 0, ry = 0 } = {}) {
    const g = al(`d`, () => { const g = new THREE.BufferGeometry(); const v = [[-.5, 0, .5], [.5, 0, .5], [0, 1, .5], [.5, 0, -.5], [-.5, 0, -.5], [0, 1, -.5]]; g.setAttribute('position', new THREE.Float32BufferAttribute([0, 1, 2, 3, 4, 5].flatMap(i => v[i]), 3)); return g; });
    this.git(x, y, z, ry); this.ekle(g, duvar, { sx: w, sy: h, sz: d, ao: false });
    const e = Math.atan2(h, w / 2), L = Math.hypot(h, w / 2) + sacak;
    for (const s of [-1, 1]) { const cx = s * (w / 2 + Math.cos(e) * sacak) / 2 , cy = (h - Math.sin(e) * sacak) / 2;
      this.ekle(kup, renk, { x: cx, y: cy, z: 0, rz: -s * e, sx: L, sy: kalin, sz: d + sacak * 2, ao: false });
      if (kar) this.ekle(kup, 0xf3f7fb, { x: cx + s * Math.sin(e) * kalin, y: cy + Math.cos(e) * kalin, z: 0, rz: -s * e, sx: L + .12, sy: kar, sz: d + sacak * 2 + .16, ao: false }); }
    return this.don();
  }
  kirma(w, h, d, x, y, z, renk) { return this.ekle(al('k', () => new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).translate(0, .5, 0)), renk, { x, y, z, sx: w, sy: h, sz: d, ao: false }); }
  geometri() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); if (this.k) g.setAttribute('aCan', new THREE.Float32BufferAttribute(this.k, 4)); g.computeVertexNormals(); return g; }
}

// Yazılı levhalar tek dokuda
export class Levhalar {
  constructor() { this.t = document.createElement('canvas'); this.t.width = 2048; this.t.height = 1024; this.x = this.t.getContext('2d'); this.b = {}; this.px = 0; this.py = 0; this.sat = 0; this.p = []; this.u = []; this.k = []; }
  ciz(ad, w, h, f) { if (this.px + w > 2048) { this.px = 0; this.py += this.sat; this.sat = 0; } const c = this.x; c.save(); c.beginPath(); c.rect(this.px, this.py, w, h); c.clip(); c.translate(this.px, this.py); f(c, w, h); c.restore(); this.b[ad] = [this.px, this.py, w, h]; this.px += w; this.sat = Math.max(this.sat, h); }
  as(ad, w, h, m, o = {}, can = [0, 0, 0, 0]) { const [px, py, pw, ph] = this.b[ad], e = 1.5, u0 = (px + e) / 2048, u1 = (px + pw - e) / 2048, v0 = 1 - (py + ph - e) / 1024, v1 = 1 - (py + e) / 1024;
    M.compose(P.set(o.x || 0, o.y || 0, o.z || 0), Q.setFromEuler(E.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), S.set(1, 1, 1)).premultiply(m);
    const k = [[-w / 2, -h / 2, u0, v0], [w / 2, -h / 2, u1, v0], [w / 2, h / 2, u1, v1], [-w / 2, h / 2, u0, v1]];
    for (const i of [0, 1, 2, 0, 2, 3]) { A.set(k[i][0], k[i][1], 0).applyMatrix4(M); this.p.push(A.x, A.y, A.z); this.u.push(k[i][2], k[i][3]); this.k.push(...can); } }
  geometri() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('aCan', new THREE.Float32BufferAttribute(this.k, 4)); g.computeVertexNormals(); return g; }
}

// Küçük salınım ve zıplama (insan, tekne, bayrak): aCan = faz, zıplama, salınım, taban y
export const uT = { value: 0 };
export function canlandir(mat) { mat.onBeforeCompile = s => { s.uniforms.uT = uT;
  s.vertexShader = 'attribute vec4 aCan; uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    transformed.x += aCan.z * (position.y - aCan.w) * sin(uT * 1.6 + aCan.x);
    transformed.y += aCan.y * (.5 + .5 * sin(uT * 2.3 + aCan.x * 1.7));`); }; return mat; }

