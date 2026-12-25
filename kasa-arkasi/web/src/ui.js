// Arayüz, ses, kayıt ve oyun döngüsü.
(() => {
'use strict';
const C = Core, A = Core.act, $ = id => document.getElementById(id);
const KEY = 'kasa-arkasi-web', PREF = 'kasa-arkasi-web-ayar';
const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const cut = (v, d) => (Math.floor(Math.abs(v) * 10 ** d) / 10 ** d * Math.sign(v)).toLocaleString('tr-TR', { maximumFractionDigits: d });
const num = v => { const a = Math.abs(v); return a >= 1e9 ? cut(v / 1e9, 2) + ' Mr' : a >= 1e6 ? cut(v / 1e6, 2) + ' Mn' : Math.round(v).toLocaleString('tr-TR'); };
const tl = v => num(v) + ' TL';
const clock = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + '.' + String(Math.floor(m) % 60).padStart(2, '0');

let s, speed = 1, last = 0, acc = 0, lastUi = 0, lastSave = 0, blocked = false, lastSpeed = 1;
const ui = { tab: 'masa', room: 0, sel: null, type: -1, edit: false, pick: 0, ghost: null, broom: false }; // edit: yerleşim kipi, pick: seçili eşya, ghost: sürüklenirken durduğu yer
const pref = { sound: true, skip: false };
try { const p = JSON.parse(localStorage.getItem(PREF)); if (p) { pref.sound = p.sound !== false; pref.skip = p.skip === true; } } catch {}
const savePref = () => { try { localStorage.setItem(PREF, JSON.stringify(pref)); } catch {} };

// ---- Ses: dosya yok, her şey osilatörle
let ac = null, hum = null;
function audio() {
  if (!pref.sound) return null;
  if (!ac) { const X = window.AudioContext || window.webkitAudioContext; if (!X) return null; ac = new X();
    hum = ac.createGain(); hum.gain.value = 0.012; hum.connect(ac.destination); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 180; f.connect(hum); for (const q of [55, 82.6]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = q; o.connect(f); o.start(); } }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
const played = {};
function tone(notes, type = 'sine', vol = 0.07, len = 0.12, gap = 0.07) {
  if (!ac || !pref.sound || ac.state !== 'running') return;
  notes.forEach((f, i) => { const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + i * gap; o.type = type; o.frequency.setValueAtTime(f, t); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len + 0.02); });
}
const SOUND = {
  pay: () => tone([1318, 1760], 'square', 0.022, 0.09), food: () => tone([988, 1318], 'triangle', 0.06, 0.09), door: () => tone([1047, 784], 'sine', 0.035, 0.25, 0.12),
  order: () => tone([660], 'sine', 0.06, 0.14), clean: () => tone([320, 420, 360], 'triangle', 0.05, 0.05, 0.04), break: () => tone([220, 165], 'sawtooth', 0.05, 0.22, 0.13),
  trip: () => tone([140, 70], 'square', 0.07, 0.3, 0.05), warn: () => tone([523, 440], 'triangle', 0.07, 0.25, 0.16), good: () => tone([523, 659, 784], 'triangle', 0.06, 0.18), goal: () => tone([523, 659, 784, 1047], 'triangle', 0.07, 0.22, 0.09), day: () => tone([392, 330, 262], 'sine', 0.07, 0.4, 0.18), click: () => tone([520], 'sine', 0.025, 0.04), brush: () => tone([190 + Math.random() * 60, 150], 'triangle', 0.03, 0.05, 0.03)
};
function sound(k) { const n = performance.now(); if (SOUND[k] && n - (played[k] || 0) > 90) { played[k] = n; SOUND[k](); } }

C.listen((kind, d) => {
  if (kind === 'day') { report(d); sound('day'); save(); return; }
  if (kind === 'log') return;
  sound(kind);
  if ((kind === 'pay' || kind === 'food') && d.room === ui.room) { const k = s.desks.find(x => x.id === d.desk); if (k) Scene.float(...C.deskPoint(k, 0.7, 0.5), 1.7, '+' + num(d.n), performance.now()); }
});

// ---- Küçük DOM güncelleyici: değişmeyen düğümlere dokunmaz, odak ve kaydırma korunur
function morph(a, b) {
  const x = [...a.childNodes], y = [...b.childNodes];
  y.forEach((n, i) => {
    const o = x[i];
    if (!o) return a.appendChild(n);
    if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName || (o.dataset && o.dataset.k !== n.dataset.k)) return a.replaceChild(n, o);
    if (o.nodeType === 3) { if (o.data !== n.data) o.data = n.data; return; }
    if (o.nodeType !== 1) return;
    for (const t of [...o.attributes]) if (!n.hasAttribute(t.name)) o.removeAttribute(t.name);
    for (const t of n.attributes) if (o.getAttribute(t.name) !== t.value) o.setAttribute(t.name, t.value);
    morph(o, n);
  });
  for (let i = y.length; i < x.length; i++) x[i].remove();
}
const cache = {};
function put(id, html) { if (cache[id] === html) return; cache[id] = html; const t = document.createElement('template'); t.innerHTML = html; morph($(id), t.content); }

const btn = (text, a, args = [], o = {}) => `<button data-a="${a}" data-v="${esc(JSON.stringify(args))}" class="${o.c || ''}"${o.off ? ' aria-disabled="true"' : ''}${o.on === undefined ? '' : ` aria-pressed="${!!o.on}"`}${o.label ? ` aria-label="${esc(o.label)}"` : ''}>${text}</button>`;
const buy = (cost, a, args, text = '', label = '') => btn((text ? text + ' ' : '') + tl(cost), a, args, { c: 'al', off: s.money < cost, label });
const row = (title, sub, right) => `<div class="satir"><div>${title}${sub ? `<small>${sub}</small>` : ''}</div><div class="dugmeler">${right}</div></div>`;
const bar = (v, inv) => { const p = Math.max(0, Math.min(100, v)), q = inv ? 100 - p : p; return `<div class="cubuk ${q < (inv ? 12 : 30) ? 'kotu' : q < (inv ? 35 : 60) ? 'orta' : ''}"><i style="width:${p.toFixed(0)}%"></i></div>`; };
const meter = rows => `<dl class="olcu">${rows.map(([n, v, t, inv]) => `<dt>${n}</dt><dd>${bar(v, inv)}</dd><dd>${t}</dd>`).join('')}</dl>`;
const step = (text, down, up, name) => `<div class="adim">${btn('−', ...down, { label: name + ' azalt' })}<output>${text}</output>${btn('+', ...up, { label: name + ' artır' })}</div>`;
const starHtml = v => `<span class="yildiz" role="img" aria-label="${cut(v, 1)} yıldız">★★★★★<i style="width:${(v * 20).toFixed(0)}%">★★★★★</i></span>`;

// ---- Paneller
const deskAt = () => ui.sel === null ? null : s.desks.find(d => d.room === ui.room && d.slot === ui.sel);
function pMasa() {
  const R = C.ROOMS[ui.room], r = s.rooms[ui.room];
  if (!r.own) return pOda();
  if (ui.sel === null) {
    const list = s.desks.filter(d => d.room === ui.room).sort((a, b) => a.slot - b.slot), free = C.slots(ui.room) - list.length, room = C.places(s, ui.room).size;
    return `<h2>${R.name} masaları</h2><p class="not">${room ? `${room} boş yer var. Kurmak için görünümde artı işaretli bir yere dokun.` : free ? 'Yeni masaya yer kalmadı. Yerleşimi düzenleyip yer aç.' : 'Bütün yerler dolu. Masaları yükselt ya da yeni bir alan aç.'}</p>` +
      `<div>${list.map(d => row(`${d.slot + 1}. ${C.NAMES[0][d.parts[0]]}`, `${tl(C.fee(s, d))} / saat, ${d.st === 'broken' ? '<span class="bad">arızalı</span>' : d.st === 'fixing' ? 'bakımda' : d.off ? 'kapalı' : d.cust ? 'dolu' : 'boş'}`, btn('Aç', 'sel', [d.slot], { label: `${d.slot + 1}. masayı aç` }))).join('') || '<p class="not">Bu odada henüz masa yok.</p>'}</div>` +
      '<div class="dugmeler">' + (room ? btn('Boş yere masa kur', 'firstFree') : '') + btn('Yerleşimi düzenle', 'edit') + '</div>' + (list.length > 1 ? pRoomUp() : '');
  }
  const d = deskAt(), head = t => `<div class="satir"><h2>${t}</h2>${btn('Kapat', 'sel', [null], { c: 'sade' })}</div>`;
  if (!d) return head(`${ui.sel + 1}. yere set kur`) + `<p class="not">Set; kasa, monitör, klavye, mouse, kulaklık, koltuk ve masadan oluşur. Parçaları sonra tek tek yükseltebilirsin.</p><div>` +
    C.NAMES[0].map((n, i) => { const f = C.r5(C.suggested(s, ui.room, Array(7).fill(i)) * r.rate / 100); return row(`${n} seti`, `${tl(f)} / saat, ${C.WATTS[i]} W`, buy(C.setPrice(s, i), 'buySet', [i], '', `${n} setini al, ${tl(C.setPrice(s, i))}`)); }).join('') + '</div>';
  const c = s.cust.find(x => x.id === d.cust && x.st === 'sit');
  let h = head(`${d.slot + 1}. masa`) + `<p>${tl(C.fee(s, d))} / saat <span class="alt">Doluyken ${C.WATTS[d.parts[0]]} W çeker</span></p>`;
  h += meter([['Yıpranma', d.wear, '%' + Math.round(d.wear), true]]);
  if (d.st === 'broken') h += `<p class="bad">Masa arızalı. Onarım bir oyun saati sürer.</p><div class="dugmeler">${btn('Ücretsiz onar', 'repair', [d.id])}${buy(A.quickCost(s, d), 'quickRepair', [d.id], 'Hemen onar')}</div>`;
  else if (d.st === 'fixing') h += `<p>Bakım sürüyor, ${d.fix} dakika kaldı.</p>${buy(A.quickCost(s, d), 'quickRepair', [d.id], 'Hemen bitir')}`;
  else h += `<div class="dugmeler">${btn('Ücretsiz bakım yap', 'repair', [d.id], { off: !!d.cust || d.wear < 5 })}${btn(d.off ? 'Masayı aç' : 'Masayı kapat', 'toggleDesk', [d.id], { off: !!d.cust && !d.off })}</div>`;
  h += `<div class="dugmeler">${btn('Yerini değiştir', 'edit', [d.id])}${btn('Çevir', 'turn', [d.id])}</div>`;
  if (c) { const q = C.conditions(s, c, d), n = { perf: 'Performans', price: 'Fiyat', clean: 'Temizlik', net: 'İnternet', temp: 'Sıcaklık', comfort: 'Konfor', noise: 'Sessizlik' };
    h += `<div class="bolum"><h3>${C.CUST[c.type].name} oturuyor</h3><p class="not">${C.CUST[c.type].desc} ${Math.floor(c.left / 60) ? Math.floor(c.left / 60) + ' saat ' : ''}${c.left % 60} dakikası kaldı.</p></div>` + meter(Object.keys(n).map(k => [n[k], q.parts[k] * 100, '%' + Math.round(q.parts[k] * 100)])); }
  h += '<div class="bolum"><h3>Parçalar</h3>' + C.TYPES.map((t, i) => {
    const l = d.parts[i], nx = l + 1, open = ui.type === i;
    return row(`${t}: ${C.NAMES[i][l]}`, nx < 15 ? `Sıradaki ${C.NAMES[i][nx]}` : 'En iyi model takılı', (nx < 15 ? buy(C.upgradeCost(s, d, i, nx), 'upgrade', [d.id, i, nx], '', `${t} yükselt: ${C.NAMES[i][nx]}, ${tl(C.upgradeCost(s, d, i, nx))}`) : '') + btn(open ? 'Gizle' : 'Modeller', 'type', [open ? -1 : i], { on: open })) +
      (open ? `<div class="modeller">${C.NAMES[i].map((n, j) => { const p = [...d.parts]; p[i] = j; return row(`<span class="${j === l ? 'takili' : ''}">${j + 1}. ${n}</span>`, `${tl(C.fee(s, d, p))} / saat${i ? '' : ', ' + C.WATTS[j] + ' W'}`, j > l ? buy(C.upgradeCost(s, d, i, j), 'upgrade', [d.id, i, j], '', `${n} al`) : j === l ? 'Takılı' : ''); }).join('')}</div>` : '');
  }).join('') + '</div>';
  return h + `<p class="not">Eski parçanın bedelinin %70’i fiyattan düşülür.</p><div class="bolum dugmeler">${btn(`Masayı ${tl(C.resale(s, d))} karşılığında sat`, 'askSell', [d.id], { off: !!d.cust || s.desks.length < 2, c: 'sade' })}</div>`;
}
function pRoomUp() {
  const l = s.desks.filter(d => d.room === ui.room);
  return `<div class="bolum"><h3>Odadaki tüm masaları yükselt</h3>${C.TYPES.map((t, i) => { const m = Math.min(...l.map(d => d.parts[i])) + 1; if (m > 14) return row(t, 'Hepsi en iyi model', ''); const w = l.filter(d => d.parts[i] < m); return row(t, `${w.length} masaya ${C.NAMES[i][m]}`, buy(w.reduce((a, d) => a + C.upgradeCost(s, d, i, m), 0), 'upgradeRoom', [i, m], '', `${t}: ${w.length} masaya ${C.NAMES[i][m]} al`)); }).join('')}</div>`;
}
function pOda() {
  const i = ui.room, R = C.ROOMS[i], r = s.rooms[i];
  if (!r.own) return `<h2>${R.name}</h2><p class="not">${R.desc}</p><p>${R.m2} m², ${C.slots(i)} masa yeri. Günlük kira ${tl(R.rent)}.</p>${buy(R.price, 'buyRoom', [], 'Bu alanı aç,')}`;
  const n = s.desks.filter(d => d.room === i).length;
  let h = `<h2>${R.name}</h2><p class="not">${R.desc}</p>` + meter([['Kir', r.dirt, '%' + Math.round(r.dirt), true], ['Sıcaklık', (r.temp - 15) * 5, Math.round(r.temp) + ' °C', true], ['Doluluk', n ? C.busy(s, i) / n * 100 : 0, `${C.busy(s, i)} / ${n}`]]);
  h += '<div>' + row('Saatlik ücret', n ? `Bu ücrete şu an gelen 10 müşteriden yaklaşık ${Math.round(C.priceOdds(s, i) * 10)} kişi oturur. Ucuz fiyat memnuniyeti artırır.` : 'Pahalı fiyat müşteriyi azaltır, ucuz fiyat memnuniyeti artırır.', step('%' + r.rate, ['rate', [-5]], ['rate', [5]], 'Ücret')) +
    row('Yıldızın ücrete etkisi', s.sats.length < 3 ? 'İlk üç müşteriden sonra yıldızın ücreti belirlemeye başlar.' : 'Memnun müşteri yıldızı, yıldız da ücreti yükseltir. 4 yıldızda tam ücret alırsın.', '%' + Math.round(C.fame(s) * 100)) +
    row(`Klima: ${r.ac}`, `Her biri 4 °C serinletir, 250 W çeker. Dışarısı ${Math.round(s.out)} °C.`, (r.ac ? btn('Sat 500 TL', 'sellAc') : '') + (r.ac < 5 ? buy(C.acCost, 'buyAc', []) : '')) +
    row('Kira', s.day <= 3 ? 'İlk 3 gün kira alınmaz.' : 'Her gün sonunda ödenir.', tl(r.shut ? 0 : R.rent)) + '</div>';
  if (i) h += btn(r.shut ? 'Alanı yeniden aç' : 'Alanı kapat, kira ödeme', 'toggleRoom');
  if (i === 2) { const ok = s.desks.filter(d => d.room === 2 && C.usable(s, d)).length;
    h += `<div class="bolum"><h3>Turnuva</h3><p class="not">Alt kat boşalınca 3 saat sürer. Katılım ücreti ve sponsor parası kazandırır, itibarı artırır. Üç günde bir yapılır.</p></div>` + (s.tour ? `<p>${s.tour.st === 'wait' ? 'Alt katın boşalması bekleniyor.' : `Sürüyor, ${s.tour.t} dakika kaldı.`}</p>` : `<p>${ok} / 8 çalışan masa${s.day < s.tourDay ? `. Yeni turnuva ${s.tourDay}. günde.` : ''}</p>` + btn(`Turnuva düzenle ${tl(A.tourCost(s))}`, 'tournament', [], { c: 'al', off: ok < 8 || s.day < s.tourDay || s.money < A.tourCost(s) })); }
  return h;
}
function pBufe() {
  const cap = C.stockCap(s);
  return `<h2>Büfe</h2><p class="not">Toptancı 30 dakikada getirir. 20 ve üzeri siparişte %10 indirim var. Her üründen en çok ${cap} tane sığar.</p>` +
    (s.staff.servis ? `<label class="tik"><input type="checkbox" data-a="toggleAuto" data-v="[]" ${s.auto ? 'checked' : ''}>Stok azalınca otomatik sipariş ver</label>` : '') +
    C.FOOD.map(f => { if (!C.foodOpen(s, f)) return `<div class="bolum not">${f.name}: ${f.rep} itibarda açılır</div>`;
      const n = s.stock[f.id], co = C.coming(s, f.id), room = cap - n - co, b = (k, t) => { const c = Math.round(k * f.buy * (k >= 20 ? 0.9 : 1)); return btn(`${t} ${tl(c)}`, 'order', [f.id, k], { c: 'al', off: k > room || k < 1 || s.money < c, label: `${k} ${f.name} sipariş et, ${tl(c)}` }); };
      return `<div class="bolum"><div class="satir"><div><h3>${f.name}: <span class="${n < 3 ? 'bad' : ''}">${n} tane</span></h3><small>Alış ${tl(f.buy)}, önerilen satış ${tl(f.sell)}${co ? `, ${co} tane yolda` : ''}</small></div>${step(tl(s.price[f.id]), ['foodPrice', [f.id, -1]], ['foodPrice', [f.id, 1]], f.name + ' fiyatını')}</div><div class="dugmeler">${b(5, '5 al')}${b(10, '10 al')}${room > 0 && room !== 5 && room !== 10 ? b(room, 'Doldur') : ''}</div></div>`; }).join('');
}
function pIsletme() {
  const L = C.load(s), cap = s.cap, nt = C.NET[s.net], nx = C.NET[s.net + 1], b = C.busy(s);
  let h = `<h2>İşletme</h2><h3>Elektrik</h3>` + meter([['Yük', L / cap * 100, num(L) + ' W', true]]) + `<p class="not">Tesisat ${num(cap)} W taşır. Aşarsan sigorta atar. Boş masa 15 W, dolu masa kasasının gücü kadar çeker.</p><div>` +
    row('Tesisatı 3.000 W büyüt', '', buy(C.capCost(s), 'buyCap', [])) + row('Yük koruması', 'Açıkken sigortayı attıracak müşteri oturtulmaz.', s.guardOwn ? btn(s.guard ? 'Açık' : 'Kapalı', 'toggleGuard', [], { on: s.guard, label: 'Yük koruması' }) : buy(C.GUARD_COST, 'buyGuard', [], '', 'Yük koruması taktır')) + '</div>';
  h += `<div class="bolum"><h3>İnternet: ${nt.name}</h3></div>` + meter([['Kullanım', b / C.netCap(s) * 100, `${b} / ${Math.floor(C.netCap(s))}`, true]]) + `<p class="not">Günlüğü ${tl(nt.day)}. Aynı anda oturan müşteri sınırı aşarsa herkesin hızı düşer.</p>` + (nx ? row(nx.name, `${nx.cap} kişi, günlüğü ${tl(nx.day)}`, buy(nx.cost, 'buyNet', [])) : '');
  h += '<div class="bolum"><h3>Personel</h3>' + Object.entries(C.STAFF).map(([k, v]) => row(`${v.name}: ${s.staff[k]}`, `${v.desc} Günlüğü ${tl(v.wage)}.`, (s.staff[k] ? btn('Çıkar', 'fire', [k], { label: v.name + ' çıkar' }) : '') + btn('İşe al', 'hire', [k], { off: s.staff[k] >= C.STAFF_MAX || s.money < v.wage, label: v.name + ' işe al' }))).join('') +
    row('Gece vardiyası', `Kapanış 21.00 yerine 24.00 olur, gececiler gelir. Günlüğü ${tl(C.nightCost(s))}. Gece masalar iki kat yıpranır, oda iki kat kirlenir.`, btn(s.night ? 'Açık' : 'Kapalı', 'toggleNight', [], { on: s.night, label: 'Gece vardiyası' })) + '</div>';
  return h + '<div class="bolum"><h3>Kalıcı yatırımlar</h3>' + Object.entries(C.UPG).map(([k, v]) => { const n = s.upg[k], c = v.cost[n]; return row(`${v.name}${v.cost.length > 1 ? ` (${n} / ${v.cost.length})` : ''}`, v.desc, c === undefined ? 'Tamam' : buy(c, 'buyUpg', [k], '', v.name + ' al')); }).join('') + '</div>';
}
function pDefter() {
  const t = s.today, day = [['Masa geliri', t.fee], ['Büfe geliri', t.food], ['Bahşiş', t.tip], ['Diğer gelir', t.other], ['Stok alımı', -t.stock], ['Ekipman ve yatırım', -t.gear], ['Onarım, ceza ve iade', -(t.fine + t.refund)]].filter(x => x[1]);
  const exp = (s.day > 3 ? C.rentPerDay(s) : 0) + C.wagesPerDay(s) + C.NET[s.net].day;
  return `<h2>Defter</h2><h3>Bugün</h3><table><tbody>${day.map(([n, v]) => `<tr><td>${n}</td><td>${tl(v)}</td></tr>`).join('') || '<tr><td class="not">Henüz hareket yok</td><td></td></tr>'}</tbody></table>` +
    `<p class="not">Akşam ödenecek sabit gider yaklaşık ${tl(exp)}, şimdiye kadarki elektrik ${tl(s.power)}.</p>` +
    (s.debt > 0 ? `<div class="bolum satir"><div>Borç: ${tl(s.debt)}<small>Faiz işlemez. Kârın en çok %20’si akşam borca gider.</small></div>${btn('Borcu öde', 'payDebt', [], { off: s.money <= 0 })}</div>` : '') +
    `<div class="bolum"><h3>Para sıkışınca</h3>${row('Kargo dağıt', A.canJob(s) ? (s.job ? `Yeni iş ${s.job} dakika sonra.` : `Paketleri doğru anda at, ${tl(A.jobPay(1))} kadar kazan.`) : 'Paran 1.500 TL altına inince açılır.', btn('Çalış', 'job', [], { off: !A.canJob(s) || s.job > 0 }))}${row('Faturaları ertele', s.defer ? `${s.defer} gün daha ertelenecek.` : s.day < s.deferDay ? `${s.deferDay}. günde yeniden açılır.` : '3 günlük fatura faizsiz borca yazılır.', btn('Ertele', 'deferBills', [], { off: s.day < s.deferDay }))}</div>` +
    `<div class="bolum"><h3>Müşteriler</h3>${Object.values(C.CUST).map(c => row(c.name, s.rep >= c.rep ? c.desc : `${c.rep} itibarda gelmeye başlar.`, '')).join('')}</div>` +
    `<div class="bolum"><h3>Olay günlüğü</h3><ol class="tamgunluk">${[...s.log].reverse().slice(0, 40).map(l => `<li class="${l.kind}"><time>${l.d}. gün ${clock(l.m)}</time>${esc(l.text)}</li>`).join('')}</ol></div>`;
}
function pMarka() {
  const w = A.prestigeBlock(s), B = s.brand;
  return `<h2>Marka</h2><p class="not">Kafen ünlenince onu bırakıp yeni bir şubede baştan başlarsın. Marka puanıyla aldıkların bütün şubelerde kalır.</p>` + meter([['İtibar', s.rep / C.PRESTIGE_REP * 100, num(s.rep)], ['Yıldız', C.stars(s) * 20, cut(C.stars(s), 1)], ['Açık alan', s.rooms.filter(r => r.own).length / C.PRESTIGE_ROOMS * 100, `${s.rooms.filter(r => r.own).length} / ${C.PRESTIGE_ROOMS}`]]) +
    (w ? `<p class="warn">Henüz devredemezsin: ${w}.</p>` : '') + `<div>` + row('Şubeyi devret', w ? 'En az 3 marka puanı kazandırır.' : `${C.prestigePoints(s, 'devret')} marka puanı kazanırsın.`, btn('Devret', 'askPrestige', ['devret'], { off: !!w, c: 'al' })) + row('Şubeyi elinde tut', w ? 'Daha az puan, her gün sabit gelir. En çok 4 şube.' : `${C.prestigePoints(s, 'sube')} puan ve her gün ${tl(C.branchIncome(s))} gelir.`, btn('İkinci şubeyi aç', 'askPrestige', ['sube'], { off: !!w, c: 'al' })) + '</div>' +
    (B.branches.length ? `<p>${B.branches.length} şuben her gün toplam ${tl(B.branches.reduce((a, b) => a + b.income, 0))} gönderiyor.</p>` : '') +
    `<div class="bolum"><h3>${B.points} marka puanın var</h3>${Object.entries(C.PERKS).map(([k, v]) => row(`${v.name} (${B.perks[k]} / ${C.PERK_MAX})`, v.desc, btn('1 puan', 'buyPerk', [k], { off: !B.points || B.perks[k] >= C.PERK_MAX, label: v.name + ' için 1 puan harca' }))).join('')}</div>`;
}
const thumb = {}; // süs dükkânının küçük resimleri, sprite dosyasından bir kez kesilir
function thumbs() { for (const k in C.DECOR) { const q = Scene.map[k], z = 96 / Math.max(q[2], q[3]), c = document.createElement('canvas'); c.width = Math.ceil(q[2] * z); c.height = Math.ceil(q[3] * z); c.getContext('2d').drawImage(Scene.pic.sprites, q[0], q[1], q[2], q[3], 0, 0, c.width, c.height); c.toBlob(b => { thumb[k] = URL.createObjectURL(b); }); } }
if (Scene.pic.sprites.complete && Scene.pic.sprites.naturalWidth) thumbs(); else Scene.pic.sprites.addEventListener('load', thumbs);
const thing = id => s.desks.find(q => q.id === id) || s.decor.find(q => q.id === id);
const thingName = q => q.k ? C.DECOR[q.k].name : `${q.slot + 1}. masa`;
function pSus() {
  const i = ui.room, r = s.rooms[i]; if (!r.own) return pOda();
  const mine = s.decor.filter(q => q.room === i), n = C.charm(s, i), q = ui.edit && thing(ui.pick), full = mine.length >= C.DECOR_MAX;
  let h = `<h2>${C.ROOMS[i].name} süsleri</h2>`;
  if (ui.edit) h += `<div class="secili"><h3>${q ? thingName(q) : 'Yerleşim açık'}</h3><p class="not">${q ? 'Görünümde sürükle ya da buradan kaydır. Kırmızıysa oraya sığmaz.' : 'Taşımak istediğin masayı ya da süsü görünümde sürükle. Bu sırada zaman durur.'}</p>` +
    (q ? `<div class="dugmeler">${[['←', -1, 0, 'Sola'], ['→', 1, 0, 'Sağa'], ['↑', 0, -1, 'Geriye'], ['↓', 0, 1, 'Öne']].map(v => btn(v[0], 'nudge', [v[1], v[2]], { label: v[3] + ' kaydır' })).join('')}${btn('Çevir', 'turn', [q.id])}${q.k ? btn(`Sat ${tl(Math.round(C.DECOR[q.k].price / 2))}`, 'sellDecor', [q.id]) : ''}</div>` : '') + btn('Yerleşimi bitir', 'editEnd', [], { c: 'al' }) + '</div>';
  else h += btn('Yerleşimi düzenle', 'edit');
  h += meter([['Süs puanı', n / C.CHARM_MAX * 100, `${n} / ${C.CHARM_MAX}`]]) + `<p class="not">Müşterinin konforunu %${n * 2} artırıyor. Her farklı süs puan getirir, aynısından ikincisi yalnız görüntüdür.</p>`;
  const paint = (part, title, cost) => `<div class="bolum"><h3>${title}</h3><div class="renkler">${[['Odanın kendi rengi', Scene.THEME[i][part]], ...Scene.PAINT[part]].map(([name, c], j) => btn(`<i style="background:${c}"></i>`, 'paint', [part, j - 1], { on: r[part] === j - 1, off: r[part] !== j - 1 && j > 0 && s.money < cost, label: `${title}: ${name}` })).join('')}</div><p class="not">Boyamak ${tl(cost)}, odanın kendi rengine dönmek ücretsiz.</p></div>`;
  if (i !== 6) h += paint('wall', 'Duvar rengi', C.WALL_COST);
  h += paint('floor', 'Zemin', C.FLOOR_COST);
  h += `<div class="bolum"><h3>Süs al</h3><p class="not">${full ? `Bu oda doldu, en çok ${C.DECOR_MAX} süs sığar.` : `${mine.length} / ${C.DECOR_MAX} süs. Aldığın süs odaya konur, sonra sürükleyip yerini ayarlarsın.`}</p></div>`;
  for (const [at, title] of [['yer', 'Yere'], ['duvar', 'Duvara'], ['hali', 'Halılar']]) if (at !== 'duvar' || i !== 6) h += `<h3>${title}</h3><div class="dukkan">${Object.entries(C.DECOR).filter(v => v[1].at === at).map(([k, v]) => { const own = mine.filter(x => x.k === k).length; return `<div><span class="resim">${thumb[k] ? `<img src="${thumb[k]}" alt="">` : ''}</span><span>${v.name}<small>${own ? `Odada ${own} tane` : `${v.puan} süs puanı`}</small></span>${btn(tl(v.price), 'buyDecor', [k], { c: 'al', off: full || s.money < v.price, label: `${v.name} al, ${tl(v.price)}` })}</div>`; }).join('')}</div>`;
  return h;
}
const TABS = { masa: ['Masalar', pMasa], oda: ['Oda', pOda], sus: ['Süs', pSus], bufe: ['Büfe', pBufe], isletme: ['İşletme', pIsletme], defter: ['Defter', pDefter], marka: ['Marka', pMarka] };

function render() {
  const st = C.stars(s), orders = s.cust.filter(c => c.order), R = s.rooms[ui.room], e = s.event;
  put('hud', `<div class="kasa ${s.money < 0 ? 'eksi' : ''}">${tl(s.money)}</div><div class="bilgi">${s.day}. gün, ${clock(s.min)}<small>Kapanış ${clock(C.closeAt(s))}</small></div><div class="bilgi">${starHtml(st)}<small>${num(s.rep)} itibar</small></div>${s.debt > 0 ? `<div class="bilgi bad">${tl(s.debt)}<small>borç</small></div>` : ''}<div class="hiz">${btn(speed ? 'Durdur' : 'Sürdür', 'pause', [], { c: speed ? '' : 'al' })}${[1, 2, 4].map(v => btn(v + '×', 'speed', [v], { on: speed === v, label: v + ' kat hız' })).join('')}${btn('Menü', 'menu')}</div>`);
  put('bina', [6, 4, 3, 1, 0, 5, 2].map(i => { const q = s.rooms[i], n = orders.filter(c => c.room === i).length, bad = s.desks.some(d => d.room === i && d.st === 'broken'); return `<button data-a="room" data-v="[${i}]" class="o${i} ${q.own && !q.shut ? '' : 'yok'}" aria-pressed="${ui.room === i}">${C.ROOMS[i].name}${bad ? '<b class="kotu" aria-label="arıza var">!</b>' : n ? `<b aria-label="${n} sipariş">${n}</b>` : ''}</button>`; }).join(''));
  let w = '';
  if (s.fuse) w += `<div class="kotu"><span>Sigorta attı, kafe karanlıkta.</span>${btn('Kaldır', 'resetFuse', [], { c: 'al' })}</div>`;
  else if (C.load(s) > s.cap * 0.9) w += `<div class="kotu"><span>Elektrik yükü sınırda: ${num(C.load(s))} / ${num(s.cap)} W</span>${btn('Tesisat', 'tab', ['isletme'])}</div>`;
  if (e) {
    const c = A.eventCost(s), left = `${Math.floor(e.t / 60) ? Math.floor(e.t / 60) + ' saat ' : ''}${e.t % 60} dk`;
    const txt = { kesinti: e.on ? 'Elektrik kesik' : 'Elektrik kesilecek', denetim: 'Denetim geliyor' }[e.k] || C.EVENTS[e.k].name;
    const chk = e.k === 'denetim' ? C.inspectChecks(s).filter(x => !x.ok).map(x => x.text) : [];
    w += `<div class="${C.EVENTS[e.k].bad ? 'kotu' : 'hedef'}"><span>${txt}, ${left}${e.safe ? '. Önlem alındı.' : ''}${chk.length ? `. Eksik: ${chk.join(', ')}` : e.k === 'denetim' ? '. Her şey uygun.' : ''}</span>${c ? btn(({ kesinti: 'Jeneratör', rakip: 'El ilanı', hat: 'Acil ekip' })[e.k] + ' ' + tl(c), 'answerEvent', [], { c: 'al', off: s.money < c }) : ''}</div>`;
  }
  const goal = C.GOALS[s.goal]; if (goal) w += `<div class="hedef"><span>Hedef: ${goal.text}</span>${goal.pay ? `<strong class="warn">${tl(goal.pay)}</strong>` : ''}</div>`;
  if (ui.broom && !R.junk.length) dropBroom();
  put('uyari', ui.edit ? `<div class="hedef"><span>Yerleşim açık, zaman durdu. Eşyaları sürükle.</span></div>` : w);
  Scene.cv.classList.toggle('supurge', ui.broom);
  put('isler', (ui.edit ? (thing(ui.pick) ? btn('Çevir', 'turn', [ui.pick]) : '') + btn('Yerleşimi bitir', 'editEnd', [], { c: 'al' }) : ui.broom ? btn('Süpürgeyi bırak', 'broom') : R.junk.length ? btn(`Süpürgeyi al (${R.junk.length} çöp)`, 'broom', [], { c: R.dirt > 35 ? 'acil' : '' }) : '') + (orders.length && !ui.edit ? btn(`Sipariş götür (${orders.length})`, 'serveNext', [], { c: 'acil' }) : ''));
  put('gunluk', s.log.slice(-4).map(l => `<li class="${l.kind === 'info' ? '' : l.kind}">${clock(l.m)} ${esc(l.text)}</li>`).join(''));
  const empty = C.FOOD.filter(f => s.known[f.id] && !s.stock[f.id] && !C.coming(s, f.id)).length;
  put('sekme', Object.entries(TABS).map(([k, v]) => btn(v[0] + (k === 'bufe' && empty ? `<b aria-label="${empty} ürün bitti">${empty}</b>` : ''), 'tab', [k], { on: ui.tab === k })).join(''));
  put('panel', TABS[ui.tab][1]());
}

// ---- Pencereler
const dlg = $('pencere');
let onClose = null;
function open(html, close) { onClose = close || null; dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
dlg.addEventListener('close', () => { const f = onClose; onClose = null; if (f) f(); });
function report(r) {
  if (pref.skip) { toast(`${r.day}. gün: net ${tl(r.net)}`); return; }
  const line = (n, v) => v ? `<tr><td>${n}</td><td>${tl(v)}</td></tr>` : '', tips = [];
  if (r.full > 5) tips.push(`${r.full} kişi boş masa bulamadı. Yeni masa hemen kazandırır.`);
  if (r.costly > 5) tips.push(`${r.costly} kişi fiyatı yüksek buldu. Ücreti düşürmeyi dene.`);
  if (r.weak > 5) tips.push(`${r.weak} kişi istediği güçte masa bulamadı. Birkaç masayı yükselt.`);
  if (r.visits > 4 && r.sat < 60) tips.push('Müşteriler memnun değil, yıldızın düşünce ücretin de düşer. Dolu bir masaya dokunup neyin eksik olduğuna bak.');
  if (r.missing > 1) tips.push(`${r.missing} sipariş stok bittiği için kaçtı.`);
  open(`<h2>${r.day}. gün bitti</h2><p>${r.visits} müşteri ağırladın${r.visits ? `, memnuniyet %${r.sat}` : ''}.</p><table><tbody>${line('Masa geliri', r.fee)}${line('Büfe ve bahşiş', r.food + r.tip)}${line('Şubeler, iş ve ödüller', r.other)}${line('Stok alımı', -r.stock)}${line('Onarım, ceza ve iade', -(r.fine + r.refund))}${line('Kira', -r.bills.rent)}${line('Elektrik', -r.bills.power)}${line('Maaşlar', -r.bills.wages)}${line('İnternet', -r.bills.net)}<tr class="top"><td>Günün neti</td><td class="${r.net < 0 ? 'bad' : 'good'}">${tl(r.net)}</td></tr>${line('Ekipman ve yatırım', -r.gear)}${line('Borca giden', -r.debtPaid)}</tbody></table>${r.deferred ? '<p class="warn">Bugünün faturaları borca yazıldı.</p>' : ''}${tips.length ? `<div>${tips.slice(0, 2).map(t => `<p class="not">${t}</p>`).join('')}</div>` : ''}<label class="tik"><input type="checkbox" id="atla">Raporu bir daha gösterme</label><button class="al" data-a="closeDlg" data-v="[]" autofocus>${r.day + 1}. güne başla</button>`, () => { const c = $('atla'); if (c && c.checked) { pref.skip = true; savePref(); } });
}
function menu() {
  open(`<h2>Menü</h2><label class="tik"><input type="checkbox" data-a="sound" data-v="[]" ${pref.sound ? 'checked' : ''}>Ses açık</label><label class="tik"><input type="checkbox" data-a="skip" data-v="[]" ${pref.skip ? '' : 'checked'}>Gün sonu raporunu göster</label><p class="not">Oyun birkaç saniyede bir bu tarayıcıya kaydedilir. Oyun kapalıyken zaman ilerlemez.</p><div class="dugmeler">${btn('Yedeği indir', 'exportSave')}${btn('Yedek yükle', 'importSave')}${btn('Baştan başla', 'askReset', [], { c: 'sade' })}</div><p class="not">Klavye: Boşluk durdurur, 1, 2 ve 4 hızı seçer, S sipariş götürür, T süpürgeyi alır, süpürürken her basış bir fırça vurur. Görünümde ok tuşları ve Enter masa seçer. Yerleşimde ok tuşları seçili eşyayı kaydırır, R çevirir, Esc bitirir.</p>${btn('Oyuna dön', 'closeDlg', [], { c: 'al' })}`);
}
function ask(title, text, yes, a, args) { open(`<h2>${title}</h2><p>${text}</p><div class="dugmeler">${btn(yes, a, args, { c: 'al' })}${btn('Vazgeç', 'closeDlg')}</div>`); }
function intro() { open(`<p class="neon">Kasa Arkası</p><p>Elinde eski bir bilgisayar, biraz içecek ve 2.500 TL var. Mahallenin internet kafesini buradan büyüteceksin.</p><p class="not">Önce boş bir yere dokunup ikinci seti kur. Müşterinin üstünde baloncuk çıkınca siparişini götür. Yerde çöp birikince kasanın yanındaki süpürgeyi alıp üstünden birkaç kez geç.</p>${btn('Kepengi aç', 'closeDlg', [], { c: 'al' })}`); }
// Kargo dağıtımı: önce anlatım, sonra oyun, sonra sonuç. Pencere yarıda kapanırsa o ana kadarki isabet ödenir.
let ride = null;
function job() {
  if (!A.canJob(s)) return 'Kargo işi paran 1.500 TL altına inince açılır'; if (s.job > 0) return `Yeni iş ${s.job} dakika sonra`;
  open(`<h2>Kargo dağıt</h2><p>Motorla sokaktan geçerken ${Kargo.N} müşteriye paket atacaksın. Müşteri yerdeki turkuaz bölgeye girince Boşluk’a bas ya da ekrana dokun.</p><p class="not">Turkuaz tam isabet, sarı yakın sayılır. Her müşteri için tek paketin var, boşa atılan geri gelmez. En çok ${tl(A.jobPay(1))} kazanırsın.</p><div class="dugmeler">${btn('Motora bin', 'ride', [], { c: 'al' })}${btn('Vazgeç', 'closeDlg')}</div>`);
}
function startRide() {
  const no = A.startJob(s); if (no) { dlg.close(); return no; }
  save(); // yenileyip baştan denemek işe yaramasın
  open(`<div class="satir"><h2>Kargo dağıt</h2><strong class="warn" id="kargoPara"></strong></div><canvas id="kargo" role="img" aria-label="Sokakta ilerleyen kurye ve bekleyen müşteriler"></canvas><div class="satir"><span id="kargoPaket"></span><button class="al" id="kargoAt">Paketi at</button></div>`, () => ride && ride.stop());
  dlg.classList.add('genis');
  ride = Kargo.play($('kargo'), { pic: Scene.pic, map: Scene.map, sound, tick: (st, k) => { $('kargoPara').textContent = tl(A.jobPay(k)); $('kargoPaket').textContent = `${st.left} paket kaldı`; }, end: (k, hits) => {
    ride = null; dlg.classList.remove('genis'); const pay = A.jobPay(k); A.endJob(s, k); save(); render();
    if (dlg.open) { open(`<h2>${k > 0.85 ? 'Usta kurye' : k > 0.45 ? 'Dağıtım bitti' : 'Zor bir turdu'}</h2><p>${Kargo.N} paketin ${hits} tanesi yerine ulaştı. ${tl(pay)} kazandın.</p>${btn('Kafeye dön', 'closeDlg', [], { c: 'al' })}`); sound('goal'); } else toast(`Dağıtımı erken bitirdin, ${tl(pay)} kazandın`);
  } });
  $('kargoAt').focus();
}
dlg.addEventListener('pointerdown', e => { if (ride && e.target.closest('#kargo,#kargoAt')) { e.preventDefault(); ride.toss(); } });
dlg.addEventListener('click', e => { if (ride && e.detail === 0 && e.target.id === 'kargoAt') ride.toss(); }); // ekran okuyucu
dlg.addEventListener('keydown', e => { if (ride && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) ride.toss(); } });
dlg.addEventListener('keyup', e => { if (e.key === ' ' && e.target.id === 'kargoAt') e.preventDefault(); });

// ---- Süpürge ve yerleşim: görünümde sürükleyerek
const work = new Map(), hand = { x: undefined, y: 0, a: 0 }; let combo = 0, comboT = 0, held = false, grab = null;
const dropBroom = () => { ui.broom = false; work.clear(); held = false; hand.x = undefined; };
function takeBroom() { ui.edit = false; ui.pick = 0; ui.ghost = null; ui.broom = true; ui.sel = null; combo = 0; }
function brush(id, n) {
  const j = s.rooms[ui.room].junk.find(v => v.id === id); if (!j) return;
  const t = performance.now(), v = (work.get(id) || 0) + n, h = Scene.hotspots().find(q => q.junk === id); sound('brush');
  if (h && Math.random() < 0.35) Scene.puff(h.x, h.y, t);
  if (v < 1) return void work.set(id, v);
  work.delete(id); if (h) for (let i = 0; i < 4; i++) Scene.puff(h.x, h.y, t);
  A.sweep(s, ui.room, id); combo = t - comboT < 2500 ? combo + 1 : 1; comboT = t;
  Scene.float(j.x, j.y, 0.5, combo > 1 ? `${combo} çöp üst üste` : 'Temiz', t);
  if (!s.rooms[ui.room].junk.length) { dropBroom(); toast('Oda tertemiz, müşteriler memnun'); }
  render();
}
// Klavyeyle süpürme: en çok ilerlemiş çöpe fırça vurur.
function brushKey() {
  if (!ui.broom) { if (!s.rooms[ui.room].junk.length) return 'Yerde çöp yok'; takeBroom(); }
  const j = [...s.rooms[ui.room].junk].sort((a, b) => (work.get(b.id) || 0) - (work.get(a.id) || 0))[0], h = Scene.hotspots().find(q => q.junk === j.id);
  if (h) { hand.x = h.x; hand.y = h.y; hand.a = hand.a > 0 ? -0.3 : 0.3; } brush(j.id, 0.34);
}
const point = e => { const r = Scene.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const onWallThing = q => q.k && C.DECOR[q.k].at === 'duvar';
Scene.cv.addEventListener('pointerdown', e => {
  if (e.button) return; const [x, y] = point(e);
  if (ui.edit) {
    const h = Scene.hit(x, y, v => v.id), q = h && thing(h.id); ui.pick = q ? q.id : 0; ui.tab = 'sus'; grab = null;
    if (q) { const w = Scene.onWall(x, y), g = Scene.ground(x, y); grab = onWallThing(q) ? { x, y, dx: w.x - q.x, dy: w.z - q.y } : { x, y, dx: g[0] - q.x, dy: g[1] - q.y }; Scene.cv.setPointerCapture(e.pointerId); }
    return render();
  }
  const h = Scene.hit(x, y); if (!ui.broom && h && h.junk) { takeBroom(); render(); }
  if (ui.broom) { held = true; hand.x = x; hand.y = y; Scene.cv.setPointerCapture(e.pointerId); }
});
Scene.cv.addEventListener('pointermove', e => {
  const [x, y] = point(e);
  if (ui.edit && grab) {
    const q = thing(ui.pick); if (!q) return; if (!ui.ghost && Math.hypot(x - grab.x, y - grab.y) < 5) return; // küçük titreme taşıma sayılmaz
    const { w, d } = C.dims(ui.room), on = (v, top) => Math.round(Math.max(0, Math.min(top, v)) * 10) / 10;
    if (onWallThing(q)) { const p = Scene.onWall(x, y), D = C.DECOR[q.k]; ui.ghost = { id: q.id, dir: p.dir, x: on(p.x - grab.dx, (p.dir ? d : w) - D.w), y: on(p.z - grab.dy, 2.4 - D.h) }; }
    else { const p = Scene.ground(x, y), b = q.k ? C.decorBox(q) : C.deskBox(q); ui.ghost = { id: q.id, dir: q.dir, x: on(p[0] - grab.dx, w - b.w), y: on(p[1] - grab.dy, d - b.h) }; }
    return;
  }
  if (!ui.broom) return;
  const px = hand.x === undefined ? x : hand.x, far = Math.hypot(x - px, y - hand.y); if (Math.abs(x - px) > 1) hand.a = Math.max(-0.45, Math.min(0.45, hand.a * 0.6 + (x - px) * 0.03));
  if (held && far > 1) { const h = Scene.hit(x, y, v => v.junk); if (h) brush(h.junk, Math.min(0.3, far / (Scene.unit() * 2.4))); }
  hand.x = x; hand.y = y;
});
function release(e) {
  held = false; const g = ui.ghost; ui.ghost = null; grab = null; if (!g || e.type === 'pointercancel') return;
  const no = A.move(s, g.id, g.x, g.y, g.dir); if (no) { toast(no); sound('break'); } else sound('click'); render();
}
Scene.cv.addEventListener('pointerup', release); Scene.cv.addEventListener('pointercancel', release);
const view = (t, frac) => Scene.draw(s, ui.room, ui.sel, t, frac, { edit: ui.edit, pick: ui.pick, ghost: ui.ghost, broom: ui.broom ? hand : null, work });

let toastT = 0; // popover: bildirim açık pencerenin üstünde kalır
function toast(t) { const e = $('bildirim'); e.textContent = t; if (e.showPopover) { if (e.matches(':popover-open')) e.hidePopover(); e.showPopover(); } e.classList.add('acik'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('acik'), 2400); }

// ---- Kayıt
let saveWarned = false;
// Kaydın sahibi son açılan sekmedir; öbürü durur ve üstüne yazmaz.
const OWNER = KEY + '-sekme', me = Math.random().toString(36).slice(2);
function block() { if (blocked) return; blocked = true; open(`<h2>Oyun başka bir sekmede açık</h2><p>Kaydın bozulmasın diye bu sekme durdu.</p><button class="al" onclick="location.reload()">Bu sekmede devam et</button>`, () => location.reload()); }
function save() { if (!s || blocked) return; try { if (localStorage.getItem(OWNER) !== me) return block(); localStorage.setItem(KEY, C.save(s)); } catch { if (!saveWarned) { saveWarned = true; toast('Tarayıcı kayda izin vermiyor. Menüden yedek indir.'); } } }
function start(state) { s = state; dropBroom(); ui.edit = false; ui.pick = 0; ui.ghost = null; ui.room = 0; ui.sel = null; ui.type = -1; ui.tab = 'masa'; speed = 1; acc = 0; save(); render(); }

const ACT = {
  sel: v => { ui.sel = v; ui.type = -1; $('panel').scrollTop = 0; }, type: v => { ui.type = v; }, tab: v => { if (v !== 'sus') ACT.editEnd(); ui.tab = v; $('panel').scrollTop = 0; },
  room: v => { ui.room = v; ui.sel = null; ui.type = -1; ui.pick = 0; ui.ghost = null; work.clear(); if (!s.rooms[v].own) { ACT.editEnd(); ui.tab = 'oda'; } else if (ui.tab !== 'oda' && ui.tab !== 'sus') ui.tab = 'masa'; $('panel').scrollTop = 0; },
  firstFree: () => { const l = [...C.places(s, ui.room).keys()]; if (l.length) ACT.sel(Math.min(...l)); },
  edit: id => { if (!s.rooms[ui.room].own) return; dropBroom(); ui.edit = true; ui.pick = id || 0; ui.sel = null; ui.tab = 'sus'; $('panel').scrollTop = 0; }, editEnd: () => { ui.edit = false; ui.pick = 0; ui.ghost = null; },
  nudge: (dx, dy) => { const q = thing(ui.pick); if (!q) return 'Önce bir eşya seç'; return onWallThing(q) ? A.move(s, q.id, q.x + (q.dir ? -dx : dx) * 0.1, q.y - dy * 0.1, q.dir) : A.move(s, q.id, q.x + dx * 0.1, q.y + dy * 0.1, q.dir); },
  buyDecor: k => { const no = A.buyDecor(s, ui.room, k); if (no) return no; dropBroom(); ui.edit = true; ui.pick = s.decor.at(-1).id; ui.sel = null; toast(`${C.DECOR[k].name} odada. Sürükleyip yerini ayarla.`); },
  sellDecor: id => { ui.pick = 0; return A.sellDecor(s, id); }, paint: (part, i) => A.paint(s, ui.room, part, i),
  broom: () => { if (ui.broom) dropBroom(); else { takeBroom(); toast('Çöplerin üstünde basılı tutup ileri geri süpür'); } }, brushKey, job, ride: startRide,
  pause: () => { if (speed) { lastSpeed = speed; speed = 0; } else speed = lastSpeed; }, speed: v => { speed = v; },
  menu, closeDlg: () => dlg.close(), sound: () => { pref.sound = !pref.sound; savePref(); if (pref.sound) audio(); else if (ac) ac.suspend(); }, skip: () => { pref.skip = !pref.skip; savePref(); },
  buySet: l => A.buySet(s, ui.room, ui.sel, l), upgradeRoom: (t, l) => A.upgradeRoom(s, ui.room, t, l),
  rate: d => A.setRate(s, ui.room, s.rooms[ui.room].rate + d), foodPrice: (id, k) => A.setPrice(s, id, s.price[id] + k * (C.FOOD.find(f => f.id === id).sell >= 30 ? 5 : 1)),
  buyRoom: () => A.buyRoom(s, ui.room) || (ui.tab = 'masa', ''), toggleRoom: () => A.toggleRoom(s, ui.room), buyAc: () => A.buyAc(s, ui.room), sellAc: () => A.sellAc(s, ui.room),
  serveNext: () => { const l = s.cust.filter(c => c.order).sort((a, b) => b.order.t - a.order.t), c = l.find(x => x.room === ui.room) || l[0]; return c ? A.serve(s, c.id) : 'Bekleyen sipariş yok'; },
  askSell: id => { const d = s.desks.find(x => x.id === id); if (d) ask('Masayı sat', `${d.slot + 1}. masa bütün parçalarıyla ${tl(C.resale(s, d))} karşılığında satılacak.`, 'Sat', 'sellNow', [id]); }, sellNow: id => { dlg.close(); return A.sellDesk(s, id); },
  askPrestige: m => ask(m === 'devret' ? 'Şubeyi devret' : 'İkinci şubeyi aç', `${C.prestigePoints(s, m)} marka puanı kazanıp yeni şubede tek bilgisayarla başlayacaksın. Para, masalar ve alanlar bu şubede kalır.`, m === 'devret' ? 'Devret' : 'Yeni şubeyi aç', 'doPrestige', [m]),
  doPrestige: m => { const n = C.prestige(s, m); dlg.close(); if (!n) return A.prestigeBlock(s); start(n); ui.tab = 'marka'; sound('goal'); toast('Yeni şube açıldı. Marka puanlarını harca.'); },
  askReset: () => ask('Baştan başla', 'Bu kafe, marka puanların ve şubelerin silinir. Geri almak istersen önce yedek indir.', 'Sil ve baştan başla', 'reset', []), reset: () => { onClose = null; dlg.close(); start(C.fresh()); intro(); },
  exportSave: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([C.save(s)], { type: 'application/json' })); a.download = `kasa-arkasi-gun-${s.day}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }, importSave: () => $('dosya').click()
};
for (const k of ['upgrade', 'repair', 'quickRepair', 'toggleDesk', 'order', 'buyCap', 'resetFuse', 'toggleGuard', 'buyGuard', 'toggleAuto', 'toggleNight', 'buyNet', 'buyUpg', 'hire', 'fire', 'turn', 'deferBills', 'payDebt', 'tournament', 'answerEvent', 'buyPerk']) ACT[k] = (...v) => A[k](s, ...v);
function run(a, v) { const r = ACT[a](...v); if (typeof r === 'string' && r) { toast(r); sound('break'); } else sound('click'); render(); }
document.addEventListener('click', e => { audio(); const b = e.target.closest('[data-a]'); if (!b || b.ariaDisabled === 'true') return; run(b.dataset.a, JSON.parse(b.dataset.v)); });
$('dosya').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { if (f.size > 2e6) throw new Error('Dosya çok büyük'); const n = C.restore(await f.text()); dlg.close(); start(n); toast('Yedek yüklendi'); }
  catch (x) { toast(x instanceof SyntaxError ? 'Dosya okunamadı. Oyundan indirdiğin JSON yedeğini seç.' : x.message); }
});
Scene.cv.addEventListener('click', e => {
  if (ui.edit) return;
  if (ui.broom) { const h = Scene.hit(...point(e), v => v.order); return h && run('serve', [h.order]); }
  const h = Scene.hit(...point(e)); if (h && h.junk) return; // basış süpürgeyi aldı
  if (h && h.order) return run('serve', [h.order]);
  if (h && h.broom) return s.rooms[ui.room].junk.length ? run('broom', []) : toast('Yerler temiz, süpürgeye gerek yok');
  if (h) ui.tab = s.rooms[ui.room].own ? 'masa' : 'oda';
  if (h || ui.sel !== null) run('sel', [h ? h.slot : null]);
});
ACT.serve = id => A.serve(s, id);
Scene.cv.addEventListener('mousemove', e => { Scene.cv.style.cursor = ui.broom ? '' : ui.edit ? (ui.ghost ? 'grabbing' : Scene.hit(...point(e), v => v.id) ? 'grab' : '') : Scene.hit(...point(e)) ? 'pointer' : ''; });
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.repeat) return e.preventDefault(); // basılı tutmak üst üste satın almasın
  if (dlg.open || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase(), ctl = e.target.closest('button,input');
  if (ui.edit) {
    const d = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
    if (d && ui.pick) { e.preventDefault(); return run('nudge', d); }
    if (k === 'r' && ui.pick) return run('turn', [ui.pick]);
    if (k === 'escape') return run('editEnd', []);
    if (k === ' ' && !ctl) return e.preventDefault();
  }
  if (ui.broom && k === 'escape') return run('broom', []);
  if (!ui.edit && e.target === Scene.cv && s.rooms[ui.room].own) {
    const c = C.ROOMS[ui.room].cols, n = C.slots(ui.room), d = { arrowleft: -1, arrowright: 1, arrowup: -c, arrowdown: c }[k];
    if (d) { e.preventDefault(); ui.tab = 'masa'; return run('sel', [ui.sel === null ? 0 : Math.max(0, Math.min(n - 1, ui.sel + d))]); }
    if (k === 'enter' && ui.sel !== null) { e.preventDefault(); const b = $('panel').querySelector('button.al:not([aria-disabled=true])') || $('panel').querySelector('button'); if (b) b.focus(); return; } // aynı basış düğmeyi tıklamasın
  }
  if (k === 'escape' && ui.sel !== null) return run('sel', [null]);
  if (ctl && k === ' ') return;
  if (k === ' ') { e.preventDefault(); if (!e.repeat) run('pause', []); }
  else if ('124'.includes(k) && k.length === 1) run('speed', [+k]);
  else if (k === 's') run('serveNext', []);
  else if (k === 't' && !ui.edit && !e.repeat) run('brushKey', []);
});
document.addEventListener('visibilitychange', () => { last = 0; if (document.hidden) { save(); if (ac) ac.suspend(); } else if (ac && pref.sound) ac.resume(); });
addEventListener('pagehide', save);
addEventListener('storage', e => { if (e.key === OWNER && e.newValue !== me) block(); });
new ResizeObserver(() => { Scene.resize(); if (s) view(performance.now(), 0); }).observe($('sahne'));

let lastDraw = 0;
function frame(t) {
  requestAnimationFrame(frame);
  if (t - lastDraw < 30) return; lastDraw = t;
  const dt = last ? Math.min(250, t - last) : 0; last = t;
  if (speed && !dlg.open && !blocked && !ui.edit) { acc += dt * speed * 4 / 1000; while (acc >= 1 && !dlg.open) { acc--; C.step(s); } }
  view(t, speed ? Math.min(1, acc) : 0);
  if (t - lastUi > 250) { lastUi = t; render(); }
  if (t - lastSave > 5000) { lastSave = t; save(); }
}

let raw = null, first = true;
try { localStorage.setItem(OWNER, me); } catch {}
try { raw = localStorage.getItem(KEY); } catch {}
if (raw) try { s = C.restore(raw); first = false; } catch { try { localStorage.setItem(KEY + '-bozuk', raw); } catch {} toast('Kayıt okunamadı, yeni oyun açıldı. Eski kayıt tarayıcıda saklandı.'); }
if (!s) s = C.fresh();
if (new URLSearchParams(location.search).has('test')) window.kasa = { get s() { return s; }, set s(v) { s = v; }, ui, Core, render, hotspots: Scene.hotspots, get ride() { return ride; } };
Scene.resize(); render(); if (first) intro(); requestAnimationFrame(frame);
})();
