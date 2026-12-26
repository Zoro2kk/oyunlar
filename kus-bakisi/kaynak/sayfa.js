// Arayüz: levhalar, oyun şeridi, pano, resimler ve adres. 3B ada bundan ayrı yüklenir; yüklenmese de sayfa eksiksiz çalışır.
const K = window.KERKENEZ, KOK = 'resim/', $ = s => document.querySelector(s), genis = matchMedia('(min-width: 1160px) and (min-height: 560px)'), az = matchMedia('(prefers-reduced-motion: reduce)');
const oyun = id => K.oyunlar.find(o => o.id === id), adres = a => /^https?:/.test(a) ? a : KOK + a, KUCUK = y => 'kucuk/' + y.replace(/\.\w+$/, '.webp'), OYNA = '<svg viewBox="0 0 11 13" aria-hidden="true"><path d="M0 0v13l11-6.500z" fill="#f6bd3a"/></svg>';
const TEKNE = ['#2f6f8c', '#b5532a', '#4c7d52'];
const e = (ad, oz = {}, ...ic) => { const n = document.createElement(ad); for (const [k, v] of Object.entries(oz)) { if (v == null || v === false) continue; if (k.startsWith('on')) n[k] = v; else if (k === 'html') n.innerHTML = v; else n.setAttribute(k, v === true ? '' : v); } n.append(...ic.flat().filter(x => x != null && x !== false && x !== '')); return n; };
const resim = (yol, oz = {}) => e('img', { src: KUCUK(yol), decoding: 'async', alt: '', onerror() { this.onerror = null; this.src = KOK + yol; }, ...oz });   // küçük kopya yoksa asıl dosya
const gizli = t => e('span', { class: 'gizli' }, t);

// ---- sayılar, levhalar, şerit
$('#sayilar').append(e('div', {}, e('dt', {}, 'Oyun'), e('dd', {}, K.oyunlar.length)), e('div', {}, e('dt', {}, 'Yapımcı'), e('dd', {}, K.yapimcilar.length)));
const tabelalar = [...K.oyunlar.map(o => [o.id, o.ad, !!o.dugme]), ['yenilikler', 'Yenilikler'], ['yapimcilar', 'Yapımcılar']].map(([ad, yazi, oynanir]) => { const mavi = ad.startsWith('y'), el = e('div', { class: 'yer' + (mavi ? ' mavili' : ''), hidden: true }, e('a', { href: '#' + ad, class: 'levha', html: oynanir ? OYNA : '' }, yazi, oynanir && gizli(', oynanabilir'))); $('#tabelalar').append(el); return { ad, el, a: el.firstChild }; });

const kunye = (p, ek) => p.some(Boolean) && e('p', { class: 'kunye ' + ek }, p.filter(Boolean).map(t => e('span', {}, t)));
const oynaDugme = o => o.dugme && e('a', { class: 'oyna', href: adres(o.dugme.adres), 'aria-label': `${o.ad}: ${o.dugme.yazi}` }, o.dugme.yazi);
const kartlar = K.oyunlar.map((o, n) => { const li = e('li', { class: 'oyun', 'data-id': o.id },
    resim(o.kapak, { class: 'kapak', width: 1774, height: 887, loading: n < 2 || genis.matches ? null : 'lazy' }),
    e('div', { class: 'yazi' }, e('h2', {}, e('a', { href: '#' + o.id }, o.ad)), e('p', { class: 'soz' }, o.kisa), kunye([o.tur, o.yer, o.surum, o.durum], 'uzun')), kunye([o.tur, o.yer, o.durum], 'kisa'),
    e('div', { class: 'is' }, oynaDugme(o) || e('p', {}, o.not), e('a', { class: 'duz', href: '#' + o.id, 'aria-label': o.ad + ' ayrıntıları' }, 'Ayrıntılar')));
  li.onpointerenter = () => isaretle(o.id); li.onpointerleave = () => isaretle(null); li.addEventListener('focusin', () => isaretle(o.id)); li.addEventListener('focusout', () => isaretle(null)); $('#serit').append(li); return li; });
function isaretle(id) { if (!genis.matches) return; for (const t of tabelalar) t.el.classList.toggle('isaretli', t.ad === id); ada?.bakin(id); }

const SUZ = [['Hepsi', () => true], ['Oynanabilir', o => o.dugme], ['Hazırlanıyor', o => !o.dugme]];
SUZ.forEach(([ad, f], n) => $('#suzgec').append(e('button', { type: 'button', 'aria-pressed': String(!n), onclick: ev => { for (const b of $('#suzgec').children) b.setAttribute('aria-pressed', String(b === ev.currentTarget)); let s = 0; K.oyunlar.forEach((o, i) => { const v = !!f(o); s += v; kartlar[i].classList.toggle('elendi', !v); kartlar[i].inert = !v; tabelalar[i].el.classList.toggle('elendi', !v); }); $('#sonuc').textContent = s + ' oyun gösteriliyor'; $('#serit').scrollTo({ left: 0 }); if (!genis.matches && seritYeri) adaSec(''); } }, ad)));

// ---- yenilikler ve yapımcılar (dar ekranda sayfada, geniş ekranda panoda)
const haberler = () => e('ul', { class: 'haberler' }, K.yenilikler.map(y => e('li', {}, e('button', { type: 'button', onclick: () => git(y.oyun) }, e('time', {}, y.tarih), e('strong', {}, y.baslik), e('span', {}, y.metin)))));
const kisiler = (ac, hepsi) => e('ul', { class: 'kisiler' }, K.yapimcilar.map((y, n) => e('li', {}, e('details', { open: hepsi || ac === y.ad, 'data-ad': y.ad },
  e('summary', { html: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M19 3v24H5z" fill="#dfe7e9"/><path d="M22 8v19h11z" fill="#c6d5da"/><path d="M3 30h34l-5 7H9z" fill="${TEKNE[n % 3]}"/></svg>` }, e('span', {}, y.ad), e('small', {}, y.oyunlar.length + ' oyun')),
  e('div', { class: 'ic' }, y.oyunlar.length ? y.oyunlar.map(oyun).filter(Boolean).map(o => e('button', { type: 'button', onclick: () => git(o.id) }, resim(o.kapak, { loading: 'lazy' }), o.ad)) : e('p', {}, 'Şu an yayında oyunu yok.'), e('a', { class: 'duz', href: y.github, target: '_blank', rel: 'noopener' }, 'GitHub profili', gizli(`, ${y.ad}, yeni sekmede açılır`)))))));
$('#alt-yenilikler div').append(haberler()); $('#alt-yapimcilar div').append(kisiler());

// ---- pano
const pano = $('#pano'), buyuk = $('#buyuk'), kapatD = () => e('button', { type: 'button', class: 'kapat', 'aria-label': 'Kapat, adaya dön', onclick: kapat });
// Kaydırınca başlık levhasının yerine geçen ince çubuk: yazı kapat düğmesinin altına girmez, Oyna hep elde kalır.
const cubuk = (ad, dugme) => e('div', { class: 'cubuk' }, e('span', { 'aria-hidden': 'true' }, ad), dugme);
function kaydi() { const a = pano.querySelector('.akan'), b = pano.querySelector('.baslik'); if (a && b) pano.classList.toggle('kaydi', a.scrollTop > Math.max(6, b.offsetTop - 14)); }
// Uzun anlatım kısa sözü yineliyorsa o cümle atlanır (kısa söz hemen üstte yazıyor).
const kok = t => t.toLocaleLowerCase('tr').match(/\p{L}{3,}/gu).map(k => k.slice(0, 4));
const anlat = o => { const k = new Set(kok(o.kisa)), c = o.uzun.split(/(?<=\.)\s+/), kalan = c.filter(q => { const w = kok(q); return w.filter(x => k.has(x)).length < w.length * .85; }); return (kalan.length ? kalan : c).join(' '); };
function panoYap(ad, kisi) {
  const o = oyun(ad); pano.replaceChildren(); let ic;
  if (o) { const n = K.oyunlar.indexOf(o), L = K.oyunlar.length, once = K.oyunlar[(n + L - 1) % L], sonra = K.oyunlar[(n + 1) % L], yap = K.yapimcilar.filter(y => y.oyunlar.includes(o.id));
    const bilgi = [['Tür', o.tur], ['Nerede', o.yer], ['Sürüm', o.surum], ['Durum', o.durum], ['Yapan', yap.length && yap.flatMap((y, i) => [i ? ', ' : '', e('a', { href: '#yapimcilar', onclick: ev => { ev.preventDefault(); git('yapimcilar', y.ad); } }, y.ad)])]].filter(b => b[1]);
    ic = [resim(o.kapak, { class: 'kapak', alt: o.ad + ' kapak resmi', width: 1774, height: 887 }), e('h2', { class: 'levha baslik', id: 'pano-ad', tabindex: '-1' }, o.ad, o.altAd && e('small', {}, o.altAd)),
      e('div', { class: 'govde' }, e('p', { class: 'soz' }, o.kisa), o.dugme ? e('div', { class: 'is' }, oynaDugme(o), o.not && e('p', {}, o.not)) : e('div', { class: 'is yok' }, e('p', {}, o.not)),
        e('dl', { class: 'bilgi' }, bilgi.flatMap(([a, b]) => [e('dt', {}, a), e('dd', {}, b)])), e('p', {}, anlat(o)), e('h3', {}, 'Neler var'), e('ul', { class: 'ozellik' }, o.ozellik.map(z => e('li', {}, z))), o.kontrol && [e('h3', {}, 'Kontroller'), e('p', {}, o.kontrol)],
        e('h3', {}, 'Oyundan kareler'), e('ul', { class: 'galeri' }, o.resimler.map(([yol, alt], i) => e('li', {}, e('button', { type: 'button', onclick: () => git(`${o.id}/${i + 1}`) }, resim(yol, { loading: 'lazy' }), alt, gizli(', büyüt'))))))];
    pano.append(cubuk(o.ad, oynaDugme(o)), kapatD(), e('div', { class: 'akan', onscroll: kaydi }, ic), e('nav', { class: 'sira', 'aria-label': 'Oyunlar arası' }, e('a', { href: '#' + once.id }, e('i'), gizli('Önceki oyun: '), once.ad), e('a', { href: '#' + sonra.id }, gizli('Sonraki oyun: '), sonra.ad, e('i'))));
  } else { const y = ad === 'yenilikler'; pano.append(cubuk(y ? 'Yenilikler' : 'Yapımcılar'), kapatD(), e('div', { class: 'akan', onscroll: kaydi }, e('h2', { class: 'mavi baslik', id: 'pano-ad', tabindex: '-1' }, y ? 'Yenilikler' : 'Yapımcılar'), e('div', { class: 'govde' }, y ? haberler() : kisiler(kisi, true)))); if (kisi) pano.querySelector(`[data-ad="${kisi}"]`)?.scrollIntoView({ block: 'nearest' }); }
  kaydi();
}

// ---- büyük resim
let resimNo = 0; const resimOyun = () => oyun(simdiki.ad);
function resimKoy() { const o = resimOyun(), [yol, alt] = o.resimler[resimNo], g = buyuk.querySelector('img'); g.src = KOK + yol; g.alt = alt; buyuk.querySelector('figcaption').replaceChildren(alt, e('b', {}, `${resimNo + 1} / ${o.resimler.length}`)); }
function resimGez(y) { const o = resimOyun(); resimNo = (resimNo + y + o.resimler.length) % o.resimler.length; history.replaceState(history.state, '', `#${o.id}/${resimNo + 1}`); simdiki.resim = resimNo + 1; resimKoy(); }
buyuk.querySelector('.geri').onclick = () => resimGez(-1); buyuk.querySelector('.ileri').onclick = () => resimGez(1); buyuk.querySelector('.kapat').onclick = resimKapat;
{ let x, y; buyuk.addEventListener('touchstart', ev => { x = ev.touches.length > 1 ? null : ev.touches[0].clientX; y = ev.touches[0].clientY; }, { passive: true }); buyuk.addEventListener('touchend', ev => { if (x == null) return; const t = ev.changedTouches[0], d = t.clientX - x; if (Math.abs(d) > 44 && Math.abs(d) > Math.abs(t.clientY - y) * 1.4) resimGez(d < 0 ? 1 : -1); }, { passive: true }); }

// ---- adres: #oyun, #oyun/3, #yenilikler, #yapimcilar. Geri tuşu her adımı geri alır.
let simdiki = { ad: '', resim: 0 }, donus = null, resimDonus = null, istenenKisi = null;
const oku = () => { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch { /* bozuk adres: ada */ } const [ad, r] = h.split('/'), o = oyun(ad); return o ? { ad, resim: Math.min(o.resimler.length, Math.max(0, parseInt(r) || 0)) } : { ad: ad === 'yenilikler' || ad === 'yapimcilar' ? ad : '', resim: 0 }; };
const derin = () => history.state?.d || 0;
function git(h, kisi) { istenenKisi = kisi || null; if (location.hash === '#' + h) return uygula(true); history.pushState({ d: derin() + 1 }, '', h ? '#' + h : location.pathname + location.search); uygula(true); }
function kapat() { if (derin()) history.go(-derin()); else { history.replaceState({ d: 0 }, '', location.pathname + location.search); uygula(true); } }
function resimKapat() { if (derin()) history.back(); else { history.replaceState({ d: 0 }, '', '#' + simdiki.ad); uygula(true); } }
function uygula(odakla) {
  const y = oku(), once = simdiki; simdiki = y;
  if (!genis.matches && !oyun(y.ad) && y.ad) { panoKapat(false); const b = $('#alt-' + y.ad); if (istenenKisi) for (const d of b.querySelectorAll('details')) d.open = d.querySelector('summary span').textContent === istenenKisi; b.scrollIntoView(); if (odakla) b.focus({ preventScroll: true }); adaDurum(); return; }
  if (buyuk.open && !y.resim) { buyuk.close(); resimDonus?.isConnected && resimDonus.focus(); resimDonus = null; }
  if (y.ad) { if (y.ad !== once.ad || !pano.open || istenenKisi) { if (!pano.open) donus = document.activeElement; panoYap(y.ad, istenenKisi); if (!pano.open) genis.matches ? pano.show() : pano.showModal(); if (odakla) $('#pano-ad').focus({ preventScroll: true, focusVisible: false }); } }
  else panoKapat(odakla, once.ad);
  document.documentElement.classList.toggle('secili', !!y.ad && genis.matches); for (const a of document.querySelectorAll('.ust .mavi')) a.hash === '#' + y.ad ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  if (y.ad !== once.ad || !once.kuruldu) { if (genis.matches) adaSec(y.ad); else if (y.ad) { seriteGetir(y.ad); adaSec(y.ad); } } simdiki.kuruldu = true;
  if (y.resim) { resimNo = y.resim - 1; if (!buyuk.open) { resimDonus = pano.querySelectorAll('.galeri button')[resimNo]; buyuk.showModal(); } resimKoy(); }
  document.title = (y.ad ? (oyun(y.ad)?.ad || (y.ad === 'yenilikler' ? 'Yenilikler' : 'Yapımcılar')) + ', ' : '') + 'Kerkenez oyunları'; adaDurum();
}
function panoKapat(odakla, ad) { if (!pano.open) return; pano.close(); document.documentElement.classList.remove('secili'); const t = tabelalar.find(t => t.ad === ad); if (odakla) { let h = donus; if (!h?.isConnected || h === document.body || pano.contains(h)) h = genis.matches ? t?.a : kartlar[K.oyunlar.findIndex(o => o.id === ad)]?.querySelector('h2 a'); if (t) t.el.hidden = false; h?.focus({ preventScroll: true }); } donus = null; }
document.addEventListener('click', ev => { const a = ev.target.closest('a[href^="#"]'); if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey || a.classList.contains('atla')) return; if (ev.defaultPrevented) return; ev.preventDefault(); const h = a.getAttribute('href').slice(1); ada?.atla();
  if (!h) { if (simdiki.ad) kapat(); else { adaSec(''); scrollTo({ top: 0 }); } return; }
  if (!genis.matches && a.closest('.yer') && oyun(h)) { seriteGetir(h); adaSec(h); return; } git(h); });
addEventListener('popstate', () => { istenenKisi = null; uygula(true); });
addEventListener('hashchange', () => { if (oku().ad !== simdiki.ad) uygula(true); });
for (const d of [pano, buyuk]) d.addEventListener('cancel', ev => { ev.preventDefault(); d === buyuk ? resimKapat() : kapat(); });
document.addEventListener('keydown', ev => { ada?.atla(); if (ev.altKey || ev.ctrlKey || ev.metaKey) return; const yon = ev.key === 'ArrowLeft' ? -1 : ev.key === 'ArrowRight' ? 1 : 0;
  if (ev.key === 'Escape') { ev.preventDefault(); if (buyuk.open) resimKapat(); else if (pano.open) kapat(); }
  else if (yon && buyuk.open) { ev.preventDefault(); resimGez(yon); } else if (yon && pano.open && oyun(simdiki.ad)) { ev.preventDefault(); const n = K.oyunlar.findIndex(o => o.id === simdiki.ad), L = K.oyunlar.length; git(K.oyunlar[(n + yon + L) % L].id); } });
genis.addEventListener('change', () => { if (buyuk.open) buyuk.close(); if (pano.open) pano.close(); document.documentElement.classList.remove('secili'); simdiki = { ad: '', resim: 0 }; uygula(false); ada?.sec(adaYer, true); });

// ---- telefonda şerit ile ada birlikte gezer
const serit = $('#serit'); let seritYeri = 0, seritSaat, sessiz = 0;
const gorunen = () => kartlar.filter(k => !k.classList.contains('elendi'));
function seriteGetir(id) { const k = kartlar[K.oyunlar.findIndex(o => o.id === id)]; if (!k) return; if (k.classList.contains('elendi')) $('#suzgec button').click(); sessiz = performance.now() + 900; serit.scrollTo({ left: k.offsetLeft - serit.offsetLeft - 16, behavior: az.matches ? 'auto' : 'smooth' }); }
serit.addEventListener('scroll', () => { if (genis.matches) return; clearTimeout(seritSaat); seritSaat = setTimeout(() => { const son = serit.scrollWidth - serit.clientWidth, g = gorunen(); if (son < 8) return; seritYeri = serit.scrollLeft; if (performance.now() < sessiz) return; adaSec(g[Math.round(serit.scrollLeft / son * (g.length - 1))].dataset.id); }, 110); }, { passive: true });
$('#butun').onclick = () => adaSec('');

// ---- ada
let ada = null, adaYer = '', durgun = false, gorunur = true; const durgunR = $('#durgun'), tuval = $('#tuval'), tabKat = $('#tabelalar'), GENEL = { genis: /*G*/{"iz": [702, 410], "garaj": [1043, 530], "snow": [1342, 242], "hotel": [1589, 390], "yenilikler": [1313, 719], "yapimcilar": [1234, 838]}/*g*/, dar: /*D*/{"iz": [214, 513], "garaj": [546, 644], "snow": [822, 353], "hotel": [1071, 535], "yenilikler": [796, 830], "yapimcilar": [721, 946]}/*d*/ };
const px = a => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(a)) || 0; let olcu = null; addEventListener('resize', () => olcu = null);
// 3B görüşün arayüzden boş kalan yeri (her karede sorulur, o yüzden saklanır); kose: sol üstteki levhanın kapladığı yer
function bosluk(ad) { olcu ??= { dip: innerWidth < 700 ? 22 : 0, pano: px('--pano'), serit: px('--serit'), kose: [$('.giris').offsetWidth + 19, $('.giris').offsetHeight + 72] };
  return genis.matches ? (ad ? { ust: 0, alt: 0, sol: 0, sag: olcu.pano } : { ust: 40, alt: olcu.serit, sol: 0, sag: 0 }) : { ust: ad ? 24 : 62, alt: ad ? 0 : olcu.dip, sol: 0, sag: 0, kose: olcu.kose }; }
function adaSec(ad) { adaYer = ad; if (genis.matches || ad !== 'yenilikler') $('#butun').hidden = !ad || genis.matches; if (ada) ada.sec(ad); if (durgun) durgunKoy(); }
function adaDurum() { ada?.calis(gorunur && !buyuk.open && !(pano.open && !genis.matches)); }
new IntersectionObserver(g => { gorunur = g[0].isIntersecting; adaDurum(); }).observe($('#ada'));

function durgunKoy() { const b = durgunR.getBoundingClientRect(), d = b.width / b.height < 1.45, src = adaYer ? `kare/${adaYer}.webp` : `kare/genel-${d ? 'dar' : 'genis'}.webp`; if (!durgunR.src.endsWith(src)) durgunR.src = src; durgunR.classList.add('var');
  const [w, h] = d ? [1200, 1200] : [2200, 1000], o = Math.max(b.width / w, b.height / h), yer = GENEL[d ? 'dar' : 'genis']; for (const t of tabelalar) { const p = yer[t.ad]; t.el.hidden = !!adaYer || !p; if (!p) continue; const x = (p[0] - w / 2) * o + b.width / 2, y = t.a.offsetWidth / 2 + 8; t.el.style.transform = `translate(${x.toFixed(1)}px,${((p[1] - h / 2) * o + b.height / 2).toFixed(1)}px)`; t.a.style.marginLeft = Math.max(y, Math.min(b.width - y, x)) - x + 'px'; } tabKat.classList.add('var'); }
function durgunaGec() { durgun = true; ada?.calis(false); document.documentElement.classList.add('durgun'); durgunKoy(); new ResizeObserver(durgunKoy).observe(durgunR); }
const gpu = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };

(async () => {   // diskten çift tıkla açılan sayfada modül çalışmaz; paket tek düz betiktir
uygula(false);
if (az.matches || !gpu()) durgunaGec(); else {
  const ilk = genis.matches || oyun(simdiki.ad) ? simdiki.ad : ''; durgunR.src = ilk ? `kare/${ilk}.webp` : 'kare/acilis.webp'; durgunR.onload = () => durgunR.classList.add('var'); if (durgunR.complete && durgunR.naturalWidth) durgunR.onload();
  try { await Promise.race([Promise.all(['800 80px Overpass', '900 80px Overpass'].map(f => document.fonts.load(f, 'ZANİS'))), new Promise(r => setTimeout(r, 2500))]);
    olcu = null; const { adaKur } = await import('./ada/ada.js'), metin = Object.fromEntries(K.oyunlar.map(o => [o.id, o.ad])); metin.yapimcilar = K.yapimcilar.map(y => y.ad);
    ada = await adaKur({ tuval, metin, tabelalar, bosluk, dar: () => !genis.matches, hafif: matchMedia('(pointer: coarse)').matches || innerWidth < 1160, ilk, hazir: () => { performance.mark('ada-hazir'); tuval.classList.add('var'); setTimeout(() => { tabKat.classList.add('var'); durgunR.classList.remove('var'); }, ilk ? 200 : 1500); } });
    if (adaYer !== ilk) ada.sec(adaYer); adaDurum(); window.__ada = ada; az.addEventListener('change', () => { if (az.matches) durgunaGec(); });
    tuval.addEventListener('webglcontextlost', durgunaGec, { once: true });
  } catch (h) { console.warn('Ada açılamadı, durağan resme geçildi.', h); ada = null; durgunaGec(); }
}
})();
