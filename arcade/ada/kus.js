// Kerkenez: havada asılı durur, başı sabit kalır, gövdesi ve kanatları rüzgârı dengeler. Burnu -z yönünde.
import * as THREE from '../vendor/three.module.min.js';
import { Yapici } from './yapici.js';

const KIZIL = 0xc8683a, KIZIL2 = 0xb65a30, KOYU = 0x3a2c2c, KOYU2 = 0x574342, BAS = 0x67869a, BAS2 = 0x7b99aa, KARIN = 0xecd0a2, KUYRUK = 0x86a0af;

// tek tüy: kökten uca, sırtı hafif kabarık şerit
function tuy(y, x, h, z, aci, boy, en, renk, egim = 0) {
  const N = 7, p = [], sek = u => en * (u < .15 ? .55 + u * 3 : u > .72 ? Math.sqrt(Math.max(0, 1 - ((u - .72) / .28) ** 2)) * .98 + .02 : 1) * .5;
  for (let n = 0; n < N; n++) { const u = n / N, v = (n + 1) / N, a = sek(u), b = sek(v), zu = u * boy, zv = v * boy; for (const s of [-1, 1]) { const A = [0, .045, zu], B = [0, .045 * (1 - v * .6), zv], C = [s * a, 0, zu], D = [s * b, 0, zv]; p.push(...(s > 0 ? [...A, ...B, ...C, ...C, ...B, ...D] : [...A, ...C, ...B, ...C, ...D, ...B])); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const S = Math.sin(aci), C = Math.cos(aci); y.ekle(g, (a, b, c) => renk(((a - x) * S + (c - z) * C) / boy), { x, y: h, z, ry: aci, rx: egim });
}
const orgu = (y, mat) => { const m = new THREE.Mesh(y.geometri(), mat); m.castShadow = true; return m; };

export function kerkenez() {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .82, metalness: 0 }), Y = () => new Yapici({ ao: false, titre: .05 });
  const kok = new THREE.Group(), govde = new THREE.Group(); kok.add(govde);
  // gövde
  const b = Y(), H = [[-1.12, .15, .26, .27], [-.85, .13, .37, .36], [-.4, .07, .45, .41], [.15, .02, .41, .36], [.65, .02, .28, .25], [1.1, .05, .15, .12], [1.35, .06, .05, .05]], n = 10, p = [];
  for (let k = 0; k < H.length - 1; k++) for (let i = 0; i < n; i++) { const q = (h, j) => { const a = j / n * Math.PI * 2; return [Math.sin(a) * h[2], h[1] + Math.cos(a) * h[3], h[0]]; }, A = q(H[k], i), B = q(H[k], i + 1), C = q(H[k + 1], i), D = q(H[k + 1], i + 1); p.push(...A, ...C, ...B, ...B, ...C, ...D); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.ekle(g, (x, y, z) => y > .02 + z * .02 ? (z < -.98 ? BAS : z > .75 ? BAS2 : z > .1 ? KIZIL2 : KIZIL) : KARIN);
  for (const [x, z] of [[0, -.75], [.17, -.55], [-.17, -.5], [.02, -.32], [.24, -.18], [-.22, -.12], [.05, .05], [-.12, .3], [.15, .3]]) b.kutu(.075, .02, .13, x, .07 + Math.sqrt(Math.max(.02, 1 - (x / .44) ** 2)) * .4 - Math.max(0, z) * .16 - Math.max(0, -z - .55) * .1, z, KOYU);
  for (const [x, z] of [[.1, -.8], [-.12, -.65], [.2, -.5], [-.24, -.4], [.05, -.35], [.16, -.12], [-.14, -.05]]) b.kutu(.05, .02, .17, x, .06 - Math.sqrt(1 - (x / .44) ** 2) * .42, z, KOYU2);
  for (const s of [-1, 1]) { b.kutu(.1, .1, .3, s * .14, -.36, .3, 0xe9b93c); for (const t of [-.05, .05]) b.kutu(.03, .04, .16, s * .14 + t, -.4, .5, 0x33272a); } govde.add(orgu(b, mat));
  // baş
  const h = Y(); h.top(.33, 0, 0, 0, (x, y, z) => y < -.1 && z < .1 ? 0xeadfc8 : y > .12 ? BAS2 : BAS, { d: 1, ez: 1.12 }); h.boru(.02, .1, .2, 6, 0, -.02, -.32, 0xf0bb3a, { rx: -1.75 }); h.boru(.005, .07, .2, 5, 0, -.05, -.42, 0x3a4550, { rx: -2.1 });
  for (const s of [-1, 1]) { h.top(.088, s * .235, .06, -.2, 0xf2b632, { d: 1, ex: .5 }); h.top(.066, s * .262, .06, -.215, 0x15110f, { d: 1, ex: .5 }); h.kutu(.05, .2, .08, s * .225, -.2, -.2, KOYU2); }
  const bas = new THREE.Group(); bas.position.set(0, .24, -1.3); bas.add(orgu(h, mat)); kok.add(bas);
  // kuyruk yelpazesi: uçtan önce koyu bant, en uçta beyaz
  const t = Y(); for (let i = -4; i <= 4; i++) tuy(t, i * .035, -.012 * Math.abs(i), 0, i * .145, 2.05 - Math.abs(i) * .075, .4, u => u > .945 ? 0xf6f3ec : u > .76 ? 0x231d20 : i % 2 ? KUYRUK : 0x7b96a6);
  const kuyruk = new THREE.Group(); kuyruk.position.set(0, .08, 1.02); kuyruk.add(orgu(t, mat)); govde.add(kuyruk);
  // kanatlar
  const kol = Y(), el = Y();
  { const v = [[-.05, .05, -.55], [.6, .1, -.86], [1.3, .05, -.82], [1.32, 0, -.1], [.62, .02, .1], [-.05, .02, .3], [-.05, .13, -.15], [.62, .15, -.42], [1.3, .09, -.48]], f = [[0, 6, 1], [1, 6, 7], [1, 7, 2], [2, 7, 8], [6, 5, 7], [5, 4, 7], [7, 4, 8], [4, 3, 8], [2, 8, 3]], q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(f.flat().flatMap(i => v[i]), 3)); kol.ekle(q, (x, y, z) => z < -.6 ? 0xc4683a : KIZIL);
    for (const [x, z] of [[.2, -.35], [.42, -.55], [.5, -.2], [.72, -.4], [.85, -.62], [.95, -.25], [1.12, -.45], [.28, 0], [.7, -.05]]) kol.kutu(.1, .02, .1, x, .135 - Math.abs(z + .42) * .12, z, KOYU, { ry: .7 });
    for (let i = 0; i < 7; i++) tuy(kol, .08 + i * .2, .0 - i * .002, -.12 - i * .012, .06 + i * .03, .98 + i * .025, .29, u => u > .93 ? 0xe6d3b2 : u > .42 ? (Math.floor(u * 9) % 2 ? KOYU2 : KOYU) : KIZIL2); }
  { for (let i = 0; i < 9; i++) { const a = .2 + i * .158; tuy(el, .04 + i * .012, -.004 * i, .38 - i * .05, a, 1.15 + Math.sin(i / 8 * 1.75) * 1.0, .3, u => u > .95 ? 0x5a4a48 : (u > .25 && u < .7 && Math.floor(u * 13) % 2) ? KOYU2 : KOYU); }
    const v = [[-.06, .06, -.04], [.75, .04, .06], [.95, .03, .3], [.35, .03, .62], [-.04, .04, .66]], q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([0, 2, 1, 0, 3, 2, 0, 4, 3].flatMap(i => v[i]), 3)); el.ekle(q, (x, y, z) => x > .5 ? KOYU2 : KIZIL2); }
  const gk = kol.geometri(), ge = el.geometri(), kanat = [];
  for (const s of [1, -1]) { const omuz = new THREE.Group(), bilek = new THREE.Group(); omuz.position.set(s * .3, .2, -.18); omuz.scale.x = s; bilek.position.set(1.28, .05, -.78); for (const [q, o] of [[gk, omuz], [ge, bilek]]) { const m = new THREE.Mesh(q, mat); m.castShadow = true; o.add(m); } omuz.add(bilek); govde.add(omuz); kanat.push([omuz, bilek, s]); }
  return { kok, canlan(T, hiz, yat) {       // hiz 0..1: yer değiştirirken süzülür, dururken çırpar
    const guc = (.5 + .5 * Math.sin(T * .8 + 1.2 * Math.sin(T * .31))) * .55 + .45, f = T * 17, a = guc * (1 - hiz * .75);
    for (const [o, b, s] of kanat) { o.rotation.set(-.12, s * (.1 + hiz * -.22), s * (.2 + .46 * a * Math.sin(f) - hiz * .1)); b.rotation.set(0, -.08 - hiz * .42 + .1 * a * Math.cos(f), .02 + .4 * a * Math.sin(f - 1.05)); }
    govde.position.y = -.07 * a * Math.sin(f - .4); govde.rotation.set(.5 * (1 - hiz) + .05 + .03 * Math.sin(T * 1.7), 0, yat); bas.rotation.set(-.42 * (1 - hiz) - .08, .28 * Math.sin(T * .45) * (1 - hiz), yat * .3); kuyruk.rotation.set(-.1 * (1 - hiz) + .07 * Math.sin(T * 2.6), .06 * Math.sin(T * 1.9), 0); kuyruk.scale.x = 1.12 - hiz * .62;
  } };
}

