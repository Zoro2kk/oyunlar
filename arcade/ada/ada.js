// Ada sahnesi: ışık, kamera, hareketliler ve tabelaların ekrandaki yeri.
import * as THREE from '../vendor/three.module.min.js';
import { Yapici, canlandir, uT, tohumlu, yumusak } from './yapici.js';
import { tur, PIST, zemin, deniz, Boya, yukseklik, YER } from './arazi.js';
import { kur, araba, insan, HAT } from './yapilar.js';
import { kerkenez } from './kus.js';

const V = (...a) => new THREE.Vector3(...a), GUNES = V(-.62, .66, .42).normalize();
// az: kameranın yana dönüşü, eg: tepeden bakış (radyan), en ve boy: boş alana sığacak genişlik ve yükseklik; kus: ekranda x, y, derinlik, ölçek
export const BAKIS = {
  '': { h: [1, 2, 1], az: 0, eg: .64, en: 113, boy: 71, kus: [.62, -.46, .6, 1.9] },
  iz: { h: [-31, 1.4, 3.4], az: -.2, eg: .56, en: 32, boy: 21.5, kus: [.74, .3, .62, .62] },
  garaj: { h: [-1.4, 4.2, 15.5], az: -.2, eg: .175, en: 18.5, boy: 12.5, kus: [.62, .56, .66, .42] },
  ralli: { h: [14.2, 14.5, -11], az: .16, eg: .26, en: 34, boy: 22, kus: [.5, .42, .62, .8] },
  hotel: { h: [33, 7.7, 9.5], az: .36, eg: .2, en: 26.5, boy: 18.5, kus: [-.62, .1, .6, .62] },
  yenilikler: { h: [14.8, 3.1, 30.8], az: .34, eg: .19, en: 12.5, boy: 8.2, kus: [.62, .5, .7, .28] },
  yapimcilar: { h: [8, 2.7, 39], az: .62, eg: .25, en: 19, boy: 11.5, kus: [-.5, .55, .66, .42] },
};
export const DAR = { '': { h: [1, 3, 2], en: 147, boy: 82, eg: .72, kus: [.66, -.66, .6, 1.4] } };
export const CAPA = { iz: [-31, 7.2, -5.5], garaj: [-3.5, 8.6, 13], ralli: [20.5, 19.4, -10], hotel: [36.6, 16.9, 8], yenilikler: [14.6, 5.6, 30.4], yapimcilar: [8.4, 5.9, 41.5] };
// dar ekranda levha binanın hemen üstünde ve komşusundan uzakta durur
const CAPA_DAR = { hotel: [37.5, 14.6, 8], ralli: [19.5, 19.4, -10] };
// şeritte üstüne gelinen yer için kuşun asılı kaldığı nokta: yanında durur, önünü kapatmaz
const KONMA = { iz: [-47, 9, 9, 1.8], garaj: [-3, 8, 27, 1.6], ralli: [33.5, 21, -12, 1.7], hotel: [50, 12, 12, 1.8] };

export async function adaKur({ tuval, metin, tabelalar, bosluk, dar, hafif, ilk = '', hazir }) {
  const gl = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.02; gl.shadowMap.enabled = true; gl.info.autoReset = false;
  let oran = Math.min(devicePixelRatio || 1, hafif ? 1.5 : 1.75);
  const sahne = new THREE.Scene(), kam = new THREE.PerspectiveCamera(28, 1, 1, 1100); sahne.fog = new THREE.Fog(0xcfe3ea, 120, 480);
  // ışık: sıcak güneş, serin gök
  const gun = new THREE.DirectionalLight(0xffefd6, 2.95); gun.castShadow = true; gun.shadow.mapSize.setScalar(hafif ? 2048 : 4096); gun.shadow.bias = -.0004; gun.shadow.normalBias = .05; gun.shadow.radius = 2.2; gun.shadow.intensity = .86; sahne.add(gun, gun.target, new THREE.HemisphereLight(0xc9e2f8, 0xd8c9a8, 2.15));
  const gok = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 y; void main(){ y = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec3 y; void main(){ float h = normalize(y).y; vec3 c = mix(vec3(.625,.768,.823), vec3(.22,.50,.72), smoothstep(-.01, .42, h)); gl_FragColor = vec4(c, 1.); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); gok.renderOrder = -1; sahne.add(gok);

  const nefes = () => new Promise(r => setTimeout(r)); await nefes();
  const boya = new Boya(hafif ? 16 : 30), { k, i, c, L, parca, sayi } = await kur(boya, metin, nefes); await nefes(); const zem = zemin(boya.doku()); await nefes(); const su = deniz(); await nefes(); const doku = new THREE.CanvasTexture(L.t); doku.colorSpace = THREE.SRGBColorSpace; doku.anisotropy = 8;
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), ekle = (g, m, golge = true, al = true) => { const o = new THREE.Mesh(g, m); o.castShadow = golge; o.receiveShadow = al; o.frustumCulled = false; sahne.add(o); return o; };
  sahne.add(zem, su); ekle(k.geometri(), mat); ekle(i.geometri(), new THREE.MeshBasicMaterial({ vertexColors: true }), false, false); ekle(c.geometri(), canlandir(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))); ekle(L.geometri(), canlandir(new THREE.MeshLambertMaterial({ map: doku, emissive: 0xffffff, emissiveMap: doku, emissiveIntensity: .22 })), false);
  for (const p of parca) { p.castShadow = p.receiveShadow = true; p.computeBoundingSphere(); sahne.add(p); }

  // İZ: ışıklı izler ve gemiler
  const A = YER.iz, yolA = [[-8, -5], [-2, -5], [-2, -1], [-5, -1], [-5, 2], [0, 2], [0, 5], [-8, 5]], yolB = [[1, -5], [8, -5], [8, -1], [5, -1], [5, 2], [8, 2], [8, 5], [2, 5], [2, -1], [1, -1]];
  const izler = [yolA, yolB].map(p => { let s = 0; const q = p.map((a, n) => { const b = p[(n + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = { a, b, s, l }; s += l; return o; }); return { q, boy: s }; });
  const izAt = (iz, s) => { s = ((s % iz.boy) + iz.boy) % iz.boy; const o = iz.q.find(o => s < o.s + o.l) || iz.q[0], u = (s - o.s) / o.l; return [A.x + o.a[0] + (o.b[0] - o.a[0]) * u, A.z + o.a[1] + (o.b[1] - o.a[1]) * u, Math.atan2(o.b[0] - o.a[0], o.b[1] - o.a[1])]; };
  { const p = [], v = [], r = [], y0 = A.y - 1.96; izler.forEach((iz, m) => { const dort = (a, b, e, f, sa, sb, ya, yb) => { for (const [n, s, y] of [[a, sa, ya], [b, sb, ya], [e, sa, yb], [e, sa, yb], [b, sb, ya], [f, sb, yb]]) { p.push(...n); v.push(s, y, iz.boy); r.push(m); } };
      for (const o of iz.q) { const dx = (o.b[0] - o.a[0]) / o.l, dz = (o.b[1] - o.a[1]) / o.l, n = [-dz, dx], P = (e, yan, y) => [A.x + e[0] + n[0] * yan, y0 + y, A.z + e[1] + n[1] * yan], w = .09, h = .55;
        dort(P(o.a, -w, 0), P(o.b, -w, 0), P(o.a, -w, h), P(o.b, -w, h), o.s, o.s + o.l, 5, 6); dort(P(o.a, w, 0), P(o.b, w, 0), P(o.a, w, h), P(o.b, w, h), o.s, o.s + o.l, 5, 6); dort(P(o.a, -w, h), P(o.b, -w, h), P(o.a, w, h), P(o.b, w, h), o.s, o.s + o.l, 7, 7);
        dort(P(o.a, -1, .02), P(o.b, -1, .02), P(o.a, 1, .02), P(o.b, 1, .02), o.s, o.s + o.l, -1, 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aIz', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('aKim', new THREE.Float32BufferAttribute(r, 1));
    const m = new THREE.ShaderMaterial({ uniforms: { uT }, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec3 aIz; attribute float aKim; varying vec3 v; varying float kim; void main(){ v = aIz; kim = aKim; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float uT; varying vec3 v; varying float kim; void main(){ float g = mod(uT * 4.6 + kim * 9. - v.x, v.z), son = v.z * .72, a = 1. - smoothstep(son - 6., son, g); if (a < .01) discard;
        vec3 r = kim < .5 ? vec3(.05, .78, 1.) : vec3(1., .09, .42); float y = v.y; if (y > 4.) { a *= y > 6.5 ? 1. : .55 + .4 * (y - 5.); r = mix(r, vec3(1.), y > 6.5 ? .55 : .12); } else { a *= pow(1. - abs(y), 2.2) * .62; } r += vec3(.6) * exp(-g * 2.2) * a; gl_FragColor = vec4(r * a, a); #include <colorspace_fragment>
      }`.replace('#include', '\n#include') }); const o = ekle(g, m, false, false); o.renderOrder = 2; }
  const gemi = (() => { const y = new Yapici({ ao: false, titre: 0 }), g = new THREE.BufferGeometry(), P = [0, .5, -.1, 0, .22, 1, .52, .16, -.6, 0, .5, -.1, -.52, .16, -.6, 0, .22, 1, 0, .5, -.1, .52, .16, -.6, 0, .2, -.32, 0, .5, -.1, 0, .2, -.32, -.52, .16, -.6]; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); y.ekle(g, 0xffffff); const m = new THREE.InstancedMesh(y.geometri(), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x555555, side: THREE.DoubleSide }), 2); m.setColorAt(0, new THREE.Color(0x9ff4ff)); m.setColorAt(1, new THREE.Color(0xff9ac6)); m.frustumCulled = false; sahne.add(m); return m; })();

  // telesiyej koltukları
  const koltuk = (() => { const y = new Yapici({ ao: false }); y.kutu(.06, 1.25, .06, 0, -1.25, 0, 0x2c3a43); y.kutu(1.3, .08, .5, 0, -1.7, .1, 0x7a4a30); y.kutu(1.3, .55, .08, 0, -1.66, -.16, 0xc23a30); for (const s of [-.62, .62]) y.kutu(.06, .5, .06, s, -1.7, -.14, 0x2c3a43); y.kutu(1.3, .06, .06, 0, -1.25, 0, 0x2c3a43); y.kutu(.36, .55, .3, -.3, -1.6, 0, 0x3f8fb0); y.kutu(.28, .28, .28, -.3, -1.06, 0, 0xf0c552); y.kutu(.24, .5, .2, -.3, -2.02, .3, 0x2d3340); y.kutu(.1, .05, 1.3, -.3, -2.08, .5, 0xe8b13f); const m = new THREE.InstancedMesh(y.geometri(), mat, 12); m.castShadow = true; m.frustumCulled = false; sahne.add(m); return m; })();
  const hat = u => { u = ((u % 1) + 1) % 1; const yukari = u < .5, w = (yukari ? u * 2 : 2 - u * 2) * (HAT.k.length - 1), n = Math.min(HAT.k.length - 2, Math.floor(w)), f = w - n, a = HAT.k[n], b = HAT.k[n + 1], s = yukari ? 1.3 : -1.3; return [a[0] + (b[0] - a[0]) * f + Math.cos(HAT.yon) * s, a[1] + (b[1] - a[1]) * f - .25 * Math.sin(f * Math.PI), a[2] + (b[2] - a[2]) * f - Math.sin(HAT.yon) * s, HAT.yon + (yukari ? 0 : Math.PI)]; };
  // arabalar, kayakçı
  const ARABA = 5, turY = tur(), turBoy = turY.getLength(), arabalar = (() => { const y = new Yapici({ ao: true }); araba(y, 0xf4f1ea); const m = new THREE.InstancedMesh(y.geometri(), mat, ARABA); [0xf2c14a, 0x7fb6c4, 0xf4f1ea, 0xd9694a, 0x8fae7c].forEach((r, n) => m.setColorAt(n, new THREE.Color(r))); m.castShadow = true; m.frustumCulled = false; sahne.add(m); return m; })();
  const kayakci = (() => { const y = new Yapici({ ao: false, can: true }); insan(y, 0, .06, 0, 0, { ust: 0xe05a3c, alt: 0x2d3340, sapka: 0x2f6fa8 }); for (const s of [-.16, .16]) y.kutu(.12, .05, 1.8, s, 0, .15, 0xf0c552); y.cubuk([.45, .9, .2], [.6, .05, -.4], .04, 0x2c3a43); y.cubuk([-.45, .9, .2], [-.6, .05, -.4], .04, 0x2c3a43); return ekle(y.geometri(), mat); })();
  // bulutlar, baca dumanı, açıkta yelkenli
  const r = tohumlu(31), bulut = []; for (const [x, z, h, s] of [[-52, -44, 25, 1.25], [58, -40, 29, 1.4], [-74, 8, 24, 1], [70, 24, 27, 1.05], [-30, -62, 30, 1.5], [32, -70, 31, 1.3], [-62, 48, 26, .9]]) for (let n = 0; n < 7; n++) bulut.push([(n - 3) * 2.7 * s + r() * 1.4, h + r() * 1.5 - Math.abs(n - 3) * .45, (r() - .5) * 4.4 * s, (3.5 - Math.abs(n - 3) * .62 + r()) * s, r() * 6, x, z]);
  const bulutlar = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xb9d0e0, emissiveIntensity: .42 }), bulut.length); bulutlar.geometry.computeVertexNormals(); bulutlar.castShadow = true; bulutlar.frustumCulled = false; sahne.add(bulutlar);
  const duman = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xf2f5f7, emissive: 0x9fb0bc, emissiveIntensity: .5, transparent: true, opacity: .62, depthWrite: false }), 7); duman.frustumCulled = false; sahne.add(duman);
  const yelkenli = (() => { const y = new Yapici({ ao: false }); y.kutu(1.7, .8, 5.6, 0, 0, 0, 0xf7f3ea); y.kutu(1.75, .26, 5.7, 0, .12, 0, 0x2f5f78); y.kutu(1.1, .6, 1.8, 0, .8, -.4, 0xc99a66); y.boru(.07, .1, 8, 6, 0, .8, .4, 0x7c5a3c); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 1.8, .2, 0, 1.8, -3, .5, 5, -.4, .5, 5, -.4, 0, 8.6, .35, 0, 1.8, .2, 0, 1.6, .7, .4, 4, 1.3, 0, 7.8, .5, 0, 1.6, .7, 0, 1.4, 3.3, .4, 4, 1.3], 3)); y.ekle(g, 0xfffaf0); return ekle(y.geometri(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); })();
  const kus = kerkenez(); sahne.add(kus.kok);

  // --- kamera ---
  let W = 1, H = 1, secili = ilk, simdi = null, bas = null, gec = 1, sure = 1, sagaSol = 0, yukari = 0, hSag = 0, hYuk = 0, yerlesti = false;
  const kusP = V(), kusHiz = V(), kusOnce = V(), kusOlcek = { v: 1 }; let kusYon = .5, kusYat = 0, suz = 0;
  const gecis = (a, b, u) => a + (b - a) * u;
  function hedefDurum(ad) { const o = { ...BAKIS[ad], ...(dar() && DAR[ad]) }, b = bosluk(ad), fw = Math.max(120, W - b.sol - b.sag), fh = Math.max(120, H - b.ust - b.alt), t = Math.tan(14 * Math.PI / 180), u = Math.max(o.en / (2 * t * fw / H), o.boy / (2 * t * fh / H)); return { x: o.h[0], y: o.h[1], z: o.h[2], az: o.az, eg: o.eg, ls: Math.log(u), kx: (b.sag - b.sol) / 2, ky: (b.alt - b.ust) / 2, kus: o.kus, fw, fh }; }
  function koy(d, az = 0, eg = 0) { const u = Math.exp(d.ls), a = d.az + az, e = Math.min(1.45, Math.max(.12, d.eg + eg)); kam.position.set(d.x + u * Math.sin(a) * Math.cos(e), Math.max(3, d.y + u * Math.sin(e)), d.z + u * Math.cos(a) * Math.cos(e)); kam.up.set(0, 1, 0); kam.lookAt(d.x, d.y, d.z); kam.setViewOffset(W, H, d.kx, d.ky, W, H); kam.updateMatrixWorld(); return u; }
  const kusHedef = (() => { const n = V(); return d => { const u = koy(d), [x, y, z, s] = d.kus, cx = (W / 2 - d.kx + x * d.fw / 2) / W * 2 - 1, cy = 1 - (H / 2 - d.ky - y * d.fh / 2) / H * 2; n.set(cx, cy, .5).unproject(kam).sub(kam.position).normalize(); const der = u * z; return { p: kam.position.clone().addScaledVector(n, der), s }; }; })();
  let kusH = null, ustunde = false, dondu = false;
  function sec(ad, hemen) { secili = ad; ustunde = false; const d = hedefDurum(ad); kusH = kusHedef(d); if (hemen || !simdi) { simdi = { ...d }; gec = 1; if (!yerlesti || hemen) { kusP.copy(kusH.p); kusOnce.copy(kusP); kusOlcek.v = kusH.s; yerlesti = true; } } else { bas = { ...simdi, az: simdi.az + sagaSol, eg: simdi.eg + yukari }; sagaSol = hSag = yukari = hYuk = 0; gec = 0; sure = 1.55; } uyan(); }
  function boyut() { const b = tuval.getBoundingClientRect(); if (!b.width) return; W = Math.round(b.width); H = Math.round(b.height); for (const t of tabelalar) t.w = 0; gl.setPixelRatio(oran); gl.setSize(W, H, false); kam.aspect = W / H; kam.updateProjectionMatrix(); if (simdi && gec >= 1) sec(secili, true); uyan(); }

  const D = new THREE.Object3D(), t3 = V(), p3 = V(); let T = 0, son = 0, acik = true, gorunur = !document.hidden, donuk = false, istek = 0, say = 0, top = 0, giris = false;
  function yaz(m, n, x, y, z, ry = 0, s = 1, rz = 0, rx = 0) { D.position.set(x, y, z); D.rotation.set(rx, ry, rz, 'YXZ'); D.scale.setScalar(s); D.updateMatrix(); m.setMatrixAt(n, D.matrix); }
  const sikis = (t, x, b) => Math.max((b.kose && t.y < b.kose[1] ? b.kose[0] : b.sol) + t.w + 4, Math.min(W - b.sag - t.w - 4, x));
  function adim(dt) {
    uT.value = T;
    // kamera
    const h = hedefDurum(secili); if (gec < 1) { gec = Math.min(1, gec + dt / sure); const u = gec < .5 ? 4 * gec ** 3 : 1 - (-2 * gec + 2) ** 3 / 2; for (const n of ['x', 'y', 'z', 'az', 'eg', 'ls', 'kx', 'ky']) simdi[n] = gecis(bas[n], h[n], u); if (!giris) simdi.ls += Math.sin(u * Math.PI) * .16; if (gec >= 1) giris = false; } else Object.assign(simdi, h);
    const y = 1 - Math.exp(-dt * 9); sagaSol += (hSag - sagaSol) * y; yukari += (hYuk - yukari) * y; const cevrik = Math.abs(sagaSol) + Math.abs(yukari) > .004; if (!ustunde && (cevrik || dondu)) kusH = kusHedef({ ...h, az: h.az + sagaSol, eg: h.eg + yukari }); dondu = cevrik; const uz = koy(simdi, sagaSol + Math.sin(T * .16) * (secili ? .025 : .035), yukari);
    sahne.fog.near = uz * .95; sahne.fog.far = uz * .95 + 330; gok.position.copy(kam.position);
    const R = Math.min(74, Math.max(17, uz * .52)); if (Math.abs(R - gun.shadow.camera.right) > .01) { Object.assign(gun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 10, far: 260 }); gun.shadow.camera.updateProjectionMatrix(); } gun.target.position.set(simdi.x, 0, simdi.z); gun.position.copy(gun.target.position).addScaledVector(GUNES, 130); gun.shadow.normalBias = .02 + R * .0009;
    // oyundaki hareketliler
    izler.forEach((iz, n) => { const [x, z, a] = izAt(iz, T * 4.6 + n * 9); yaz(gemi, n, x, A.y - 1.82 + Math.sin(T * 5 + n) * .03, z, a, .95); }); gemi.instanceMatrix.needsUpdate = true;
    for (let n = 0; n < 12; n++) { const [x, y1, z, a] = hat(n / 12 + T * .0125); yaz(koltuk, n, x, y1, z, a, 1, 0, Math.sin(T * 1.3 + n) * .05); } koltuk.instanceMatrix.needsUpdate = true;
    for (let n = 0; n < ARABA; n++) { const s = ((T * 1.75 + turBoy * n / ARABA) % turBoy) / turBoy; turY.getPointAt(s, p3); turY.getTangentAt(s, t3); const h = yukseklik(p3.x, p3.z); yaz(arabalar, n, p3.x, h + .02, p3.z, Math.atan2(t3.x, t3.z), .62, 0, -Math.atan2((yukseklik(p3.x + t3.x * .7, p3.z + t3.z * .7) - yukseklik(p3.x - t3.x * .7, p3.z - t3.z * .7)) / 1.4, 1)); } arabalar.instanceMatrix.needsUpdate = true;
    { const [a, b] = PIST, u = (T * .085) % 1.12, q = Math.min(1, u), o = Math.sin(q * 22) * .8, x = a[0] + (b[0] - a[0]) * q + .69 * o, z = a[1] + (b[1] - a[1]) * q - .72 * o; kayakci.position.set(x, yukseklik(x, z) + .05, z); kayakci.rotation.set(.1, Math.atan2(b[0] - a[0], b[1] - a[1]) + Math.cos(q * 22) * .7, -Math.cos(q * 22) * .3, 'YXZ'); kayakci.scale.setScalar(.85 * Math.min(1, u * 20) * (1 - yumusak(u, 1.02, 1.1)) + .0001); }
    const aS = Math.sin(simdi.az + sagaSol), aC = Math.cos(simdi.az + sagaSol); bulut.forEach(([x, y1, z, s, a, ox, oz], n) => { const X = ox + Math.sin(T * .02 + oz) * 4, yan = X * aC - oz * aS, on = X * aS + oz * aC, it = secili ? 0 : (yan < 0 ? -1 : 1) * Math.max(0, 74 - Math.abs(yan)) * yumusak(on, -4, 26); yaz(bulutlar, n, X + x + it * aC, y1, oz + z - it * aS, a, s); }); bulutlar.instanceMatrix.needsUpdate = true;
    { const q = -.12, s = .92, lx = 3.9, lz = -1.2, bx = YER.ralli.x + (lx * Math.cos(q) + lz * Math.sin(q)) * s, bz = YER.ralli.z + (-lx * Math.sin(q) + lz * Math.cos(q)) * s; for (let n = 0; n < 7; n++) { const u = (T * .13 + n / 7) % 1; yaz(duman, n, bx + u * u * 3.2 + Math.sin(n * 2 + T) * .15, YER.ralli.y + 10.2 + u * 4.6, bz - u * .8, n, (.25 + u * 1.05) * (1 - yumusak(u, .7, 1))); } duman.instanceMatrix.needsUpdate = true; }
    { const a = T * .018 + 2.2; yelkenli.position.set(Math.cos(a) * 66 + 4, .0 + Math.sin(T * 1.1) * .12, Math.sin(a) * 52); yelkenli.rotation.set(0, -a, .09 + Math.sin(T * .9) * .03, 'YXZ'); }
    // kuş: yaylı takip, dönüşte yatış
    if (kusH) { const kal = t3.copy(kusH.p).sub(kusP), uzk = kal.length(); kusHiz.addScaledVector(kal, dt * 9).multiplyScalar(Math.exp(-dt * 4.6)); kusP.addScaledVector(kusHiz, dt); kusOlcek.v += (kusH.s - kusOlcek.v) * (1 - Math.exp(-dt * 2.6)); const hz = kusHiz.length() / Math.max(1, uz) * 60 / 22; suz += (Math.min(1, hz * .9) * (uzk > .4 ? 1 : .3) - suz) * (1 - Math.exp(-dt * 6));
      const dur = simdi.az + sagaSol - .5, git = Math.atan2(-kusHiz.x, -kusHiz.z); let f = (suz > .16 ? git : dur) - kusYon; f = Math.atan2(Math.sin(f), Math.cos(f)); const don = f * (1 - Math.exp(-dt * 3.4)); kusYon += don; kusYat += (Math.max(-.7, Math.min(.7, don / Math.max(dt, .004) * .32)) - kusYat) * (1 - Math.exp(-dt * 5));
      const s = kusOlcek.v; kus.kok.position.copy(kusP).add(p3.set(Math.sin(T * .7) * .22 * s, Math.sin(T * 1.15) * .28 * s, Math.cos(T * .53) * .2 * s)); kus.kok.rotation.set(0, kusYon, 0); kus.kok.scale.setScalar(s); kus.canlan(T, suz, kusYat); }
    // tabelalar: 3B noktanın ekrandaki yeri; kenara taşmaz, birbirine binen levhalar yana açılır
    const b = bosluk(secili), G = []; for (const t of tabelalar) { p3.fromArray(dar() && CAPA_DAR[t.ad] || CAPA[t.ad]).project(kam); t.x = (p3.x * .5 + .5) * W; t.y = (.5 - p3.y * .5) * H; const ic = t.ad !== secili && p3.z < 1 && t.x > b.sol + 30 && t.x < W - b.sag - 30 && t.y > (dar() ? 60 : secili ? 124 : 66) && t.y < H - b.alt + 6;
      if (t.el.hidden === ic && (ic || !t.el.contains(document.activeElement))) t.el.hidden = !ic; if (ic && t.a) { if (!t.w) { t.w = t.a.offsetWidth / 2 + 5; t.h = t.a.offsetHeight + 7; } if (t.w > 6) { t.k = sikis(t, t.x, b); G.push(t); } } }
    for (let n = 0; n < 3; n++) for (const p of G) for (const q of G) if (p !== q && p.k <= q.k && Math.abs(p.y - q.y) < p.h) { const f = p.w + q.w + 3 - (q.k - p.k); if (f > 0) { p.k = sikis(p, p.k - f / 2, b); q.k = sikis(q, q.k + f / 2, b); } }
    for (const t of tabelalar) t.el.style.transform = `translate(${t.x.toFixed(1)}px,${t.y.toFixed(1)}px)`; for (const t of G) { const m = (t.k - t.x).toFixed(1) + 'px'; if (t.m !== m) t.a.style.marginLeft = t.m = m; }
  }
  function ciz() { gl.info.reset(); gl.render(sahne, kam); }
  function dongu(z) { istek = 0; if (!acik || !gorunur || donuk) return; const dt = Math.min(.05, (z - (son || z)) / 1000); T += dt; son = z; adim(dt); ciz();
    if (dt > 0 && dt < .05) { top += dt; if (++say === 50) { const ort = top / 50; if (ort > .0235 && oran > .8) { oran = Math.max(.75, oran * .82); gl.setPixelRatio(oran); gl.setSize(W, H, false); } say = top = 0; } } istek = requestAnimationFrame(dongu); }
  function uyan() { if (!istek && acik && gorunur && !donuk) { son = 0; istek = requestAnimationFrame(dongu); } }
  document.addEventListener('visibilitychange', () => { gorunur = !document.hidden; uyan(); });

  // sürükleyince ada döner
  let tut = null; tuval.addEventListener('pointerdown', e => { if (e.button) return; tut = [e.clientX, e.clientY, hSag, hYuk]; tuval.setPointerCapture(e.pointerId); tuval.classList.add('tutuluyor'); if (giris) atla(); });
  tuval.addEventListener('pointermove', e => { if (!tut) return; hSag = Math.max(-.95, Math.min(.95, tut[2] - (e.clientX - tut[0]) * .0042)); if (e.pointerType === 'mouse') hYuk = Math.max(-.2, Math.min(.35, tut[3] + (e.clientY - tut[1]) * .0024)); });
  for (const o of ['pointerup', 'pointercancel']) tuval.addEventListener(o, () => { tut = null; tuval.classList.remove('tutuluyor'); });
  function atla() { if (giris) { bas = { ...simdi }; gec = .55; sure = .8; } }

  await nefes(); boyut(); sec(ilk, true);
  const yuksek = () => { const d = hedefDurum(''); return { ...d, az: -.75, eg: 1.18, ls: d.ls + .95, z: d.z + 4 }; };
  if (!ilk) { bas = yuksek(); simdi = { ...bas }; gec = 0; sure = 2.4; giris = true; }
  new ResizeObserver(boyut).observe(tuval);
  T = 20; adim(0); await gl.compileAsync(sahne, kam); ciz(); hazir?.();
  // süzgeçte ya da şeritte bir oyunun üstüne gelince kuş oraya kayar, kamera durur
  function bakin(ad) { if (secili) return; if (ad) { const q = KONMA[ad]; ustunde = !!q; if (q) kusH = { p: V(q[0], q[1], q[2]), s: q[3] }; } else { const d = { ...simdi }; ustunde = false; kusH = kusHedef(hedefDurum('')); koy(d); } uyan(); }
  const ada = { sec, bakin, uyan, atla, calis(e) { acik = e; uyan(); }, girisMi: () => giris,
    olc: () => ({ cagri: gl.info.render.calls, ucgen: gl.info.render.triangles, oran, en: W, boy: H, agac: sayi }),
    kare(t, ad = secili) { donuk = true; T = t; giris = false; sec(ad, true); adim(0); for (let n = 0; n < 3; n++) adim(.0001); T = t; ciz(); return tabelalar.map(o => [o.ad, ...o.el.style.transform.match(/[\d.-]+/g).map(Number)]); }, acilisKare() { donuk = true; T = 20; secili = ''; bas = yuksek(); simdi = { ...bas }; gec = 0; sure = 1e9; adim(0); ciz(); }, surdur() { donuk = false; uyan(); } };
  return ada;
}


