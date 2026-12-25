// Motor testleri: node --test test/core.test.cjs
const test = require('node:test'), assert = require('node:assert/strict');
const C = require('../src/core.js'), A = C.act, { play } = require('./bot.cjs');
const rich = (seed = 1) => { const s = C.fresh({ seed }); s.money = 5e6; return s; };
const run = (s, n) => { for (let i = 0; i < n; i++) C.step(s); return s; };
const finite = (o, p = 's') => { for (const k in o) { const v = o[k]; if (typeof v === 'number') assert.ok(Number.isFinite(v), p + '.' + k); else if (v && typeof v === 'object') finite(v, p + '.' + k); } };

test('oyun tek bilgisayarla başlar', () => { const s = C.fresh(); assert.equal(s.desks.length, 1); assert.equal(s.money, 2500); assert.equal(s.rooms.filter(r => r.own).length, 1); });
test('her kategoride fiyatı artan 15 model var', () => { assert.equal(C.TYPES.length, 7); C.PRICE.forEach((p, i) => { assert.equal(p.length, 15); assert.equal(new Set(C.NAMES[i]).size, 15); p.forEach((v, j) => j && assert.ok(v > p[j - 1])); }); });
test('masa kurmak parayı bir kez düşürür, dolu yere kurulmaz', () => { const s = rich(), m = s.money, c = C.setPrice(s, 0); assert.equal(A.buySet(s, 0, 3, 0), ''); assert.equal(s.money, m - c); assert.notEqual(A.buySet(s, 0, 3, 0), ''); assert.equal(s.money, m - c); });
test('para yetmezse hiçbir satın alma işlemez', () => {
  const s = C.fresh({ seed: 2 }); s.money = 0; const id = s.desks[0].id;
  for (const f of [() => A.buySet(s, 0, 2, 0), () => A.upgrade(s, id, 0, 1), () => A.upgradeRoom(s, 0, 0, 1), () => A.order(s, 'su', 5), () => A.buyRoom(s, 1), () => A.buyAc(s, 0), () => A.buyCap(s), () => A.buyNet(s), () => A.buyUpg(s, 'tabela')]) { const b = C.save(s); assert.ok(f(), 'neden dönmeli'); assert.equal(C.save(s), b, 'durum değişmemeli'); }
});
test('geçersiz girdiler durumu bozmaz', () => {
  const s = rich(), id = s.desks[0].id;
  for (const f of [() => A.buySet(s, 0, 99, 0), () => A.buySet(s, 0, -1, 0), () => A.buySet(s, 0, 2, 15), () => A.buySet(s, 3, 0, 0), () => A.upgrade(s, id, 0, 15), () => A.upgrade(s, id, 0, 0), () => A.upgrade(s, 9999, 0, 1), () => A.order(s, 'su', -5), () => A.order(s, 'yok', 5), () => A.sellDesk(s, id), () => A.buyRoom(s, 0)]) { const b = C.save(s); assert.ok(f(), String(f)); assert.equal(C.save(s), b, String(f)); }
});
test('yükseltme ücreti artırır, al-sat para kazandırmaz', () => {
  const s = rich(), d = s.desks[0], f = C.fee(s, d); for (let t = 0; t < 7; t++) assert.equal(A.upgrade(s, d.id, t, 9), ''); assert.ok(C.fee(s, d) > f);
  const m = s.money; A.buySet(s, 0, 4, 3); A.sellDesk(s, s.desks.find(x => x.slot === 4).id); assert.ok(s.money < m);
});
test('kayıt gidiş dönüş aynı oyunu sürdürür', () => { const a = play(5, 12).s, b = C.restore(C.save(a)); run(a, 900); run(b, 900); const g = s => [s.money, s.debt, s.day, s.min, s.rep, s.stock, s.desks.map(d => [d.wear, d.st, d.parts]), s.cust.length]; assert.deepEqual(g(a), g(b)); });
test('bozuk yedek reddedilir', () => {
  const ok = JSON.parse(C.save(play(5, 6).s));
  for (const t of ['', 'x', '{}', 'null', '[]', '5']) assert.throws(() => C.restore(t), t);
  const wreck = f => { const o = structuredClone(ok), t = o.s || o.state || o; f(t); return JSON.stringify(o); };
  for (const f of [o => { o.money = 'x'; }, o => { o.money = null; }, o => { delete o.rooms; }, o => { o.desks = {}; }, o => { o.desks[0].parts = [0]; }, o => { o.desks[0].parts[0] = 99; }, o => { o.rooms[0].rate = '<img>'; }, o => { delete o.staff; }]) {
    let r; try { r = C.restore(wreck(f)); } catch { continue; } finite(r); run(r, 800); finite(r); assert.ok(typeof r.money === 'number'); assert.ok(r.desks.every(d => d.parts.length === 7 && d.parts.every(p => p >= 0 && p < 15)));
  }
});
test('marka devri yeni kafe açar, kalıcı kazancı korur', () => {
  const s = rich(); assert.equal(C.prestige(s, 'devret'), null); s.rep = 8000; for (const r of [1, 2, 3]) A.buyRoom(s, r); for (let i = 0; i < 60; i++) if (Array.isArray(s.sats)) s.sats.push(100);
  assert.equal(A.prestigeBlock(s), ''); const p = C.prestigePoints(s, 'devret'), n = C.prestige(s, 'devret', 4); assert.ok(p >= 3); assert.equal(n.brand.points, p); assert.equal(n.desks.length, 1);
  const k = C.prestige(s, 'sube', 4); assert.equal(k.brand.branches.length, 1); assert.equal(A.buyPerk(k, 'sermaye'), ''); assert.equal(k.brand.perks.sermaye, 1); run(k, 720); assert.equal(C.restore(C.save(k)).brand.branches.length, 1);
});
test('turnuva sekiz çalışan masa ister ve sonuçlanır', () => {
  const s = rich(3); assert.ok(A.tournament(s)); A.buyRoom(s, 2); for (let i = 0; i < 10; i++) A.buySet(s, 2, i, 5); for (let i = 0; i < 4; i++) A.buyCap(s); assert.equal(A.tournament(s), '');
  let on = false; for (let i = 0; i < 1500 && (s.tour || !on); i++) { C.step(s); if (s.tour && s.tour.st === 'on') on = true; } assert.ok(on); assert.equal(s.tour, null);
});
test('uzun oyunda sayılar sağlam, oturma tutarlı', () => {
  for (const seed of [1, 9, 42]) { const s = play(seed, 60).s; finite(s); for (const r of s.rooms) assert.ok(r.dirt >= 0 && r.dirt <= 100); for (const f in s.stock) assert.ok(s.stock[f] >= 0);
    const on = s.cust.filter(c => c.st === 'sit').map(c => c.desk); assert.equal(new Set(on).size, on.length); assert.equal(new Set(s.desks.map(d => d.room + ':' + d.slot)).size, s.desks.length); }
});
test('hiç dokunmayan oyuncu da çıkmaza girmez', () => { for (const seed of [1, 2, 3]) { const s = play(seed, 60, { idle: true }).s; finite(s); assert.ok(s.desks.some(d => d.st !== 'broken')); assert.ok(s.money + 0 > -5000); } });
test('kesirli sipariş stoğu kesirli yapmaz', () => { const s = rich(); A.order(s, 'su', 1.5); run(s, 60); assert.ok(Number.isInteger(s.stock.su)); assert.ok(Number.isInteger(s.money)); });

// Denge: bir sistem ihmal edilince kasada görünmeli, tek bir ayar her zaman doğru olmamalı.
const net = opt => [77, 154].reduce((sum, seed) => { let last = 1; play(seed, 30, { ...opt, hook: s => { if (opt.hook) opt.hook(s); if (s.day !== last) { last = s.day; sum += s.report.net; } } }); return sum; }, 0);
test('kirli kafe daha az kazanır', () => assert.ok(net({ noClean: true }) < net({}) * 0.75));
test('gece vardiyası kazandırır ama ezici değildir', () => { const a = net({}), b = net({ hook: s => { if (s.min < 1000) s.night = true; } }); assert.ok(b < a * 1.4, String(b / a)); });
test('pahalı fiyat müşteriyi birden değil yavaş yavaş kaçırır', () => { const s = play(77, 10).s, o = [100, 115, 130, 145, 160].map(v => C.priceOdds(s, 0, v)); o.forEach((v, i) => i && assert.ok(v <= o[i - 1])); assert.ok(o[0] > 0.8 && o[1] > 0.3 && o[1] < o[0] && o[4] < 0.1, o.join()); });
test('yeni ürün hediye stokla açılır, sipariş verilmeden istenmez', () => {
  const s = C.fresh({ seed: 3 }); s.rep = 45; C.step(s); assert.equal(s.stock.cay, 5); assert.equal(s.known.cay, 1); s.stock.cay = 0;
  for (const f of ['su', 'kola', 'tost']) s.stock[f] = 160; s.today.missing = 0; run(s, 700); assert.equal(s.today.missing, 0); assert.equal(C.restore(C.save(s)).known.cay, 1);
});
test('yük koruması satın alınmadan açılmaz', () => { const s = rich(); assert.ok(A.toggleGuard(s)); assert.equal(s.guard, false); assert.equal(A.buyGuard(s), ''); assert.equal(s.guard, true); assert.equal(A.toggleGuard(s), ''); assert.equal(C.restore(C.save(s)).guardOwn, true); });

// Yerleşim, süs, süpürge, kargo
const apart = s => { for (const d of s.desks) assert.equal(C.blocked(s, d.room, d, d.id), '', 'masa ' + d.id); for (const q of s.decor) assert.equal(C.blocked(s, q.room, q, q.id), '', q.k); };
test('masa taşınır ve çevrilir, üst üste ya da oda dışına konmaz', () => {
  const s = rich(); A.buySet(s, 0, 1, 0); const [a, b] = s.desks;
  assert.equal(A.move(s, a.id, 0.5, 3.6, 2), ''); assert.deepEqual([a.x, a.y, a.dir], [0.5, 3.6, 2]);
  for (const v of [[b.x, b.y, 0], [-3, 1, 0], [99, 1, 0], [NaN, 1, 0], [1, 1, 9]]) { const k = C.save(s); assert.ok(A.move(s, a.id, ...v), v.join()); assert.equal(C.save(s), k); }
  const seen = new Set([b.dir]); for (let i = 0; i < 4; i++) { assert.equal(A.turn(s, b.id), ''); seen.add(b.dir); } assert.equal(seen.size, 4); apart(s);
});
test('bütün odalar bütün masaları alır, süsler çakışmaz ve kayıtta kalır', () => {
  const s = rich(); for (let r = 1; r < 7; r++) A.buyRoom(s, r); s.money = 5e6;
  for (let r = 0; r < 7; r++) { for (let i = r ? 0 : 1; i < C.slots(r); i++) assert.equal(A.buySet(s, r, i, 0), '', r + '/' + i); for (const k in C.DECOR) A.buyDecor(s, r, k); assert.ok(s.decor.filter(q => q.room === r).length <= C.DECOR_MAX); assert.ok(C.charm(s, r) <= C.CHARM_MAX); }
  apart(s); const t = C.restore(C.save(s)), g = v => [v.desks.map(d => [d.id, d.x, d.y, d.dir]), v.decor]; assert.deepEqual(g(t), g(s));
});
test('her süs alınıp çevrilebilir, satınca yarısı döner', () => {
  for (const k in C.DECOR) { const s = rich(), m = s.money; assert.equal(A.buyDecor(s, 0, k), '', k); const q = s.decor[0]; assert.equal(s.money, m - C.DECOR[k].price); assert.equal(A.turn(s, q.id), '', k); assert.equal(q.dir, 1); apart(s); assert.equal(A.sellDecor(s, q.id), ''); assert.equal(s.money, m - C.DECOR[k].price + Math.round(C.DECOR[k].price / 2)); assert.equal(s.decor.length, 0); }
});
test('süs konforu artırır, boya bir kez ödenir', () => {
  const s = rich(), n = C.charm(s, 0); A.buyDecor(s, 0, 'kaktus'); assert.equal(C.charm(s, 0), n + 1); A.buyDecor(s, 0, 'kaktus'); assert.equal(C.charm(s, 0), n + 1);
  const m = s.money; assert.equal(A.paint(s, 0, 'wall', 3), ''); assert.ok(A.paint(s, 0, 'wall', 3)); assert.equal(s.money, m - C.WALL_COST); assert.equal(A.paint(s, 0, 'wall', -1), ''); assert.ok(A.paint(s, 0, 'dirt', 1)); assert.ok(A.paint(s, 0, 'floor', 7));
});
test('çöp %5 kirden sonra görünür, süpürdükçe azalır', () => {
  const s = rich(4); while (s.rooms[0].dirt < 4.9) { C.step(s); assert.equal(s.rooms[0].junk.length, s.rooms[0].dirt < 5 ? 0 : 1); }
  while (s.rooms[0].junk.length < 3) C.step(s); let d = s.rooms[0].dirt;
  while (s.rooms[0].junk.length) { assert.equal(A.sweep(s, 0, s.rooms[0].junk[0].id), ''); assert.ok(s.rooms[0].dirt < d); d = s.rooms[0].dirt; } assert.equal(d, 0); assert.ok(A.sweep(s, 0, 1));
});
test('kargo kazancı başarıyla orantılı, bir tur bir kez ödenir', () => {
  assert.ok(A.jobPay(0) < A.jobPay(0.5) && A.jobPay(0.5) < A.jobPay(1)); assert.equal(A.jobPay(NaN), A.jobPay(0)); assert.equal(A.jobPay(9), A.jobPay(1));
  const s = C.fresh(); assert.ok(A.startJob(s)); s.money = 100; assert.ok(A.endJob(s, 1)); assert.equal(A.startJob(s), ''); assert.ok(A.startJob(s)); assert.equal(A.endJob(s, 1), ''); assert.equal(s.money, 100 + A.jobPay(1)); assert.ok(A.endJob(s, 1));
});
test('yerleşimi olmayan eski kayıt ve üst üste masalı kayıt açılır', () => {
  const s = play(5, 14).s, o = JSON.parse(C.save(s)), v = o.s || o.state || o;
  for (const d of v.desks) { delete d.x; delete d.y; delete d.dir; } delete v.decor; delete v.jobOn; delete v.stat.swept; for (const r of v.rooms) { delete r.junk; delete r.wall; delete r.floor; }
  const t = C.restore(JSON.stringify(o)); assert.equal(t.desks.length, s.desks.length); assert.equal(t.money, s.money); apart(t); run(t, 900); finite(t);
  for (const d of v.desks) { d.x = 1; d.y = 1; d.dir = 0; } const u = C.restore(JSON.stringify(o)); assert.equal(u.desks.length, s.desks.length); apart(u);
});
