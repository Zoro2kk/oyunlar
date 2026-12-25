// Kasa Arkası oyun motoru. DOM'a dokunmaz; testler aynı dosyayı Node'da çalıştırır.
// Bir adım = bir oyun dakikası. 1x hızda saniyede 4 adım, yani bir oyun günü 3 gerçek dakikadır.
const Core = (() => {
'use strict';

const TYPES = ['Kasa', 'Monitör', 'Klavye', 'Mouse', 'Kulaklık', 'Koltuk', 'Masa'];
// Fiyatlar GDD 1.1 kataloğundan (Unity prototipindeki Market.cs ile aynı).
const PRICE = [
  [800, 1500, 2500, 4000, 6000, 9000, 13000, 18000, 25000, 35000, 48000, 65000, 90000, 125000, 175000],
  [300, 500, 750, 1200, 1800, 2500, 3500, 5000, 7500, 10000, 14000, 19000, 27000, 38000, 55000],
  [100, 200, 350, 500, 750, 1000, 1400, 1900, 2500, 3200, 4200, 5500, 7000, 9000, 12000],
  [75, 150, 250, 400, 600, 850, 1200, 1600, 2100, 2800, 3600, 4500, 6000, 8000, 10000],
  [100, 200, 350, 500, 800, 1100, 1500, 2000, 2700, 3500, 4500, 6000, 8000, 11000, 15000],
  [150, 300, 500, 800, 1200, 1800, 2500, 3500, 5000, 7000, 9500, 13000, 18000, 25000, 35000],
  [250, 400, 650, 900, 1300, 1800, 2500, 3200, 4500, 6000, 8000, 11000, 15000, 20000, 30000]
];
const NAMES = [
  ['Retro Box', 'Office Mini', 'Basic Tower', 'Nova Lite', 'Falcon', 'Phantom', 'Vortex', 'Shadow RGB', 'Inferno', 'Spectre X', 'Venom Pro', 'Eclipse', 'Titan Ultra', 'Galaxy X', 'Apex Extreme'],
  ['Retro CRT', 'Basic LCD', 'Office View', 'Slim Vision', 'Nova Screen', 'Fast View', 'Gaming Lite', 'Falcon Display', 'Shadow View', 'Phantom Pro', 'Ultra Curve', 'Quantum', 'Titan View', 'Galaxy Wide', 'Apex Vision'],
  ['Sarı Tuş', 'Ofis 102', 'Sessiz Tuş', 'Işıklı 10', 'Tık Mekanik', 'Kırmızı Switch', 'Yarım Boy', 'Neon 87', 'Hızlı Tetik', 'Alüminyum 75', 'Optik Pro', 'Manyetik 60', 'Usta İşi', 'Galaxy Keys', 'Apex Board'],
  ['Toplu Fare', 'Ofis Optik', 'Kablolu 800', 'Altı Tuş', 'Hafif 90', 'Işık Hızı', 'Petek 70', 'Kablosuz S', 'Keskin 8K', 'Tüy 55', 'Avcı Pro', 'Karbon 49', 'Titan Grip', 'Galaxy Air', 'Apex Point'],
  ['Süngerli', 'Ofis Kulak', 'Stereo 40', 'Mikrofonlu', 'Bas Kutusu', 'Sahne 7.1', 'Hafif Bant', 'Gece Sessiz', 'Kablosuz X', 'Stüdyo', 'Yankı Pro', 'Planar', 'Titan Sound', 'Galaxy Tune', 'Apex Audio'],
  ['Plastik Sandalye', 'Bekleme Koltuğu', 'Tekerlekli', 'Fileli Sırt', 'Yarış S', 'Yarış Pro', 'Bel Destekli', 'Kadife', 'Ergo 1', 'Ergo 2', 'Kaptan', 'Pilot', 'Titan Seat', 'Galaxy Lounge', 'Apex Throne'],
  ['Kontrplak', 'Okul Sırası', 'Ofis Masası', 'Kablo Kanallı', 'Karbon Desen', 'Geniş L', 'Çelik Ayak', 'Işıklı Kenar', 'Ayarlı Boy', 'Bambu', 'Çift Motor', 'Cam Üst', 'Titan Desk', 'Galaxy Deck', 'Apex Station']
];
const WATTS = [100, 120, 150, 180, 210, 250, 300, 350, 400, 450, 500, 550, 650, 750, 850];
const WEIGHT = [40, 20, 8, 8, 7, 12, 5];
const FEES = [50, 75, 110, 160, 220, 300, 400, 550, 750, 1000];
const TRADE = 0.7;

const ROOMS = [
  { name: 'Giriş', price: 0, cols: 4, rows: 2, m2: 60, rent: 200, desc: 'Kasa ve büfe burada. Mahalleli önce buraya bakar.' },
  { name: 'Arka oda', price: 10000, cols: 2, rows: 2, m2: 25, rent: 250, quiet: 1, desc: 'Sessiz. Yayıncılar burayı sever.' },
  { name: 'Alt kat', price: 45000, cols: 5, rows: 2, m2: 80, rent: 600, cool: 1, desc: 'Serin turnuva salonu. 8 çalışan masayla turnuva düzenlersin.' },
  { name: 'Üst kat', price: 85000, cols: 4, rows: 2, m2: 100, rent: 900, vip: 1, desc: 'VIP salon. Saatlik ücret %30 yüksek, VIP müşteri yalnız buraya oturur.' },
  { name: 'İkinci üst kat', price: 175000, cols: 5, rows: 2, m2: 120, rent: 1500, team: 1, desc: 'Takım odası. Kalabalık gruplar daha sık gelir.' },
  { name: 'Yan dükkân', price: 250000, cols: 4, rows: 2, m2: 90, rent: 1800, street: 1, desc: 'İkinci vitrin. Kapıdan giren müşteri %25 artar.' },
  { name: 'Çatı', price: 350000, cols: 3, rows: 2, m2: 75, rent: 2000, roof: 1, desc: 'Manzaralı ama havadan çok etkilenir. İtibar kazancı %25 fazla.' }
];

// Süsler. at: yer (yer kaplar), duvar, hali (üstünden geçilir). w, h: oda birimiyle ölçü. puan: odaya kattığı süs puanı.
const DECOR = {
  yaprak: { name: 'Yapraklı saksı', at: 'yer', price: 250, w: 0.6, h: 0.6, puan: 1 },
  cicek: { name: 'Çiçekli saksı', at: 'yer', price: 180, w: 0.5, h: 0.5, puan: 1 },
  kaktus: { name: 'Kaktüs', at: 'yer', price: 120, w: 0.45, h: 0.45, puan: 1 },
  lamba: { name: 'Ayaklı lamba', at: 'yer', price: 450, w: 0.5, h: 0.5, puan: 1 },
  raf: { name: 'Kitap ve oyun rafı', at: 'yer', price: 900, w: 1.2, h: 0.5, puan: 2 },
  kanepe: { name: 'Bekleme kanepesi', at: 'yer', price: 1800, w: 1.5, h: 0.8, puan: 2 },
  akvaryum: { name: 'Akvaryum', at: 'yer', price: 3500, w: 1, h: 0.5, puan: 3 },
  atari: { name: 'Atari kabini', at: 'yer', price: 6000, w: 0.75, h: 0.75, puan: 3 },
  pencere: { name: 'Çiçekli cam', at: 'duvar', price: 1200, w: 1.2, h: 1.2, puan: 2 },
  poster: { name: 'Oyun posteri', at: 'duvar', price: 150, w: 0.75, h: 1.05, puan: 1 },
  tablo: { name: 'Manzara tablosu', at: 'duvar', price: 350, w: 1.1, h: 0.8, puan: 1 },
  simsek: { name: 'Şimşek neon', at: 'duvar', price: 900, w: 0.65, h: 1, puan: 2 },
  sarmasik: { name: 'Sarmaşık', at: 'duvar', price: 220, w: 0.7, h: 1.05, puan: 1 },
  saat: { name: 'Duvar saati', at: 'duvar', price: 160, w: 0.65, h: 0.65, puan: 1 },
  kupa: { name: 'Kupa rafı', at: 'duvar', price: 700, w: 1.1, h: 0.7, puan: 1 },
  tv: { name: 'Duvar televizyonu', at: 'duvar', price: 4500, w: 1.6, h: 0.95, puan: 3 },
  kilim: { name: 'Kilim', at: 'hali', price: 600, w: 2.4, h: 1.5, puan: 2 },
  yuvarlak: { name: 'Yuvarlak halı', at: 'hali', price: 450, w: 1.7, h: 1.7, puan: 1 },
  kollu: { name: 'Oyuncu halısı', at: 'hali', price: 900, w: 2.2, h: 1.5, puan: 2 },
  paspas: { name: 'Kapı paspası', at: 'hali', price: 100, w: 1.1, h: 0.7, puan: 1 }
};
const DECOR_MAX = 14, CHARM_MAX = 12, WALL_COST = 400, FLOOR_COST = 600;
const JUNK = ['sise', 'cips', 'kutu', 'bardak', 'kagit', 'pizza', 'muz', 'kirinti'];

const FOOD = [
  { id: 'su', name: 'Su', buy: 5, sell: 15, rep: 0, w: 3 },
  { id: 'kola', name: 'Kola', buy: 15, sell: 35, rep: 0, w: 4 },
  { id: 'tost', name: 'Tost', buy: 25, sell: 65, rep: 0, w: 4 },
  { id: 'cay', name: 'Çay', buy: 4, sell: 15, rep: 40, w: 4 },
  { id: 'cips', name: 'Cips', buy: 18, sell: 42, rep: 90, w: 3 },
  { id: 'enerji', name: 'Enerji içeceği', buy: 32, sell: 75, rep: 160, w: 4 },
  { id: 'meyve', name: 'Meyve suyu', buy: 20, sell: 48, rep: 300, w: 2 },
  { id: 'sandvic', name: 'Sandviç', buy: 48, sell: 115, rep: 600, w: 3 }
];

// min: istediği en düşük donanım puanı, budget: saatlik bütçe, tol: önerilen fiyata göre dayanma sınırı (her müşteride NERVE aralığında oynar)
const NERVE = [0.93, 1.25];
const CUST = {
  ogrenci: { name: 'Öğrenci', rep: 0, w: 5, min: 0, budget: 170, tol: 1.08, h: [1, 2.5], gain: 1, likes: 'price', eat: 0.9, desc: 'Ucuz masa arar.' },
  mudavim: { name: 'Müdavim', rep: 0, w: 3, min: 0, budget: 320, tol: 1.15, h: [2, 3.5], gain: 1.1, likes: 'comfort', eat: 1.3, desc: 'Uzun oturur, çok sipariş verir.' },
  rekabetci: { name: 'Rekabetçi', rep: 80, w: 3, min: 2, budget: 650, tol: 1.1, h: [1.5, 3], gain: 1.4, likes: 'net', eat: 1.1, desc: 'Güçlü kasa ve hızlı internet ister.' },
  ofisci: { name: 'Ofisçi', rep: 150, w: 2, min: 1.2, budget: 450, tol: 1.15, h: [0.5, 1.5], gain: 1.2, likes: 'clean', eat: 0.8, desc: 'Kısa oturur, temizliğe bakar.' },
  gececi: { name: 'Gececi', rep: 60, w: 6, min: 1, budget: 600, tol: 1.1, h: [1, 3], gain: 1.2, likes: 'temp', eat: 1.6, night: 1, desc: 'Yalnız gece vardiyasında gelir.' },
  yayinci: { name: 'Yayıncı', rep: 400, w: 1.6, min: 4.5, budget: 1200, tol: 1.12, h: [2, 4], gain: 2.2, likes: 'noise', eat: 1, desc: 'Sessiz oda ve sağlam internet ister.' },
  vip: { name: 'VIP', rep: 900, w: 1.6, min: 6, budget: 1e9, tol: 1.2, h: [2, 4], gain: 3, likes: 'comfort', eat: 1.6, desc: 'Yalnız üst kattaki iyi masalara oturur.' }
};

const NET = [
  { name: 'Ev tipi hat', cap: 4, day: 40, cost: 0 },
  { name: 'Esnaf hattı', cap: 10, day: 100, cost: 1500 },
  { name: 'Fiber 500', cap: 20, day: 220, cost: 6000 },
  { name: 'Fiber 1000', cap: 36, day: 420, cost: 18000 },
  { name: 'Metro hat', cap: 60, day: 800, cost: 45000 }
];
const STAFF = {
  temizlik: { name: 'Temizlikçi', wage: 250, desc: 'Yerdeki çöpleri kendiliğinden toplar.' },
  servis: { name: 'Servis elemanı', wage: 280, desc: 'Siparişleri götürür, otomatik stok siparişini açar.' },
  teknik: { name: 'Teknisyen', wage: 350, desc: 'Arızayı onarır, yıpranan boş masaya bakım yapar.' }
};
const STAFF_MAX = 6;
const UPG = {
  tabela: { name: 'Neon tabela', cost: [4000, 15000, 50000], desc: 'Her seviye gelen müşteriyi %8, saatlik ücreti %3 artırır.' },
  yalitim: { name: 'Ses yalıtımı', cost: [3000, 12000, 40000], desc: 'Kalabalık odalarda gürültüyü azaltır.' },
  depo: { name: 'Büfe deposu', cost: [2500, 9000, 30000], desc: 'Ürün başına stok sınırını iki katına çıkarır.' },
  jenerator: { name: 'Jeneratör', cost: [12000], desc: 'Elektrik kesintisinde kafe çalışmaya devam eder.' }
};
const PERKS = {
  sermaye: { name: 'Sermaye', desc: 'Yeni şubeye seviye başına 2.500 TL fazla parayla başla.' },
  indirim: { name: 'Toptan alım', desc: 'Ekipman seviye başına %4 ucuz.' },
  verim: { name: 'Marka değeri', desc: 'Saatlik ücret seviye başına %6 yüksek.' },
  dayanik: { name: 'Bakım kültürü', desc: 'Yıpranma seviye başına %10 az.' }
};
const PERK_MAX = 5, PRESTIGE_REP = 5000, PRESTIGE_ROOMS = 4;
const OPEN = 540, CLOSE = 1260, CLOSE_NIGHT = 1440;

const GOALS = [
  { text: 'Boş bir yere ikinci seti kur', ok: s => s.desks.length >= 2, pay: 100 },
  { text: 'Baloncuğa tıkla, siparişi kendin götür', ok: s => s.stat.served >= 1, pay: 100 },
  { text: 'Üçüncü seti kur', ok: s => s.desks.length >= 3, pay: 150 },
  { text: 'Bir masanın herhangi bir parçasını yükselt', ok: s => s.stat.upgraded >= 1, pay: 150 },
  { text: 'İlk günü kapat', ok: s => s.day >= 2, pay: 200 },
  { text: 'İnternet hattını yükselt', ok: s => s.net >= 1, pay: 300 },
  { text: '6 masaya ulaş', ok: s => s.desks.length >= 6, pay: 500 },
  { text: 'İlk personelini tut', ok: s => staffCount(s) >= 1, pay: 400 },
  { text: '200 itibara ulaş', ok: s => s.rep >= 200, pay: 800 },
  { text: 'Yeni bir alan aç', ok: s => s.rooms.filter(r => r.own).length >= 2, pay: 1500 },
  { text: '12 masaya ulaş', ok: s => s.desks.length >= 12, pay: 3000 },
  { text: 'Bir turnuva düzenle', ok: s => s.stat.tours >= 1, pay: 6000 },
  { text: 'Üst katta bir VIP ağırla', ok: s => s.stat.vips >= 1, pay: 8000 },
  { text: '2.500 itibara ulaş', ok: s => s.rep >= 2500, pay: 15000 },
  { text: '20 masaya ulaş', ok: s => s.desks.length >= 20, pay: 20000 },
  { text: 'Dördüncü alanı aç', ok: s => s.rooms.filter(r => r.own).length >= 4, pay: 25000 },
  { text: '5.000 itibar, 4 alan ve 4 yıldızla şubeyi devret', ok: () => false, pay: 0 }
];

const EVENTS = {
  kesinti: { name: 'Elektrik kesintisi', bad: 1 },
  rakip: { name: 'Rakip kampanyası', bad: 1 },
  denetim: { name: 'Belediye denetimi', bad: 1 },
  hat: { name: 'İnternet arızası', bad: 1 },
  sicak: { name: 'Sıcak dalgası', bad: 1 },
  tatil: { name: 'Okul tatili' },
  yayin: { name: 'Mahalle konuşuyor' }
};

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const r5 = v => Math.max(5, Math.round(v / 5) * 5);
function rnd(s) { // mulberry32: kayıt aynı tohumla kaldığı yerden sürer
  s.seed = (s.seed + 0x6D2B79F5) >>> 0;
  let t = s.seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const range = (s, a, b) => a + (b - a) * rnd(s);
const pick = (s, arr) => arr[Math.floor(rnd(s) * arr.length)];
function weighted(s, list, w) {
  let sum = 0;
  for (const x of list) sum += w(x);
  let r = rnd(s) * sum;
  for (const x of list) { r -= w(x); if (r < 0) return x; }
  return list[list.length - 1];
}

const newDay = () => ({ fee: 0, food: 0, tip: 0, other: 0, stock: 0, gear: 0, refund: 0, fine: 0, visits: 0, full: 0, costly: 0, weak: 0, missing: 0, sat: 0 });

// ---- Yerleşim. Oda düzlemi: x sağa, y öne. dir: koltuğun masaya göre yönü (0 ön, 1 sol, 2 arka, 3 sağ).
const COLX = 2.3, ROWY = 2.7, WALL = 2.7, DW = 1.5, DD = 1.45, AISLE = 0.85;
const dims = r => ({ w: ROOMS[r].cols * COLX + 1.1 + (r === 0 ? 2 : 0), d: ROOMS[r].rows * ROWY + 1.3 });
const spot = (r, slot) => { const c = ROOMS[r].cols; return { x: r2(1 + (slot % c) * COLX), y: r2(0.7 + Math.floor(slot / c) * ROWY), dir: 0 }; };
const r2 = v => Math.round(v * 100) / 100;
const deskBox = p => p.dir % 2 ? { x: p.x, y: p.y, w: DD, h: DW } : { x: p.x, y: p.y, w: DW, h: DD };
const decorBox = p => { const D = DECOR[p.k], turn = p.dir && D.at !== 'duvar'; return { x: p.x, y: p.y, w: turn ? D.h : D.w, h: turn ? D.w : D.h }; };
// Masanın kendi içindeki bir noktanın odadaki yeri.
const deskPoint = (p, lx, ly) => p.dir === 1 ? [p.x + DD - ly, p.y + lx] : p.dir === 2 ? [p.x + DW - lx, p.y + DD - ly] : p.dir === 3 ? [p.x + ly, p.y + DW - lx] : [p.x + lx, p.y + ly];
const meet = (a, b) => a.x < b.x + b.w - 1e-6 && b.x < a.x + a.w - 1e-6 && a.y < b.y + b.h - 1e-6 && b.y < a.y + a.h - 1e-6;
function fixtures(room) {
  const { w, d } = dims(room), l = [{ x: 0, y: d - 1.25, w: 0.95, h: 1.25, why: 'Kapının önü açık kalmalı' }];
  if (room === 0) l.push({ x: w - 1.75, y: 0, w: 1.75, h: 3.75, why: 'Burada kasa var' });
  if (room === 6) l.push({ x: w - 0.65, y: 0, w: 0.65, h: 4.8, why: 'Burası klimaların yeri' });
  return l;
}
// Duvardaki sabitler; y burada yerden yüksekliktir. dir 0 arka duvar, 1 sol duvar.
function wallFixtures(room, dir) {
  const { w, d } = dims(room);
  if (dir) return [{ x: d - 1.3, y: 0, w: 1.3, h: WALL, why: 'Burada kapı var' }, { x: 0, y: 1.72, w: 4.7, h: 1, why: 'Yukarısı klimaların yeri' }];
  if (room === 0) return [{ x: w * 0.46 - 2.5, y: 0.9, w: 5, h: 1.8, why: 'Burada tabela var' }];
  if (room === 3 || room === 5) return [{ x: 0.5, y: 0.3, w: w - 1, h: 1.95, why: 'Burada pencere var' }];
  if (room === 4) return [{ x: 0.7, y: 0.8, w: w * 0.45 - 0.6, h: 1.4, why: 'Burada pencere var' }];
  return [];
}
// Eşya buraya sığar mı? Sığmazsa nedenini, sığarsa boş metin döndürür. p.k varsa süs, yoksa masa.
function blocked(s, room, p, skip = 0) {
  const { w, d } = dims(room), D = p.k && DECOR[p.k], b = D ? decorBox(p) : deskBox(p), out = 'Odanın dışına taşıyor';
  if (D && D.at === 'duvar') {
    if (room === 6) return 'Çatıda duvar yok';
    if (b.x < 0.1 || b.x + b.w > (p.dir ? d : w) - 0.05 || b.y < 0.15 || b.y + b.h > 2.42) return 'Duvarın dışına taşıyor';
    const f = wallFixtures(room, p.dir).find(q => meet(b, q)); if (f) return f.why;
    return s.decor.some(q => q.id !== skip && q.room === room && q.dir === p.dir && DECOR[q.k].at === 'duvar' && meet(b, decorBox(q))) ? 'Orada başka bir süs var' : '';
  }
  if (b.x < 0.04 || b.y < 0.04 || b.x + b.w > w - 0.04 || b.y + b.h > d - 0.04) return out;
  if (D && D.at === 'hali') return '';
  const f = fixtures(room).find(q => meet(b, q)); if (f) return f.why;
  if (b.y + b.h > d - AISLE) return 'Ön taraf yürüme yolu';
  if (s.desks.some(q => q.id !== skip && q.room === room && meet(b, deskBox(q)))) return 'Orada masa var';
  if (s.decor.some(q => q.id !== skip && q.room === room && DECOR[q.k].at === 'yer' && meet(b, decorBox(q)))) return 'Orada süs var';
  return '';
}
// Boş masa numaralarının kurulacağı yerler. Hazır yeri tutulmuşsa odada ilk uygun boşluk.
let placeKey = '', placeMap = null;
function places(s, room) {
  const near = q => q.room === room ? [q.k || q.slot, q.x, q.y, q.dir].join() : '', key = room + '|' + s.desks.map(near).join(';') + '|' + s.decor.map(near).join(';');
  if (key === placeKey) return placeMap;
  const map = new Map(), sim = { desks: s.desks.filter(d => d.room === room), decor: s.decor }, { w, d } = dims(room);
  const put = (i, p) => { map.set(i, p); sim.desks = [...sim.desks, { id: -1 - i, room, slot: i, ...p }]; };
  const free = []; for (let i = 0; i < slots(room); i++) if (!sim.desks.some(q => q.slot === i)) free.push(i);
  const left = free.filter(i => { const p = spot(room, i); if (blocked(sim, room, p)) return true; put(i, p); return false; });
  scan: for (const i of left) {
    for (let y = 0.2; y < d; y += 0.25) for (let x = 0.2; x < w; x += 0.25) for (const dir of [0, 3]) { const p = { x: r2(x), y: r2(y), dir }; if (!blocked(sim, room, p)) { put(i, p); continue scan; } }
    break;
  }
  placeKey = key; placeMap = map; return map;
}
function decorPlace(s, room, k) {
  const D = DECOR[k], { w, d } = dims(room);
  if (D.at === 'duvar') { for (const dir of [0, 1]) for (const z of [1.1, 0.6, 0.35]) for (let x = 0.3; x < Math.max(w, d); x += 0.2) { const p = { k, x: r2(x), y: z, dir }; if (!blocked(s, room, p)) return p; } return null; }
  if (D.at === 'hali') return { k, x: r2((w - D.w) / 2), y: r2(Math.min(d - D.h - 0.1, d / 2)), dir: 0 };
  // Duvar dibini sever, öbür süslerden uzak durur, ileride kurulacak masaların yerini boş bırakır.
  const others = s.decor.filter(q => q.room === room && DECOR[q.k].at === 'yer').map(decorBox), later = [...places(s, room).values()].map(deskBox); let best = null, top = -Infinity;
  for (const dir of [0, 1]) for (let y = 0.1; y < d; y += 0.2) for (let x = 0.1; x < w; x += 0.2) {
    const p = { k, x: r2(x), y: r2(y), dir }; if (blocked(s, room, p)) continue;
    const b = decorBox(p), far = Math.min(3, ...others.map(q => Math.hypot(q.x + q.w / 2 - b.x - b.w / 2, q.y + q.h / 2 - b.y - b.h / 2)));
    const v = far - Math.min(b.x, b.y, w - b.x - b.w) * 1.5 - (later.some(q => meet(q, b)) ? 9 : 0) - dir * 0.1; if (v > top + 1e-9) { top = v; best = p; }
  }
  return best;
}
// Farklı süsler puan toplar; aynısından ikinci tane yalnız görüntüdür.
const charm = (s, room) => Math.min(CHARM_MAX, [...new Set(s.decor.filter(q => q.room === room).map(q => q.k))].reduce((a, k) => a + DECOR[k].puan, 0));

// Kir %5'i geçince yerde çöp olarak görünür. Çöpün payı süpürülünce kirden düşer.
const junkWant = dirt => dirt < 5 ? 0 : 1 + Math.floor((dirt - 5) / 3.5);
function junkSpot(s, room) {
  const { w, d } = dims(room), list = s.desks.filter(q => q.room === room), solid = [...list.map(deskBox), ...s.decor.filter(q => q.room === room && DECOR[q.k].at === 'yer').map(decorBox), ...fixtures(room)];
  let p = { x: 1.5, y: d - 0.5 };
  for (let i = 0; i < 14; i++) {
    const b = list.length && i < 10 ? deskBox(pick(s, list)) : null;
    if (!b) p = { x: range(s, 0.4, w - 0.4), y: range(s, 0.4, d - 0.4) };
    else if (rnd(s) < 0.5) p = { x: b.x + b.w + range(s, 0.2, 0.5), y: b.y + range(s, 0, b.h) };
    else p = { x: b.x + range(s, 0, b.w), y: b.y + b.h + range(s, 0.2, 0.5) };
    if (p.x > 0.25 && p.y > 0.25 && p.x < w - 0.25 && p.y < d - 0.25 && !solid.some(q => meet({ x: p.x - 0.15, y: p.y - 0.15, w: 0.3, h: 0.3 }, q))) break;
  }
  return { x: r2(clamp(p.x, 0.2, w - 0.2)), y: r2(clamp(p.y, 0.2, d - 0.2)) };
}
function syncJunk(s, room, drop) {
  const R = s.rooms[room], n = junkWant(R.dirt);
  while (R.junk.length < n) R.junk.push({ id: s.nextId++, k: Math.floor(rnd(s) * JUNK.length), ...junkSpot(s, room) });
  if (drop && R.junk.length > n) R.junk.length = n;
}
// Taşınan eşyanın altında kalan çöp görünmez olmasın.
function clearUnder(s, room, b) { for (const j of s.rooms[room].junk) if (meet({ x: j.x - 0.1, y: j.y - 0.1, w: 0.2, h: 0.2 }, b)) Object.assign(j, junkSpot(s, room)); }

const newDesk = (s, room, slot, level = 0, at = spot(room, slot)) => ({ id: s.nextId++, room, slot, x: at.x, y: at.y, dir: at.dir, parts: Array(7).fill(level), wear: 0, st: 'ok', fix: 0, off: false, cust: 0 });

function fresh(opt = {}) {
  const brand = opt.brand || { points: 0, perks: { sermaye: 0, indirim: 0, verim: 0, dayanik: 0 }, branches: [], runs: 0 };
  const s = {
    v: 1, seed: (opt.seed ?? Math.floor(Math.random() * 4294967296)) >>> 0, nextId: 1,
    money: 2500 + brand.perks.sermaye * 2500, debt: 0, rep: 20, sats: [], day: 1, min: OPEN, out: 23,
    rooms: ROOMS.map((r, i) => ({ own: i === 0, shut: false, dirt: 0, temp: 22, ac: 0, rate: 100, junk: [], wall: -1, floor: -1 })),
    desks: [], decor: [], cust: [], stock: {}, price: {}, known: {}, // known: 0 kapalı, 1 tanıtıldı, 2 sipariş edildi
    incoming: [], auto: false,
    cap: 2000, capN: 0, fuse: false, fuseT: 0, guard: false, guardOwn: false, net: 0, night: false,
    staff: { temizlik: 0, servis: 0, teknik: 0 }, upg: { tabela: 0, yalitim: 0, depo: 0, jenerator: 0 }, waiterT: 0,
    power: 0, wages: 0, event: null, plan: null, lastEv: '', tour: null, tourDay: 0,
    job: 0, jobOn: false, defer: 0, deferDay: 0, goal: 0, lastArr: 0, today: newDay(), nets: [],
    stat: { served: 0, upgraded: 0, tours: 0, vips: 0, visits: 0, earned: 0, trips: 0, fixed: 0, minutes: 0, swept: 0 },
    log: [], report: null, brand
  };
  for (const f of FOOD) { s.stock[f.id] = 0; s.price[f.id] = f.sell; s.known[f.id] = f.rep ? 0 : 2; }
  s.stock.su = 10; s.stock.kola = 6; s.stock.tost = 5;
  s.desks.push(newDesk(s, 0, 0));
  say(s, 'Kepenk açıldı. İlk müşteri yolda.', 'info');
  return s;
}

// Görüntü katmanı olayları buradan dinler (ses, uçan para). Kayda girmez.
let listener = null;
const emit = (kind, data) => { if (listener) listener(kind, data); };
function say(s, text, kind = 'info') {
  s.log.push({ d: s.day, m: s.min, text, kind });
  if (s.log.length > 80) s.log.splice(0, s.log.length - 80);
  emit('log', { text, kind });
}
function earn(s, n, bucket) { s.money += n; s.today[bucket] += n; s.stat.earned += n; }
function spend(s, n, bucket) { s.money -= n; s.today[bucket] += n; }

const score = d => { let v = 0; for (let i = 0; i < 7; i++) v += WEIGHT[i] * d.parts[i]; return v / 100; };
function baseFee(parts) {
  let v = 0;
  for (let i = 0; i < 7; i++) v += WEIGHT[i] * parts[i];
  const p = v / 100 * 9 / 14, k = Math.min(8, Math.floor(p));
  return FEES[k] + (FEES[k + 1] - FEES[k]) * (p - k);
}
// Yıldız ücreti belirler: 4 yıldızda tam, 1 yıldızda yarıya yakın.
const fame = s => s.sats.length < 3 ? 1 : 0.4 + 0.15 * stars(s);
const suggested = (s, room, parts) => baseFee(parts) * fame(s) * (1 + 0.03 * s.upg.tabela) * (ROOMS[room].vip ? 1.3 : 1) * (1 + 0.06 * s.brand.perks.verim);
const fee = (s, d, parts = d.parts) => r5(suggested(s, d.room, parts) * s.rooms[d.room].rate / 100);
const gear = (s, type, level) => Math.round(PRICE[type][level] * (1 - 0.04 * s.brand.perks.indirim));
const setPrice = (s, level) => TYPES.reduce((a, _, i) => a + gear(s, i, level), 0);
const upgradeCost = (s, d, type, level) => Math.max(0, gear(s, type, level) - Math.round(PRICE[type][d.parts[type]] * TRADE * (1 - 0.04 * s.brand.perks.indirim)));
const resale = (s, d) => Math.round(d.parts.reduce((a, l, i) => a + gear(s, i, l), 0) * (0.65 - 0.4 * d.wear / 100));
const slots = room => ROOMS[room].cols * ROOMS[room].rows;
const stars = s => { const a = s.sats; return a.length < 3 ? 3 : clamp((a.reduce((x, y) => x + y, 0) / a.length - 25) / 14.5, 1, 5); };
const staffCount = s => s.staff.temizlik + s.staff.servis + s.staff.teknik;
// Gece ücreti kafeyle büyür: 100 TL ile her masanın 2.4 saatlik kazancı.
const nightCost = s => r5(100 + s.desks.reduce((a, d) => a + (d.off ? 0 : fee(s, d)), 0) * 2.4);
const late = s => s.min >= CLOSE; // gece vardiyası: müşteri az, yıpranma ve kir fazla
const wagesPerDay = s => Object.keys(STAFF).reduce((a, k) => a + STAFF[k].wage * s.staff[k], 0) + (s.night ? nightCost(s) : 0);
const rentPerDay = s => s.rooms.reduce((a, r, i) => a + (r.own && !r.shut ? ROOMS[i].rent : 0), 0);
const closeAt = s => s.night ? CLOSE_NIGHT : CLOSE;
const capacity = s => s.cap;
const capCost = s => 4000 + 1000 * s.capN;
const acCost = 1500, GUARD_COST = 1500;
const stockCap = s => 20 * 2 ** s.upg.depo;
const saving = s => s.money < 300;
const outage = s => !!(s.event && s.event.k === 'kesinti' && s.event.on && !s.event.safe);
const powered = s => !s.fuse && !outage(s);
const usable = (s, d) => d.st === 'ok' && !d.off && !s.rooms[d.room].shut;
const seated = (s, d) => d.cust && s.cust.some(c => c.id === d.cust && c.st === 'sit');
function roomWatts(s, room) {
  let w = 0;
  for (const d of s.desks) if (d.room === room && usable(s, d)) w += d.cust ? WATTS[d.parts[0]] : (saving(s) ? 0 : 15);
  return w + s.rooms[room].ac * 250;
}
function load(s) {
  let w = 150;
  for (let i = 0; i < ROOMS.length; i++) if (s.rooms[i].own && !s.rooms[i].shut) w += roomWatts(s, i);
  return w;
}
const busy = (s, room = -1) => s.cust.reduce((a, c) => a + (c.st === 'sit' && (room < 0 || c.room === room) ? 1 : 0), 0);
const netCap = s => NET[s.net].cap * (s.event && s.event.k === 'hat' && s.event.on ? 0.35 : 1);
const netQuality = s => clamp(netCap(s) / Math.max(1, busy(s)), 0, 1);
const foodOpen = (s, f) => s.rep >= f.rep || s.stock[f.id] > 0 || s.incoming.some(i => i.id === f.id);

function conditions(s, c, d) {
  const T = CUST[c.type], R = s.rooms[d.room], sc = score(d);
  const v = {
    perf: clamp(0.6 + (sc - T.min) * 0.08 - Math.max(0, d.wear - 50) / 120, 0, 1),
    price: clamp(1.75 - R.rate / 100, 0, 1),
    clean: clamp(1 - Math.max(0, R.dirt - 8) / 75, 0, 1),
    net: netQuality(s),
    temp: clamp(1 - Math.max(0, R.temp - 25.5) * 0.2 - Math.max(0, 18 - R.temp) * 0.2, 0, 1),
    comfort: clamp(0.4 + (d.parts[5] * 0.7 + d.parts[6] * 0.3) * 0.07 + charm(s, d.room) * 0.02, 0, 1),
    noise: clamp(1.1 - busy(s, d.room) * 0.1 + d.parts[4] * 0.025 + s.upg.yalitim * 0.18 + (ROOMS[d.room].quiet ? 0.3 : 0), 0, 1)
  };
  const w = { perf: 25, price: 15, clean: 15, net: 15, temp: 12, comfort: 10, noise: 8 };
  w[T.likes] *= 1.8;
  let sum = 0, tot = 0;
  for (const k in w) { sum += v[k] * w[k]; tot += w[k]; }
  // Ortalama tek bir ihmali saklamasın: kötü koşul ayrıca can sıkar.
  let bad = 0;
  for (const k of ['clean', 'net', 'temp', 'noise']) bad += Math.max(0, 0.7 - v[k]) * 18;
  return { value: clamp(sum / tot * 100 - bad, 0, 100), parts: v };
}

function demand(s) {
  const h = s.min / 60, ev = s.event && s.event.on ? s.event : null;
  let v = 1.5 + 0.6 * Math.pow(s.rep, 0.38);
  v *= h < 11 ? 0.75 : h < 15 ? 1 : h < 20 ? 1.25 : h < 21 ? 0.95 : 0.6;
  v *= 0.7 + stars(s) * 0.1;
  v *= 1 + 0.08 * s.upg.tabela;
  if (s.rooms[5].own && !s.rooms[5].shut) v *= 1.25;
  if (ev && ev.k === 'rakip') v *= ev.safe ? 0.95 : 0.55;
  if (ev && ev.k === 'tatil') v *= 1.5;
  if (ev && ev.k === 'yayin') v *= 1.4;
  return v;
}

function typeWeight(s, k) {
  const T = CUST[k];
  if (s.rep < T.rep) return 0;
  if (T.night && s.min < CLOSE - 60) return 0;
  if (k === 'vip' && (!s.rooms[3].own || s.rooms[3].shut)) return 0;
  let w = T.w * (T.min > 1.5 ? 1 + s.rep / 1500 : 1);
  if (k === 'ogrenci' && s.event && s.event.on && s.event.k === 'tatil') w *= 2;
  if (k === 'ofisci' && s.min < 840) w *= 1.8;
  return w;
}
const priceLimit = (s, T, nerve) => T.tol * nerve + (stars(s) - 3) * 0.05;
// Odadaki masalara oturabilecek müşterilerin kaçta kaçı bu ücreti kabul eder (0-1). Ücret satırındaki tahmin.
function priceOdds(s, room, rate = s.rooms[room].rate) {
  const desks = s.desks.filter(d => d.room === room && !d.off);
  let yes = 0, all = 0;
  for (const k in CUST) {
    const T = CUST[k], w = typeWeight(s, k), fit = desks.filter(d => score(d) >= T.min);
    if (!w || !fit.length || (k === 'vip' && !ROOMS[room].vip)) continue;
    all += w;
    if (Math.min(...fit.map(d => r5(suggested(s, room, d.parts) * rate / 100))) > T.budget * (1 + s.rep / 6000)) continue;
    yes += w * clamp((priceLimit(s, T, NERVE[1]) - rate / 100) / (T.tol * (NERVE[1] - NERVE[0])), 0, 1);
  }
  return all ? yes / all : 1;
}
// Müşterinin oturabileceği masayı ya da neden oturamadığını döndürür.
function findDesk(s, c) {
  const T = CUST[c.type], budget = T.budget * (1 + s.rep / 6000), tol = priceLimit(s, T, c.nerve);
  let best = null, bestV = -1e9, why = 'weak', full = false;
  const L = load(s);
  for (const d of s.desks) {
    if (!usable(s, d)) continue;
    if (s.tour && d.room === 2) { full = true; continue; }
    if (T.min > score(d) || (c.type === 'vip' && !ROOMS[d.room].vip)) continue;
    const f = fee(s, d);
    if (f > budget || s.rooms[d.room].rate / 100 > tol) { if (why === 'weak') why = 'costly'; continue; }
    if (d.cust || (s.guard && L + WATTS[d.parts[0]] - 15 > s.cap * 0.98)) { full = true; continue; }
    const q = s.rooms[d.room];
    const v = score(d) * 6 - f / budget * 25 - q.dirt * 0.15 - Math.max(0, q.temp - 26) * 4 + c.nerve * 10 * ((d.id * 7 + c.id) % 5) / 5
      + (ROOMS[d.room].quiet && T.likes === 'noise' ? 20 : 0) + (ROOMS[d.room].team && c.group ? 15 : 0);
    if (v > bestV) { bestV = v; best = d; }
  }
  return { desk: best, why: best ? '' : full ? 'full' : why };
}
function seat(s, c, d) {
  const T = CUST[c.type], left = closeAt(s) - s.min - 8;
  c.hours = clamp(Math.round(range(s, T.h[0], T.h[1]) * 2) / 2, 0.5, Math.max(0.5, Math.floor(left / 30) / 2));
  c.st = 'walk'; c.t = 0; c.T = 7; c.room = d.room; c.desk = d.id; d.cust = c.id;
}
function spawn(s, forced) {
  const kinds = Object.keys(CUST).filter(k => typeWeight(s, k) > 0);
  const type = forced || weighted(s, kinds, k => typeWeight(s, k));
  const team = s.rooms[4].own && !s.rooms[4].shut;
  const n = !forced && s.rep > 60 && rnd(s) < (team ? 0.3 : 0.12) ? (rnd(s) < 0.4 ? 3 : 2) : 1;
  let any = false;
  for (let i = 0; i < n; i++) {
    const c = { id: s.nextId++, type, look: Math.floor(rnd(s) * 1000), nerve: range(s, NERVE[0], NERVE[1]), group: n > 1, st: 'queue', t: 0, T: 0, room: 0, desk: 0, hours: 0, left: 0, mood: 0, sum: 0, n: 0, next: 0, order: null, face: 0 };
    s.lastArr = s.min;
    const r = findDesk(s, c);
    if (r.desk) { s.cust.push(c); seat(s, c, r.desk); any = true; }
    else if (r.why === 'full' && s.cust.filter(x => x.st === 'queue').length < 5) { s.cust.push(c); any = true; }
    else s.today[r.why]++;
  }
  if (any) emit('door');
}

function sit(s, c) {
  const d = s.desks.find(x => x.id === c.desk);
  const total = Math.round(fee(s, d) * c.hours);
  c.st = 'sit'; c.left = c.hours * 60; c.t = 0; c.paid = total;
  c.next = Math.round(range(s, 8, 35));
  earn(s, total, 'fee'); s.today.visits++; s.stat.visits++;
  if (c.type === 'vip') s.stat.vips++;
  emit('pay', { desk: d.id, room: d.room, n: total });
}
function leave(s, c, sat) {
  const d = s.desks.find(x => x.id === c.desk);
  if (d && d.cust === c.id) d.cust = 0;
  c.st = 'leave'; c.t = 0; c.T = 7; c.order = null; c.sat = Math.round(sat);
  s.sats.push(Math.round(sat)); if (s.sats.length > 40) s.sats.shift();
  s.today.sat += sat;
  const roof = d && ROOMS[d.room].roof ? 1.25 : 1;
  const g = sat >= 55 ? (sat - 55) / 14 * CUST[c.type].gain * roof : (sat - 55) / 9;
  s.rep = Math.max(0, s.rep + g);
}
const satisfaction = (s, c) => clamp((c.n ? c.sum / c.n : 70) + clamp(c.mood, -40, 12), 0, 100);

function sellFood(s, c, tip) {
  const o = c.order; if (!o) return false;
  c.order = null; c.next = Math.round(range(s, 40, 95) / CUST[c.type].eat);
  if (s.stock[o.id] < 1) { missing(s, c, o.id); return false; }
  s.stock[o.id]--;
  const p = s.price[o.id]; earn(s, p, 'food');
  if (tip) earn(s, tip, 'tip');
  emit('food', { room: c.room, desk: c.desk, n: p + tip });
  return true;
}
function missing(s, c, id) {
  c.mood -= 8; s.today.missing++;
  const f = FOOD.find(x => x.id === id);
  if (s.missT !== s.day * 100 + id.length + Math.floor(s.min / 120)) { s.missT = s.day * 100 + id.length + Math.floor(s.min / 120); say(s, f.name + ' bitti, müşteri eli boş döndü.', 'bad'); }
}

function breakDesk(s, d) {
  d.st = 'broken'; d.fix = 0;
  const c = s.cust.find(x => x.id === d.cust);
  if (c && c.st === 'sit') {
    const back = Math.min(s.money, Math.round((c.paid || 0) * c.left / (c.hours * 60)));
    spend(s, Math.max(0, back), 'refund'); c.mood -= 15; leave(s, c, satisfaction(s, c));
  }
  say(s, `${ROOMS[d.room].name} ${d.slot + 1}. masa arızalandı.`, 'bad'); emit('break');
}

function stepCustomers(s) {
  const on = powered(s);
  for (const c of s.cust) {
    c.t++;
    if (c.st === 'queue') {
      if (c.t % 5 === 0) { const r = findDesk(s, c); if (r.desk) seat(s, c, r.desk); }
      if (c.st === 'queue' && c.t > 45) { s.today.full++; c.st = 'leave'; c.t = 0; c.T = 7; c.quiet = true; }
      continue;
    }
    if (c.st === 'walk') {
      if (c.t < c.T) continue;
      const d = s.desks.find(x => x.id === c.desk);
      if (!d || !usable(s, d)) { if (d) d.cust = 0; c.st = 'queue'; c.t = 0; c.room = 0; continue; }
      if (on) sit(s, c); else c.t = c.T - 1;
      continue;
    }
    if (c.st !== 'sit') continue;
    const d = s.desks.find(x => x.id === c.desk);
    if (!on) { c.mood -= 0.35; if (c.mood < -32) { c.mood = -32; leave(s, c, satisfaction(s, c)); } continue; }
    c.left--;
    if (c.t % 10 === 1) { const q = conditions(s, c, d); c.sum += q.value; c.n++; c.face = q.value + c.mood; }
    if (s.rooms[c.room].temp > 29 && c.t % 3 === 0) c.left--;
    d.wear = Math.min(100, d.wear + (late(s) ? 0.06 : 0.03) * (1 - 0.035 * d.parts[0]) * (1 - 0.1 * s.brand.perks.dayanik));
    if (d.wear > 55 && s.day > 1 && rnd(s) < (d.wear - 55) / 45 * 0.0018 && s.desks.filter(x => usable(s, x)).length > 1) { breakDesk(s, d); continue; }
    if (c.order) {
      c.order.t++;
      if (c.order.t >= 26) { c.mood -= 2; sellFood(s, c, 0); }
    } else if (--c.next <= 0 && c.left > 12) {
      const T = CUST[c.type], open = FOOD.filter(f => s.stock[f.id] > 0 || s.known[f.id] > 1);
      const f = weighted(s, open, x => x.w * (T.eat > 1.2 && x.id === 'enerji' ? 2 : 1));
      c.next = Math.round(range(s, 35, 80) / T.eat);
      if (rnd(s) > 1.9 - 0.9 * s.price[f.id] / f.sell) c.mood -= 1;
      else if (s.stock[f.id] < 1) missing(s, c, f.id);
      else { c.order = { id: f.id, t: 0 }; emit('order'); }
    }
    if (c.left <= 0) leave(s, c, satisfaction(s, c));
  }
  s.cust = s.cust.filter(c => !(c.st === 'leave' && c.t >= c.T));
}

function stepStaff(s) {
  if (s.staff.servis && powered(s)) {
    s.waiterT += s.staff.servis / 4;
    while (s.waiterT >= 1) {
      s.waiterT--;
      let best = null;
      for (const c of s.cust) if (c.order && c.order.t > 2 && (!best || c.order.t > best.order.t)) best = c;
      if (!best) break;
      best.mood += 2; sellFood(s, best, 0);
    }
    if (s.waiterT > 1) s.waiterT = 1;
    if (s.auto && s.min % 20 === 0) for (const f of FOOD) {
      const have = s.stock[f.id] + coming(s, f.id), cap = stockCap(s), n = cap - have;
      if (s.rep >= f.rep && have < cap * 0.4 && s.money - n * f.buy > 800) order(s, f.id, n);
    }
  }
  let clean = s.staff.temizlik * 0.16;
  while (clean > 0) {
    let r = null;
    for (const x of s.rooms) if (x.own && x.dirt > 3 && (!r || x.dirt > r.dirt)) r = x;
    if (!r) break;
    r.dirt = Math.max(0, r.dirt - 0.16); clean -= 0.16;
  }
  let hands = s.staff.teknik;
  for (const d of s.desks) {
    if (d.st === 'fixing') { d.fix--; if (d.fix <= 0) fixed(s, d); }
  }
  for (const d of s.desks) {
    if (hands <= 0) break;
    if (d.auto && d.st === 'fixing') { hands--; continue; }
    if (d.st === 'broken' || (d.st === 'ok' && !d.cust && d.wear > 45)) { startFix(s, d, d.st === 'broken' ? 30 : 15); d.auto = true; hands--; }
  }
}
const startFix = (s, d, t) => { d.was = d.st; d.st = 'fixing'; d.fix = t; d.fixT = t; d.auto = false; };
function fixed(s, d) { d.st = 'ok'; d.fix = 0; d.wear = 0; d.auto = false; s.stat.fixed++; }

function stepRooms(s) {
  const L = load(s), on = powered(s);
  s.power += on ? L / 1000 / 60 * 12 * (saving(s) ? 0.5 : 1) : 0;
  s.wages += wagesPerDay(s) / (closeAt(s) - OPEN);
  for (let i = 0; i < ROOMS.length; i++) {
    const R = s.rooms[i], D = ROOMS[i]; if (!R.own) continue;
    const b = busy(s, i), k = D.cool ? 0.15 : D.roof ? 0.8 : 0.4;
    R.dirt = Math.min(100, R.dirt + b * (late(s) ? 0.022 : 0.011) * (60 / Math.max(40, D.m2)) ** 0.5);
    syncJunk(s, i, s.staff.temizlik > 0);
    const heat = on ? (roomWatts(s, i) - R.ac * 250) / (D.m2 * 7) + b * 0.15 : 0;
    const want = Math.max(20, 21 + (s.out - 21) * k + heat - (on ? R.ac * 4 : 0));
    R.temp += (want - R.temp) * 0.02;
  }
  if (on && L > s.cap && rnd(s) < Math.min(0.2, (L / s.cap - 1) * 0.8 + 0.01)) {
    s.fuse = true; s.fuseT = 0; s.stat.trips++;
    say(s, `Sigorta attı: ${Math.round(L)} W çektin, tesisat ${s.cap} W taşıyor.`, 'bad'); emit('trip');
  }
  if (s.fuse && ++s.fuseT >= 60) {
    const n = Math.min(150, Math.max(0, s.money)); spend(s, n, 'fine'); s.fuse = false; s.guard = s.guardOwn;
    say(s, `Komşu elektrikçi sigortayı kaldırdı (${n} TL).`, 'info');
  }
}

function stepEvents(s) {
  const e = s.event;
  if (!e) {
    if (s.plan && s.min >= s.plan.m) {
      const k = s.plan.k; s.plan = null;
      if (!EVENTS[k].bad || (s.debt <= 0 && s.money >= 300)) begin(s, k);
    }
    return;
  }
  if (--e.t > 0) return;
  if (!e.on) {
    if (e.k === 'denetim') { inspect(s); s.event = null; return; }
    e.on = true; e.t = Math.round(range(s, 50, 90));
    if (s.upg.jenerator && !e.safe) { e.safe = true; say(s, 'Mahalle karardı, jeneratör devrede.', 'good'); }
    else if (e.safe) say(s, 'Mahalle karardı, kiralık jeneratör çalışıyor.', 'good');
    else { say(s, 'Elektrik kesildi. Müşteriler ekrana bakıp bekliyor.', 'bad'); emit('trip'); }
    return;
  }
  const end = { kesinti: 'Elektrik geldi.', rakip: 'Rakibin kampanyası bitti.', hat: 'İnternet hattı düzeldi.', sicak: 'Hava serinledi.', tatil: 'Okul tatili bitti.', yayin: 'Mahallenin ilgisi normale döndü.' };
  if (e.k === 'sicak') s.out = Math.min(s.out, 25);
  say(s, end[e.k], 'info'); s.event = null;
}
function begin(s, k) {
  s.lastEv = k;
  const day = closeAt(s) - s.min;
  const e = { k, on: true, t: day, safe: false };
  if (k === 'kesinti') { e.on = false; e.t = 45; say(s, 'Dağıtım şirketi haber verdi: 45 dakika sonra elektrik kesilecek.', 'warn'); }
  if (k === 'denetim') { e.on = false; e.t = 120; say(s, 'Belediye 2 saat sonra denetime geliyor. Yerleri süpür, yükü ve sıcaklığı düşür.', 'warn'); }
  if (k === 'rakip') say(s, 'Karşı sokaktaki kafe bugün yarı fiyatına. Müşteri azalacak.', 'warn');
  if (k === 'hat') { e.t = s.staff.teknik ? 90 : 180; say(s, 'İnternet hattı arızalı, bağlantı yavaşladı.', 'warn'); }
  if (k === 'sicak') { s.out = 34; say(s, 'Sıcak dalgası geldi: dışarısı 34 °C.', 'warn'); }
  if (k === 'tatil') say(s, 'Okullar bugün tatil. Öğrenciler kapıda.', 'good');
  if (k === 'yayin') say(s, 'Bir video kafeni övdü. Bugün daha çok müşteri gelecek.', 'good');
  s.event = e; emit(EVENTS[k].bad ? 'warn' : 'good');
}
function inspectChecks(s) {
  const own = s.rooms.filter(r => r.own && !r.shut);
  return [
    { text: 'Her odada kir %40 altında', ok: own.every(r => r.dirt < 40) },
    { text: 'Elektrik yükü sınırın altında', ok: load(s) <= s.cap && !s.fuse },
    { text: 'Odalar 30 °C altında', ok: own.every(r => r.temp < 30) }
  ];
}
function inspect(s) {
  const bad = inspectChecks(s).filter(c => !c.ok).length;
  if (!bad) { s.rep += 25 + s.rep * 0.01; say(s, 'Denetim temiz geçti, itibarın arttı.', 'good'); emit('good'); return; }
  const fine = Math.min(Math.max(0, s.money), bad * 200 * s.rooms.filter(r => r.own).length);
  spend(s, fine, 'fine'); s.rep = Math.max(0, s.rep - 8 * bad);
  say(s, `Denetimde ${bad} eksik çıktı, ${fine} TL ceza yazıldı.`, 'bad'); emit('break');
}

function stepTour(s) {
  const t = s.tour; if (!t) return;
  const desks = s.desks.filter(d => d.room === 2 && usable(s, d));
  if (t.st === 'wait') {
    if (desks.some(d => d.cust)) return;
    if (desks.length < 8) { s.money += t.cost; s.today.gear -= t.cost; s.tour = null; s.tourDay = 0; say(s, 'Alt katta 8 çalışan masa kalmadı. Turnuva iptal, para iade edildi.', 'bad'); return; }
    t.st = 'on'; t.n = desks.length; t.t = 180; say(s, `${t.n} oyunculu turnuva başladı.`, 'good'); return;
  }
  if (!powered(s)) return;
  if (--t.t <= 0) endTour(s);
}
function endTour(s) {
  const t = s.tour, desks = s.desks.filter(d => d.room === 2);
  const avg = desks.reduce((a, d) => a + score(d), 0) / desks.length, f = desks.reduce((a, d) => a + fee(s, d), 0) / desks.length;
  const pay = r5(t.n * f * 4.5 + Math.min(20000, s.rep * 2) + avg * 400), rep = Math.round(30 + avg * 8 + t.n * 2);
  earn(s, pay, 'other'); s.rep += rep; s.stat.tours++; s.tour = null;
  for (const d of desks) d.wear = Math.min(100, d.wear + 6);
  s.rooms[2].dirt = Math.min(100, s.rooms[2].dirt + 25);
  say(s, `Turnuva bitti: ${pay.toLocaleString('tr-TR')} TL gelir, +${rep} itibar.`, 'good'); emit('goal');
}

function endDay(s) {
  if (s.tour) { if (s.tour.st === 'on') endTour(s); else { s.money += s.tour.cost; s.today.gear -= s.tour.cost; s.tour = null; s.tourDay = 0; } }
  for (const c of s.cust) if (c.st === 'sit') leave(s, c, satisfaction(s, c));
  for (const d of s.desks) d.cust = 0;
  s.cust = [];
  const t = s.today;
  const branch = s.brand.branches.reduce((a, b) => a + b.income, 0);
  if (branch) earn(s, branch, 'other');
  const bills = { rent: s.day > 3 ? rentPerDay(s) : 0, power: Math.round(s.power), wages: Math.round(s.wages), net: NET[s.net].day };
  const due = bills.rent + bills.power + bills.wages + bills.net;
  const deferred = s.defer > 0;
  const paid = deferred ? 0 : Math.min(Math.max(0, s.money), due);
  s.money -= paid; s.debt += due - paid;
  if (s.defer > 0) s.defer--;
  const income = t.fee + t.food + t.tip + t.other;
  const net = income - due - t.stock - t.refund - t.fine;
  let debtPaid = 0;
  if (s.debt > 0 && net > 0 && !deferred) { debtPaid = Math.min(s.debt, Math.floor(net * 0.2), Math.max(0, s.money)); s.debt -= debtPaid; s.money -= debtPaid; }
  s.nets.push(net); if (s.nets.length > 5) s.nets.shift();
  s.report = { day: s.day, ...t, bills, due, deferred, paid, debtPaid, net, income, branch, money: s.money, debt: s.debt, sat: t.visits ? Math.round(t.sat / t.visits) : 0 };
  if (due > paid && !deferred) say(s, `Faturanın ${due - paid} TL'si borca yazıldı. Faiz işlemez.`, 'bad');
  say(s, `${s.day}. gün kapandı. Net ${net.toLocaleString('tr-TR')} TL.`, net >= 0 ? 'good' : 'bad');
  s.day++; s.min = OPEN; s.lastArr = OPEN; s.power = 0; s.wages = 0; s.today = newDay();
  s.fuse = false; s.event = null; s.plan = null;
  s.out = Math.round(clamp(23 + Math.sin(s.day / 5) * 5 + range(s, -3, 3), 14, 32));
  const chance = s.day <= 3 ? 0.35 : 0.6;
  if (rnd(s) < chance) {
    const list = Object.keys(EVENTS).filter(k => k !== s.lastEv && (s.day > 2 || !EVENTS[k].bad));
    s.plan = { k: pick(s, list), m: OPEN + Math.round(range(s, 40, 380)) };
  }
  if (!s.desks.some(d => usable(s, d))) rescue(s);
  emit('day', s.report);
}
// Çalışan masa kalmazsa oyun kilitlenmesin.
function rescue(s) {
  const d = s.desks.find(x => x.st !== 'ok' && !x.off && !s.rooms[x.room].shut);
  if (d) { fixed(s, d); say(s, 'Mahallenin tamircisi bir masayı ücretsiz ayağa kaldırdı.', 'good'); return; }
  const x = s.desks[0];
  if (x) { s.rooms[x.room].shut = false; x.off = false; if (x.st !== 'ok') fixed(s, x); say(s, 'Kafe tamamen kapalıydı, bir masa yeniden açıldı.', 'info'); }
}

function step(s) {
  s.min++; s.stat.minutes++;
  if (s.job > 0) s.job--;
  for (const i of s.incoming) if (--i.t <= 0) { s.stock[i.id] += i.n; say(s, `Toptancı geldi: ${i.n} ${FOOD.find(f => f.id === i.id).name}.`, 'info'); }
  s.incoming = s.incoming.filter(i => i.t > 0);
  stepEvents(s); stepRooms(s); stepStaff(s); stepTour(s);
  if (s.min < closeAt(s) - 45 && !outage(s)) {
    let l = demand(s) / 60;
    if (rnd(s) < l) spawn(s);
    if (l > 1 && rnd(s) < l - 1) spawn(s);
    // İlk gün boş masa uzun süre boş kalmasın: açılış nakdi buna dayanıyor.
    if (s.day === 1 && s.min - s.lastArr > (s.stat.visits ? 14 : 2) && s.desks.some(d => usable(s, d) && !d.cust) && !s.cust.some(c => c.st === 'queue')) spawn(s, 'ogrenci');
  }
  for (const f of FOOD) if (!s.known[f.id] && s.rep >= f.rep) {
    s.known[f.id] = 1; s.stock[f.id] += 5; emit('good');
    say(s, `Büfeye yeni ürün geldi: ${f.name}. İlk 5 tanesi toptancıdan hediye.`, 'good');
  }
  stepCustomers(s);
  if (s.min % 60 === 0 && !s.desks.some(d => usable(s, d)) && !s.desks.some(d => d.st === 'fixing')) rescue(s);
  while (s.goal < GOALS.length && GOALS[s.goal].ok(s)) {
    const g = GOALS[s.goal++]; earn(s, g.pay, 'other');
    say(s, `Hedef tamam: ${g.text}. +${g.pay.toLocaleString('tr-TR')} TL`, 'good'); emit('goal');
  }
  if (s.min >= closeAt(s)) endDay(s);
}

// ---- Oyuncu işlemleri. Başarısızsa nedenini, başarılıysa boş metin döndürür.
const NO_MONEY = 'Paran yetmiyor';
const coming = (s, id) => s.incoming.reduce((a, i) => a + (i.id === id ? i.n : 0), 0);
function order(s, id, n) {
  const f = FOOD.find(x => x.id === id);
  if (!Number.isInteger(n)) return 'Geçersiz miktar';
  if (!f || s.rep < f.rep) return 'Bu ürün için itibarın yetmiyor';
  n = Math.min(n, stockCap(s) - s.stock[id] - coming(s, id));
  if (n <= 0) return 'Depo dolu';
  const cost = Math.round(n * f.buy * (n >= 20 ? 0.9 : 1));
  if (s.money < cost) return NO_MONEY;
  spend(s, cost, 'stock'); s.known[id] = 2; s.incoming.push({ id, n, t: 30 });
  return '';
}
const act = {
  buySet(s, room, slot, level, at) {
    if (!s.rooms[room]?.own || s.rooms[room].shut) return 'Bu alan kapalı';
    if (!(slot >= 0 && slot < slots(room)) || s.desks.some(d => d.room === room && d.slot === slot)) return 'Bu yer dolu';
    if (!(level >= 0 && level < 15)) return 'Böyle bir set yok';
    at = at || places(s, room).get(slot); if (!at) return 'Masaya yer kalmadı. Yerleşimden süs ya da masa kaydır.';
    const no = blocked(s, room, at); if (no) return no;
    const cost = setPrice(s, level); if (s.money < cost) return NO_MONEY;
    spend(s, cost, 'gear'); s.desks.push(newDesk(s, room, slot, level, at)); clearUnder(s, room, deskBox(at));
    say(s, `${ROOMS[room].name} ${slot + 1}. masa kuruldu.`, 'good'); return '';
  },
  upgrade(s, id, type, level) {
    const d = s.desks.find(x => x.id === id); if (!d) return 'Masa bulunamadı';
    if (!(level > d.parts[type] && level < 15)) return 'Bu parça zaten takılı';
    const cost = upgradeCost(s, d, type, level); if (s.money < cost) return NO_MONEY;
    spend(s, cost, 'gear'); d.parts[type] = level; s.stat.upgraded++; return '';
  },
  upgradeRoom(s, room, type, level) {
    const list = s.desks.filter(d => d.room === room && d.parts[type] < level);
    if (!list.length) return 'Odadaki her masada bu parça ya da daha iyisi var';
    const cost = list.reduce((a, d) => a + upgradeCost(s, d, type, level), 0); if (s.money < cost) return NO_MONEY;
    for (const d of list) act.upgrade(s, d.id, type, level);
    return '';
  },
  sellDesk(s, id) {
    const d = s.desks.find(x => x.id === id); if (!d) return 'Masa bulunamadı';
    if (d.cust) return 'Masada müşteri var';
    if (s.desks.filter(x => x.id !== id && usable(s, x)).length < 1) return 'Çalışan son masanı satamazsın';
    const n = resale(s, d); s.money += n; s.today.gear -= n; s.desks = s.desks.filter(x => x.id !== id);
    say(s, `Bir masa ikinci el satıldı: ${n.toLocaleString('tr-TR')} TL.`, 'info'); return '';
  },
  repair(s, id) {
    const d = s.desks.find(x => x.id === id); if (!d) return 'Masa bulunamadı';
    if (d.st === 'fixing') return 'Zaten ilgileniliyor';
    if (d.cust) return 'Önce müşterinin kalkmasını bekle';
    if (d.st === 'ok' && d.wear < 5) return 'Bakıma gerek yok';
    startFix(s, d, d.st === 'broken' ? 60 : 20); return '';
  },
  quickCost: (s, d) => r5(100 + gear(s, 0, d.parts[0]) * 0.06),
  quickRepair(s, id) {
    const d = s.desks.find(x => x.id === id); if (!d || d.st === 'ok') return 'Arıza yok';
    const cost = act.quickCost(s, d); if (s.money < cost) return NO_MONEY;
    spend(s, cost, 'fine'); fixed(s, d); return '';
  },
  toggleDesk(s, id) {
    const d = s.desks.find(x => x.id === id); if (!d) return 'Masa bulunamadı';
    if (!d.off && d.cust) return 'Masada müşteri var';
    d.off = !d.off; return '';
  },
  serve(s, id) {
    const c = s.cust.find(x => x.id === id); if (!c || !c.order) return 'Sipariş yok';
    const quick = c.order.t < 14, tip = quick ? Math.max(1, Math.round(s.price[c.order.id] * 0.15)) : 0;
    if (!sellFood(s, c, tip)) return 'Bu ürün bitti';
    c.mood += quick ? 4 : 2; s.stat.served++; return '';
  },
  // Süpürülen her çöp, kirin kendine düşen payını götürür. Son çöp giderse oda tertemiz olur.
  sweep(s, room, id) {
    const R = s.rooms[room], i = R ? R.junk.findIndex(j => j.id === id) : -1; if (i < 0) return 'Orada çöp yok';
    R.dirt = R.junk.length === 1 ? 0 : R.dirt * (1 - 1 / R.junk.length); R.junk.splice(i, 1); s.stat.swept++;
    if (!R.junk.length) for (const c of s.cust) if (c.st === 'sit' && c.room === room) c.mood += 2;
    emit(R.junk.length ? 'clean' : 'good'); return '';
  },
  // Masa ya da süs taşır, çevirir.
  move(s, id, x, y, dir) {
    const d = s.desks.find(q => q.id === id), q = d || s.decor.find(v => v.id === id); if (!q) return 'Eşya bulunamadı';
    const p = { x: r2(x), y: r2(y), dir: Math.round(dir) }; if (q.k) p.k = q.k;
    if (![x, y].every(Number.isFinite) || !(p.dir >= 0 && p.dir < (q.k ? 2 : 4))) return 'Geçersiz yer';
    const no = blocked(s, q.room, p, id); if (no) return no;
    q.x = p.x; q.y = p.y; q.dir = p.dir; if (!q.k || DECOR[q.k].at === 'yer') clearUnder(s, q.room, q.k ? decorBox(q) : deskBox(q)); return '';
  },
  turn(s, id) {
    const q = s.desks.find(v => v.id === id) || s.decor.find(v => v.id === id); if (!q) return 'Eşya bulunamadı';
    const n = q.k ? 2 : 4, box = q.k ? decorBox : deskBox;
    if (q.k && DECOR[q.k].at === 'duvar') { // öbür duvara as
      for (const z of [q.y, 0.6, 0.35]) for (let x = 0.2; x < 13; x += 0.2) if (!act.move(s, id, x, z, 1 - q.dir)) return '';
      return 'Öbür duvarda yer yok';
    }
    for (let k = 1; k < n; k++) { // merkezinden döner; sığmazsa en yakın boşluğa kayar
      const dir = (q.dir + k) % n, a = box(q), b = box({ ...q, dir }), x = q.x + (a.w - b.w) / 2, y = q.y + (a.h - b.h) / 2;
      for (const r of [0, 0.1, 0.2, 0.35, 0.5]) for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (!act.move(s, id, x + i * r, y + j * r, dir)) return '';
    }
    return 'Çevirmek için yer dar';
  },
  buyDecor(s, room, k) {
    if (!Object.hasOwn(DECOR, k)) return 'Böyle bir süs yok';
    if (!s.rooms[room]?.own) return 'Bu alan senin değil';
    if (room === 6 && DECOR[k].at === 'duvar') return 'Çatıda duvar yok';
    if (s.decor.filter(q => q.room === room).length >= DECOR_MAX) return `Bir odaya en çok ${DECOR_MAX} süs sığar`;
    if (s.money < DECOR[k].price) return NO_MONEY;
    const p = decorPlace(s, room, k); if (!p) return 'Bu süse yer kalmadı';
    spend(s, DECOR[k].price, 'gear'); s.decor.push({ id: s.nextId++, room, ...p }); clearUnder(s, room, DECOR[k].at === 'yer' ? decorBox(p) : { x: 0, y: 0, w: 0, h: 0 }); return '';
  },
  sellDecor(s, id) {
    const q = s.decor.find(v => v.id === id); if (!q) return 'Süs bulunamadı';
    const n = Math.round(DECOR[q.k].price / 2); s.money += n; s.today.gear -= n; s.decor = s.decor.filter(v => v !== q); return '';
  },
  paint(s, room, part, i) {
    if (!['wall', 'floor'].includes(part) || !(i >= -1 && i < 7)) return 'Böyle bir renk yok';
    const R = s.rooms[room], cost = i < 0 ? 0 : part === 'wall' ? WALL_COST : FLOOR_COST;
    if (!R.own) return 'Bu alan senin değil';
    if (R[part] === i) return 'Zaten bu seçili';
    if (s.money < cost) return NO_MONEY;
    spend(s, cost, 'gear'); R[part] = i; return '';
  },
  order,
  setPrice(s, id, v) { const f = FOOD.find(x => x.id === id); if (!f) return 'Ürün yok'; s.price[id] = clamp(Math.round(v), f.buy, f.sell * 2); return ''; },
  setRate(s, room, v) { s.rooms[room].rate = clamp(Math.round(v / 5) * 5, 60, 160); return ''; },
  buyRoom(s, room) {
    if (s.rooms[room].own) return 'Bu alan zaten senin';
    if (s.money < ROOMS[room].price) return NO_MONEY;
    spend(s, ROOMS[room].price, 'gear'); s.rooms[room].own = true; say(s, `${ROOMS[room].name} açıldı.`, 'good'); emit('goal'); return '';
  },
  toggleRoom(s, room) {
    const R = s.rooms[room]; if (!R.own) return 'Bu alan senin değil';
    if (!R.shut) {
      if (room === 0) return 'Giriş kapanamaz';
      if (s.cust.some(c => c.room === room && c.st !== 'leave' && c.st !== 'queue') || (s.tour && room === 2)) return 'Odada müşteri var';
      if (!s.desks.some(d => d.room !== room && usable(s, d))) return 'Başka çalışan masan yok';
    }
    R.shut = !R.shut; return '';
  },
  buyAc(s, room) { if (s.rooms[room].ac >= 5) return 'Odada yer kalmadı'; if (s.money < acCost) return NO_MONEY; spend(s, acCost, 'gear'); s.rooms[room].ac++; return ''; },
  sellAc(s, room) { if (!s.rooms[room].ac) return 'Klima yok'; s.rooms[room].ac--; s.money += 500; s.today.gear -= 500; return ''; },
  buyCap(s) { const c = capCost(s); if (s.money < c) return NO_MONEY; spend(s, c, 'gear'); s.cap += 3000; s.capN++; return ''; },
  resetFuse(s) { if (!s.fuse) return 'Sigorta zaten açık'; s.fuse = false; say(s, load(s) > s.cap ? 'Sigorta kaldırıldı ama yük hâlâ fazla.' : 'Sigorta kaldırıldı.', 'info'); return ''; },
  toggleGuard(s) { if (!s.guardOwn) return 'Önce yük korumasını taktır'; s.guard = !s.guard; return ''; },
  buyGuard(s) { if (s.guardOwn) return 'Zaten takılı'; if (s.money < GUARD_COST) return NO_MONEY; spend(s, GUARD_COST, 'gear'); s.guardOwn = s.guard = true; return ''; },
  toggleAuto(s) { if (!s.staff.servis) return 'Önce servis elemanı tut'; s.auto = !s.auto; return ''; },
  toggleNight(s) { if (s.min >= CLOSE - 60) return 'Vardiyayı sabah değiştirebilirsin'; s.night = !s.night; return ''; },
  buyNet(s) { const n = NET[s.net + 1]; if (!n) return 'En iyi hat sende'; if (s.money < n.cost) return NO_MONEY; spend(s, n.cost, 'gear'); s.net++; return ''; },
  buyUpg(s, k) { const c = UPG[k].cost[s.upg[k]]; if (c === undefined) return 'Son seviyede'; if (s.money < c) return NO_MONEY; spend(s, c, 'gear'); s.upg[k]++; return ''; },
  hire(s, k) { if (s.staff[k] >= STAFF_MAX) return 'Bu işte yeterince personel var'; if (s.money < STAFF[k].wage) return NO_MONEY; s.staff[k]++; return ''; },
  fire(s, k) { if (!s.staff[k]) return 'Çalışan yok'; s.staff[k]--; if (!s.staff.servis) s.auto = false; return ''; },
  canJob: s => s.money < 1500 || s.debt > 0,
  // Tur başlarken bekleme de başlar: yarıda bırakıp yeniden denemek işe yaramaz.
  startJob(s) {
    if (!act.canJob(s)) return 'Ek iş yalnız paran azken açılır';
    if (s.job > 0) return 'Yeni iş henüz gelmedi';
    s.job = 240; s.jobOn = true; return '';
  },
  jobPay: skill => r5(50 + 700 * clamp(Number.isFinite(skill) ? skill : 0, 0, 1)),
  endJob(s, skill) { // skill: dağıtımın başarısı, 0-1
    if (!s.jobOn) return 'Süren bir dağıtım yok';
    const n = act.jobPay(skill); s.jobOn = false; earn(s, n, 'other'); say(s, `Kargo dağıtıp ${n} TL kazandın.`, 'good'); return '';
  },
  deferBills(s) {
    if (s.day < s.deferDay) return `Yeniden erteleme ${s.deferDay}. günde açılır`;
    s.defer = 3; s.deferDay = s.day + 14; say(s, 'Faturalar 3 gün ertelendi. Tutar faizsiz borca yazılacak.', 'info'); return '';
  },
  payDebt(s) { const n = Math.min(s.debt, Math.max(0, s.money)); if (n <= 0) return s.debt ? NO_MONEY : 'Borcun yok'; s.debt -= n; s.money -= n; return ''; },
  tourCost: s => 1500 + s.desks.filter(d => d.room === 2).length * 100,
  tournament(s) {
    if (!s.rooms[2].own || s.rooms[2].shut) return 'Önce alt katı aç';
    if (s.tour) return 'Turnuva zaten var';
    if (s.day < s.tourDay) return `Yeni turnuva ${s.tourDay}. günde açılır`;
    if (s.desks.filter(d => d.room === 2 && usable(s, d)).length < 8) return 'Alt katta 8 çalışan masa gerekiyor';
    if (s.min > 900) return 'Turnuva en geç 15.00\'te başlatılır';
    const cost = act.tourCost(s); if (s.money < cost) return NO_MONEY;
    spend(s, cost, 'gear'); s.tour = { st: 'wait', t: 180, n: 0, cost }; s.tourDay = s.day + 3;
    say(s, 'Turnuva ilan edildi. Alt kat boşalınca başlayacak.', 'info'); return '';
  },
  eventCost(s) {
    const e = s.event; if (!e || e.safe) return 0;
    if (e.k === 'kesinti') return 200 + 60 * s.desks.length;
    if (e.k === 'rakip') return r5(300 + s.rep * 0.4);
    if (e.k === 'hat') return 400;
    return 0;
  },
  answerEvent(s) {
    const e = s.event, c = act.eventCost(s); if (!c) return 'Yapılacak bir şey yok';
    if (s.money < c) return NO_MONEY;
    spend(s, c, 'fine');
    if (e.k === 'hat') { s.event = null; say(s, 'Acil ekip hattı onardı.', 'good'); }
    else { e.safe = true; say(s, e.k === 'rakip' ? 'El ilanları dağıtıldı, müşteri geri geliyor.' : 'Kiralık jeneratör hazır.', 'good'); }
    return '';
  },
  buyPerk(s, k) { if (s.brand.points < 1) return 'Marka puanın yok'; if (s.brand.perks[k] >= PERK_MAX) return 'Son seviyede'; s.brand.points--; s.brand.perks[k]++; if (k === 'sermaye' && s.day === 1) s.money += 2500; return ''; },
  prestigeBlock(s) {
    if (s.rep < PRESTIGE_REP) return `${PRESTIGE_REP.toLocaleString('tr-TR')} itibar gerekiyor`;
    if (s.rooms.filter(r => r.own).length < PRESTIGE_ROOMS) return `${PRESTIGE_ROOMS} açık alan gerekiyor`;
    if (stars(s) < 4) return '4 yıldız gerekiyor';
    if (s.debt > 0) return 'Önce borcunu kapat';
    return '';
  }
};
const branchIncome = s => Math.round(clamp((s.nets.reduce((a, b) => a + b, 0) / Math.max(1, s.nets.length)) * 0.15, 200, 3000));
const prestigePoints = (s, mode) => (mode === 'devret' ? 3 : 1) + Math.floor((s.rep - PRESTIGE_REP) / 2500);
// Yeni durum döndürür; koşullar sağlanmazsa null.
function prestige(s, mode, seed) {
  if (act.prestigeBlock(s)) return null;
  const brand = JSON.parse(JSON.stringify(s.brand));
  brand.points += prestigePoints(s, mode); brand.runs++;
  if (mode === 'sube') brand.branches.push({ income: branchIncome(s) });
  if (brand.branches.length > 4) brand.branches = brand.branches.sort((a, b) => b.income - a.income).slice(0, 4);
  return fresh({ brand, seed });
}

// ---- Kayıt. Dışarıdan gelen dosyaya güvenilmez: her alan tür ve aralık denetiminden geçer.
const save = s => JSON.stringify(s);
function restore(raw) {
  const o = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (!o || typeof o !== 'object' || o.v !== 1 || !Array.isArray(o.desks) || !Array.isArray(o.rooms)) throw new Error('Bu dosya bir Kasa Arkası kaydı değil');
  const num = (v, a, b, d) => typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : d;
  const int = (v, a, b, d) => Math.round(num(v, a, b, d));
  const obj = v => v && typeof v === 'object' ? v : {};
  const copy = (to, from, a, b) => { for (const k in to) if (typeof to[k] === 'number') to[k] = num(obj(from)[k], a, b, to[k]); };
  const B = obj(o.brand), brand = { points: int(B.points, 0, 999, 0), perks: { sermaye: 0, indirim: 0, verim: 0, dayanik: 0 }, branches: [], runs: int(B.runs, 0, 999, 0) };
  for (const k in brand.perks) brand.perks[k] = int(obj(B.perks)[k], 0, PERK_MAX, 0);
  if (Array.isArray(B.branches)) brand.branches = B.branches.slice(0, 4).map(b => ({ income: int(obj(b).income, 0, 3000, 200) }));
  const s = fresh({ brand, seed: int(o.seed, 0, 4294967295, 1) });
  s.money = int(o.money, 0, 1e12, 2500); s.debt = int(o.debt, 0, 1e12, 0); s.rep = num(o.rep, 0, 1e7, 20);
  s.day = int(o.day, 1, 1e6, 1); s.night = o.night === true; s.min = int(o.min, OPEN, closeAt(s) - 1, OPEN); s.out = num(o.out, 0, 45, 23);
  s.sats = Array.isArray(o.sats) ? o.sats.slice(-40).map(v => int(v, 0, 100, 70)) : [];
  s.rooms.forEach((r, i) => { const q = obj(o.rooms[i]); r.own = i === 0 || q.own === true; r.shut = i > 0 && q.shut === true; r.dirt = num(q.dirt, 0, 100, 0); r.temp = num(q.temp, 0, 60, 22); r.ac = int(q.ac, 0, 5, 0); r.rate = int(q.rate, 60, 160, 100); r.wall = int(q.wall, -1, 6, -1); r.floor = int(q.floor, -1, 6, -1); });
  const used = new Set(), ids = new Set();
  s.desks = [];
  for (const q of o.desks) {
    const d = obj(q), room = int(d.room, 0, 6, -1), slot = int(d.slot, 0, 99, -1), id = int(d.id, 1, 1e12, 0);
    if (room < 0 || slot < 0 || slot >= slots(room) || !s.rooms[room].own || used.has(room * 100 + slot) || !id || ids.has(id)) continue;
    used.add(room * 100 + slot); ids.add(id);
    const st = ['ok', 'broken', 'fixing'].includes(d.st) ? d.st : 'ok';
    const p = spot(room, slot), at = { x: r2(num(d.x, 0, 20, p.x)), y: r2(num(d.y, 0, 20, p.y)), dir: int(d.dir, 0, 3, 0) };
    s.desks.push({ id, room, slot, ...at, parts: TYPES.map((_, i) => int(obj(d.parts)[i], 0, 14, 0)), wear: num(d.wear, 0, 100, 0), st, fix: int(d.fix, 0, 60, 0), fixT: int(d.fixT, 1, 60, 60), auto: d.auto === true, off: d.off === true, cust: 0 });
  }
  if (!s.desks.length) throw new Error('Kayıtta masa bulunamadı');
  for (const d of s.desks) if (blocked(s, d.room, d, d.id)) { // üst üste ya da oda dışında: boş bir yere al
    const rest = { desks: s.desks.filter(q => q !== d), decor: [] }; Object.assign(d, places(rest, d.room).get(d.slot) || spot(d.room, d.slot));
  }
  if (Array.isArray(o.decor)) for (const v of o.decor.slice(0, 120)) {
    const q = obj(v), id = int(q.id, 1, 1e12, 0), room = int(q.room, 0, 6, -1);
    if (!id || ids.has(id) || room < 0 || !s.rooms[room].own || typeof q.k !== 'string' || !Object.hasOwn(DECOR, q.k) || s.decor.filter(x => x.room === room).length >= DECOR_MAX) continue;
    const p = { k: q.k, x: r2(num(q.x, 0, 20, -1)), y: r2(num(q.y, 0, 20, -1)), dir: int(q.dir, 0, 1, 0) };
    if (!blocked(s, room, p)) { ids.add(id); s.decor.push({ id, room, ...p }); }
  }
  s.rooms.forEach((r, i) => {
    const l = obj(o.rooms[i]).junk, { w, d } = dims(i); if (!r.own || !Array.isArray(l)) return;
    for (const v of l.slice(0, junkWant(r.dirt) + 1)) { const q = obj(v), id = int(q.id, 1, 1e12, 0); if (id && !ids.has(id)) { ids.add(id); r.junk.push({ id, k: int(q.k, 0, JUNK.length - 1, 0), x: num(q.x, 0.2, w - 0.2, 1), y: num(q.y, 0.2, d - 0.2, 1) }); } }
  });
  s.cust = [];
  if (Array.isArray(o.cust)) for (const q of o.cust.slice(0, 80)) {
    const c = obj(q), id = int(c.id, 1, 1e12, 0), d = s.desks.find(x => x.id === c.desk);
    if (!id || ids.has(id) || typeof c.type !== 'string' || !Object.hasOwn(CUST, c.type) || !['walk', 'sit'].includes(c.st) || !d || d.cust) continue;
    ids.add(id); d.cust = id;
    const f = FOOD.find(x => x.id === obj(c.order).id), hours = num(c.hours, 0.5, 6, 1);
    s.cust.push({ id, type: c.type, look: int(c.look, 0, 999, 1), nerve: num(c.nerve, 0.5, 1.5, 1), group: c.group === true, st: c.st, t: int(c.t, 0, 1e4, 0), T: 7, room: d.room, desk: d.id, hours, left: num(c.left, 0, hours * 60, 30), mood: num(c.mood, -40, 40, 0), sum: num(c.sum, 0, 1e6, 0), n: int(c.n, 0, 1e4, 0), next: int(c.next, 0, 500, 30), order: f ? { id: f.id, t: int(c.order.t, 0, 60, 0) } : null, face: num(c.face, 0, 120, 70), paid: num(c.paid, 0, 1e7, 0) });
  }
  s.nextId = Math.max(int(o.nextId, 1, 1e12, 1), Math.max(...ids) + 1);
  for (let i = 0; i < ROOMS.length; i++) if (s.rooms[i].own) syncJunk(s, i);
  for (const f of FOOD) { s.stock[f.id] = int(obj(o.stock)[f.id], 0, 160, 0); s.price[f.id] = int(obj(o.price)[f.id], f.buy, f.sell * 2, f.sell); s.known[f.id] = int(obj(o.known)[f.id], 0, 2, s.rep >= f.rep ? 2 : 0); }
  if (Array.isArray(o.incoming)) s.incoming = o.incoming.slice(0, 40).filter(i => FOOD.some(f => f.id === obj(i).id)).map(i => ({ id: i.id, n: int(i.n, 1, 160, 1), t: int(i.t, 1, 60, 30) }));
  s.capN = int(o.capN, 0, 60, 0); s.cap = 2000 + 3000 * s.capN; s.net = int(o.net, 0, NET.length - 1, 0);
  s.fuse = o.fuse === true; s.fuseT = int(o.fuseT, 0, 60, 0); s.guardOwn = o.guardOwn === true || o.guard === true; s.guard = o.guard === true;
  copy(s.staff, o.staff, 0, STAFF_MAX); for (const k in s.upg) s.upg[k] = int(obj(o.upg)[k], 0, UPG[k].cost.length, 0);
  for (const k in s.staff) s.staff[k] = Math.round(s.staff[k]);
  s.auto = o.auto === true && s.staff.servis > 0;
  s.power = num(o.power, 0, 1e7, 0); s.wages = num(o.wages, 0, 1e7, 0); s.waiterT = num(o.waiterT, 0, 1, 0);
  const e = obj(o.event); if (typeof e.k === 'string' && Object.hasOwn(EVENTS, e.k)) s.event = { k: e.k, on: e.on === true || !['kesinti', 'denetim'].includes(e.k), t: int(e.t, 1, 900, 30), safe: e.safe === true };
  const p = obj(o.plan); if (typeof p.k === 'string' && Object.hasOwn(EVENTS, p.k)) s.plan = { k: p.k, m: int(p.m, OPEN, CLOSE, OPEN) };
  const t = obj(o.tour); if ((t.st === 'wait' || t.st === 'on') && s.rooms[2].own && s.desks.some(d => d.room === 2)) s.tour = { st: t.st, t: int(t.t, 1, 180, 180), n: int(t.n, 0, 10, 8), cost: int(t.cost, 0, 2500, 0) };
  s.lastEv = typeof o.lastEv === 'string' && Object.hasOwn(EVENTS, o.lastEv) ? o.lastEv : '';
  s.tourDay = int(o.tourDay, 0, s.day + 3, 0); s.job = int(o.job, 0, 240, 0); s.defer = int(o.defer, 0, 3, 0); s.deferDay = int(o.deferDay, 0, s.day + 14, 0);
  s.goal = int(o.goal, 0, GOALS.length - 1, 0); s.lastArr = int(o.lastArr, 0, 1440, OPEN);
  copy(s.today, o.today, -1e12, 1e12); copy(s.stat, o.stat, 0, 1e12);
  s.nets = Array.isArray(o.nets) ? o.nets.slice(-5).map(v => num(v, -1e12, 1e12, 0)) : [];
  s.log = Array.isArray(o.log) ? o.log.slice(-80).filter(l => l && typeof l.text === 'string').map(l => ({ d: int(l.d, 1, 1e6, 1), m: int(l.m, 0, 1440, 0), text: l.text.slice(0, 200), kind: ['good', 'bad', 'warn', 'info'].includes(l.kind) ? l.kind : 'info' })) : [];
  if (!s.desks.some(d => usable(s, d)) && !s.desks.some(d => d.st === 'fixing')) rescue(s);
  return s;
}

return {
  TYPES, PRICE, NAMES, WATTS, ROOMS, FOOD, CUST, NET, STAFF, STAFF_MAX, UPG, PERKS, PERK_MAX, GOALS, EVENTS, OPEN, PRESTIGE_REP, PRESTIGE_ROOMS, GUARD_COST,
  fresh, step, act, save, restore, prestige, prestigePoints, branchIncome, listen: f => { listener = f; },
  score, fee, suggested, gear, setPrice, upgradeCost, resale, slots, stars, staffCount, wagesPerDay, rentPerDay, closeAt, capCost, acCost,
  DECOR, DECOR_MAX, CHARM_MAX, WALL_COST, FLOOR_COST, JUNK, WALL, dims, spot, places, blocked, deskBox, decorBox, deskPoint, charm, fixtures,
  stockCap, saving, outage, powered, usable, load, roomWatts, busy, netCap, netQuality, foodOpen, conditions, demand, priceOdds, fame, nightCost, coming, inspectChecks, r5
};
})();
if (typeof module !== 'undefined') module.exports = Core;
