// Denge ölçümü: gerçekçi hızda oynayan bir bot. `node test/bot.cjs [tohum sayısı] [gün]`
const C = require('../src/core.js');

function play(seed, days, opt = {}) {
  const s = opt.state || C.fresh({ seed });
  const { act } = C, marks = {}, rows = [];
  const mark = k => { if (!(k in marks)) marks[k] = s.stat.minutes / 4; }; // 1x hızda saniye
  let lastDay = 0, maxDebt = 0;
  while (s.day <= days) {
    C.step(s); if (opt.hook) opt.hook(s);
    maxDebt = Math.max(maxDebt, s.debt);
    if (s.day !== lastDay) { lastDay = s.day; rows.push({ day: s.day, money: s.money, rep: Math.round(s.rep), desks: s.desks.length, stars: +C.stars(s).toFixed(1), net: s.nets.at(-1) || 0 }); }
    if (opt.idle) continue;
    if (s.stat.minutes % 12 === 0) { // üç saniyede bir hamle
      const c = s.cust.find(x => x.order); if (c) act.serve(s, c.id);
      const dirty = s.rooms.findIndex(r => r.junk.length); if (dirty >= 0 && !opt.noClean) act.sweep(s, dirty, s.rooms[dirty].junk[0].id); // hamle başına bir çöp
      if (s.fuse) act.resetFuse(s);
      for (const d of s.desks) if (d.st === 'broken' || (d.wear > 45 && !d.cust && d.st === 'ok')) { act.repair(s, d.id); break; }
    }
    if (s.stat.minutes % 20 === 0) invest(s, opt);
    if (s.stat.upgraded) mark('ilkYukseltme');
    for (const n of [2, 3, 4, 6, 8, 12, 20, 30]) if (s.desks.length >= n) mark('masa' + n);
    if (s.rooms.filter(r => r.own).length > 1) mark('yeniAlan');
    if (s.rooms.every(r => r.own)) mark('tumAlanlar');
    if (s.rep >= C.PRESTIGE_REP && !act.prestigeBlock(s)) { mark('devir'); if (opt.stopAtPrestige) break; }
  }
  return { s, marks, rows, maxDebt };
}

function invest(s, opt) {
  const { act } = C, reserve = s.day < 3 ? 60 : C.wagesPerDay(s) + C.rentPerDay(s) + 300;
  const can = n => s.money - n >= reserve;
  for (const f of C.FOOD) if (s.rep >= f.rep && s.stock[f.id] + C.coming(s, f.id) < C.stockCap(s) * 0.3 && s.money > 200) act.order(s, f.id, s.day < 3 ? 8 : C.stockCap(s));
  const need = C.load(s) + s.desks.filter(d => !d.cust).reduce((a, d) => a + C.WATTS[d.parts[0]], 0);
  if (!s.guardOwn && need > s.cap * 0.8 && can(3000)) act.buyGuard(s);
  if (need > s.cap) { if (can(C.capCost(s))) act.buyCap(s); else return; } // önce tesisat için biriktir
  if (s.desks.length > C.NET[s.net].cap && C.NET[s.net + 1] && can(C.NET[s.net + 1].cost)) act.buyNet(s);
  s.rooms.forEach((r, i) => { if (r.own && r.temp > 26.5 && r.ac < 5 && can(C.acCost)) act.buyAc(s, i); });
  const n = s.desks.length;
  if (s.staff.servis < Math.floor(n / 7) && can(1000)) act.hire(s, 'servis');
  if (!opt.noClean && s.staff.temizlik < Math.floor(n / 8) && can(1000)) act.hire(s, 'temizlik');
  if (s.staff.teknik < Math.floor(n / 14) && can(1000)) act.hire(s, 'teknik');
  if (s.staff.servis) s.auto = true;
  for (const k of ['depo', 'tabela', 'yalitim', 'jenerator']) { const c = C.UPG[k].cost[s.upg[k]]; if (c && s.money > c * 4) act.buyUpg(s, k); }
  if (!act.tournament(s)) return;
  for (let room = 0; room < 7; room++) {
    if (!s.rooms[room].own) continue;
    for (let i = 0; i < C.slots(room); i++) if (!s.desks.some(d => d.room === room && d.slot === i)) {
      let lv = 0; while (lv < 14 && s.money > C.setPrice(s, lv + 1) * 5) lv++;
      if (room === 3) lv = Math.max(lv, 6);
      if (can(C.setPrice(s, lv))) act.buySet(s, room, i, lv);
      return; // yetmiyorsa biriktir
    }
  }
  const next = s.rooms.findIndex(r => !r.own);
  const low = Math.min(...s.desks.map(d => C.score(d)));
  if (next > 0 && low >= Math.min(8, next * 1.6) ) { if (can(C.ROOMS[next].price)) act.buyRoom(s, next); return; }
  let best = null, bv = 0;
  for (const d of s.desks) for (let t = 0; t < 7; t++) {
    const l = d.parts[t] + 1; if (l > 14) continue;
    const c = C.upgradeCost(s, d, t, l); if (!can(c)) continue;
    const v = [40, 20, 8, 8, 7, 12, 5][t] / c; if (v > bv) { bv = v; best = [d.id, t, l]; }
  }
  if (best) act.upgrade(s, ...best);
}
module.exports = { play };

if (require.main === module) {
  const N = +process.argv[2] || 5, D = +process.argv[3] || 40, t0 = Date.now();
  const f = v => v === undefined ? '-' : v < 600 ? v.toFixed(0) + 'sn' : (v / 60).toFixed(0) + 'dk';
  for (let i = 1; i <= N; i++) {
    const r = play(i * 77, D);
    console.log(`tohum ${i}:`, Object.entries(r.marks).map(([k, v]) => k + '=' + f(v)).join(' '), '| sigorta', r.s.stat.trips, 'en çok borç', r.maxDebt);
    if (i === 1) console.table(r.rows.filter((x, j) => j < 8 || j % 5 === 0));
  }
  const idle = play(5, 20, { idle: true });
  console.log('hiç dokunmayan oyuncu:', JSON.stringify(idle.rows.filter((_, j) => j % 4 === 0)), 'borç', idle.maxDebt);
  console.log((Date.now() - t0) + ' ms');
}
