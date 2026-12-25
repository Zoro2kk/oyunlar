// Yeni akışlar gerçek fare ve klavyeyle: yerleşim, süpürge, süs, kargo. Ortam değişkenleri shots.cjs ile aynı.
const path = require('path'), fs = require('fs'), assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core');
const C = require('../src/core.js'), { play } = require('./bot.cjs');
const out = process.env.CIKTI || path.join(__dirname, 'cikti'); fs.mkdirSync(out, { recursive: true });
const url = 'file:///' + path.resolve(__dirname, '../index.html').replace(/\\/g, '/') + '?test';
(async () => {
  const br = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-gpu'] }), errors = [];
  const s = play(77, 9).s; while (s.min < 700) C.step(s); s.money = 40000; s.rooms[0].dirt = 17; s.rooms[0].junk = []; const st = C.save(C.restore(C.save(s)));
  const page = async (w, h) => {
    const p = await (await br.newContext({ viewport: { width: w, height: h }, hasTouch: w < 600 })).newPage();
    p.on('pageerror', e => errors.push(e.stack)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await p.addInitScript(v => { if (!localStorage.getItem('kasa-arkasi-web')) localStorage.setItem('kasa-arkasi-web', v); }, st); await p.goto(url); await p.waitForTimeout(900); return p;
  };
  const shot = (p, n) => p.screenshot({ path: path.join(out, n + '.png') });
  const spots = p => p.evaluate(() => { const r = document.getElementById('tuval').getBoundingClientRect(); return kasa.hotspots().map(h => ({ ...h, x: h.x + r.left, y: h.y + r.top })); });
  const drag = async (p, a, b) => { await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 4 }); await p.mouse.move(b.x, b.y, { steps: 4 }); };

  const p = await page(1366, 768); await p.keyboard.press(' '); await shot(p, 'a1-gun');
  // süpürge
  assert.ok((await spots(p)).filter(h => h.junk).length >= 3, 'çöp görünmeli');
  await p.click('#isler >> text=Süpürgeyi al'); let shotDone = false;
  for (let i = 0; i < 12; i++) {
    const j = (await spots(p)).find(h => h.junk); if (!j) break;
    await p.mouse.move(j.x - 14, j.y); await p.mouse.down(); for (let k = 0; k < 10; k++) { await p.mouse.move(j.x + (k % 2 ? -14 : 14), j.y, { steps: 2 }); if (k === 2 && !shotDone) { await p.waitForTimeout(80); await shot(p, 'a2-supurge'); shotDone = true; } } await p.mouse.up(); await p.waitForTimeout(60);
  }
  assert.equal(await p.evaluate(() => kasa.s.rooms[0].junk.length), 0, 'çöpler süpürülmeli'); assert.equal(await p.evaluate(() => kasa.ui.broom), false);
  // süs al, sürükle
  await p.click('#sekme >> text=Süs'); await p.waitForTimeout(400); await shot(p, 'a3-sus');
  for (const n of ['Çiçekli cam al', 'Yapraklı saksı al', 'Oyuncu halısı al', 'Akvaryum al', 'Şimşek neon al', 'Atari kabini al', 'Sarmaşık al', 'Ayaklı lamba al']) await p.click(`#panel button[aria-label^="${n}"]`);
  assert.equal(await p.evaluate(() => kasa.s.decor.length), 8); assert.equal(await p.evaluate(() => kasa.ui.edit), true);
  await p.click('#panel button[aria-label="Duvar rengi: Nane"]'); await p.click('#panel button[aria-label="Zemin: Açık ahşap"]'); await p.waitForTimeout(400);
  // masayı uygunsuz yere sürükle: geri dönmeli; uygun yere: kalmalı
  const desks = await p.evaluate(() => kasa.s.desks.filter(d => d.room === 0).map(d => ({ id: d.id, x: d.x, y: d.y, dir: d.dir })));
  const at = async id => (await spots(p)).find(h => h.id === id), get = id => p.evaluate(i => { const d = kasa.s.desks.find(v => v.id === i); return [d.x, d.y, d.dir]; }, id);
  const a = desks[0], other = desks[1], before = await get(a.id);
  await drag(p, await at(a.id), await at(other.id)); await p.waitForTimeout(80); await shot(p, 'a4-kirmizi'); await p.mouse.up(); assert.deepEqual(await get(a.id), before, 'çakışınca yerinde kalmalı');
  await p.click('#panel >> text=Çevir'); assert.notEqual((await get(a.id))[2], before[2], 'dönmeli');
  const h0 = await at(a.id); let moved = false; for (const [dx, dy] of [[-22, 0], [22, 0], [0, -18], [-30, 12], [0, 18], [30, 12]]) { const x = await get(a.id); await drag(p, await at(a.id), { x: h0.x + dx, y: h0.y + dy }); await p.mouse.up(); if (String(await get(a.id)) !== String(x)) { moved = true; break; } } assert.ok(moved, 'masa taşınmalı');
  const min = await p.evaluate(() => kasa.s.min); await p.waitForTimeout(600); assert.equal(await p.evaluate(() => kasa.s.min), min, 'yerleşimde zaman durmalı');
  for (let i = 0; i < 2; i++) { const d = desks[2 + i]; if (d) { await p.mouse.click((await at(d.id)).x, (await at(d.id)).y); for (let k = 0; k <= i; k++) await p.keyboard.press('r'); } } await p.waitForTimeout(200); await shot(p, 'a5-yerlesim');
  await p.click('#panel >> text=Yerleşimi bitir'); await p.waitForTimeout(300); if (await p.evaluate(() => document.querySelector('.hiz button').textContent === 'Sürdür')) await p.click('text=Sürdür'); await p.waitForTimeout(3500); await shot(p, 'a6-suslu');
  await p.evaluate(() => { kasa.s.min = 1230; }); await p.waitForTimeout(500); await shot(p, 'a7-gece');
  // kargo: bir turu tam zamanında, bir turu hiç basmadan
  await p.evaluate(() => { kasa.s.money = 300; kasa.s.job = 0; kasa.s.min = 700; kasa.render(); }); await p.click('#sekme >> text=Defter'); await p.click('#panel >> text=Çalış'); await p.waitForTimeout(200); await shot(p, 'a8-kargo-giris');
  await p.click('text=Motora bin'); let n = 0;
  for (let i = 0; i < 1500; i++) { const r = await p.evaluate(() => { const k = kasa.ride; if (!k) return 2; return k.people.some(v => !v.got && !v.over && Math.abs(v.x - k.ZONE) < 24) ? 1 : 0; }); if (r === 2) break; if (r) { await p.keyboard.press(' '); if (++n === 2) { await p.waitForTimeout(130); await shot(p, 'a9-kargo'); } } await p.waitForTimeout(12); }
  await p.waitForTimeout(200); await shot(p, 'a10-kargo-son'); const cash = await p.evaluate(() => kasa.s.money); console.log('atış', n, 'kasa', cash); assert.ok(cash >= 300 + 600, 'iyi oyuncu iyi kazanmalı'); await p.click('text=Kafeye dön');
  await p.evaluate(() => { kasa.s.money = 300; kasa.s.job = 0; kasa.render(); }); await p.click('#panel >> text=Çalış'); await p.click('text=Motora bin'); await p.waitForTimeout(400); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  assert.equal(await p.evaluate(() => kasa.s.money), 350, 'erken bırakan yalnız tabanı almalı'); assert.equal(await p.evaluate(() => kasa.s.jobOn), false);
  // yeniden açınca yerleşim ve süsler durmalı
  const keep = await p.evaluate(() => JSON.stringify([kasa.s.decor, kasa.s.desks.map(d => [d.x, d.y, d.dir])])); await p.reload(); await p.waitForTimeout(600); assert.equal(await p.evaluate(() => JSON.stringify([kasa.s.decor, kasa.s.desks.map(d => [d.x, d.y, d.dir])])), keep);

  const t = await page(390, 844); await shot(t, 'b1-telefon'); const j = (await spots(t)).find(h => h.junk); await t.touchscreen.tap(j.x, j.y); await t.waitForTimeout(150); assert.equal(await t.evaluate(() => kasa.ui.broom), true, 'çöpe dokunmak süpürgeyi aldırmalı'); await shot(t, 'b2-telefon-supurge');
  await t.click('#sekme >> text=Süs'); await t.waitForTimeout(300); await t.click('#panel >> text=Yerleşimi düzenle'); await t.waitForTimeout(200); await shot(t, 'b3-telefon-yerlesim');
  await t.evaluate(() => { kasa.s.money = 300; kasa.s.job = 0; kasa.render(); }); await t.click('#sekme >> text=Defter'); await t.click('#panel >> text=Çalış'); await t.click('text=Motora bin'); await t.waitForTimeout(2600); await shot(t, 'b4-telefon-kargo');
  console.log(errors.length ? errors.slice(0, 5).join('\n') : 'akış geçti, konsol temiz'); await br.close(); process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
