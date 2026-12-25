// Ekran görüntüsü ve konsol hatası denetimi. PLAYWRIGHT ile playwright-core yolu, CIKTI ile klasör verilir.
const path = require('path'), fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core');
const C = require('../src/core.js'), { play } = require('./bot.cjs');
const out = process.env.CIKTI || path.join(__dirname, 'cikti'); fs.mkdirSync(out, { recursive: true });
const url = 'file:///' + path.resolve(__dirname, '../index.html').replace(/\\/g, '/') + '?test';
(async () => {
  const br = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-gpu'] }), errors = [];
  const page = async (w, h, state) => {
    const p = await (await br.newContext({ viewport: { width: w, height: h }, hasTouch: w < 600 })).newPage();
    p.on('pageerror', e => errors.push(e.stack)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
    if (state) await p.addInitScript(v => { if (!localStorage.getItem('kasa-arkasi-web')) localStorage.setItem('kasa-arkasi-web', v); }, state);
    await p.goto(url); await p.waitForTimeout(700); return p;
  };
  const shot = (p, n) => p.screenshot({ path: path.join(out, n + '.png') });
  const early = await page(1366, 768); await shot(early, '1-giris');
  await early.click('text=Kepengi aç'); await early.click('text=Boş yere masa kur'); await early.click('#panel button.al'); await early.waitForTimeout(9000); await shot(early, '2-basla');
  const s = play(77, 52).s; while (s.min < 1100) C.step(s); const st = C.save(s);
  const late = await page(1366, 768, st); await late.waitForTimeout(1500); await shot(late, '3-gec');
  for (const [i, n] of [[1, 'arka'], [2, 'alt'], [3, 'ust'], [4, 'ikinci'], [5, 'yan'], [6, 'cati']]) { await late.click('#bina .o' + i); await late.waitForTimeout(500); await shot(late, '4-' + n); }
  await late.click('#bina .o0'); for (const t of ['Oda', 'Büfe', 'İşletme', 'Defter', 'Marka']) { await late.click(`#sekme >> text=${t}`); await late.waitForTimeout(300); await shot(late, '5-' + t); }
  const tel = await page(390, 844, st); await tel.waitForTimeout(800); await shot(tel, '6-telefon'); await tel.click('#sekme >> text=Büfe'); await tel.waitForTimeout(300); await shot(tel, '7-telefon-bufe');
  const yatay = await page(844, 390, st); await shot(yatay, '8-yatay');
  console.log(errors.length ? errors.slice(0, 5).join('\n') : 'konsol temiz'); await br.close(); process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
