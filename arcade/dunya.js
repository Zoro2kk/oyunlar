/* Sayfa çizilmeden önce çalışır: gizli oyunları listeden çıkarır, stil.css'te kendi dünyası
   olmayan oyunlara veri.js'teki üç renkten (zemin, vurgu, ad) bir dünya kurar. */
(() => {
  const K = window.KERKENEZ, HAZIR = ['iz', 'garaj', 'snow', 'hotel'];
  K.oyunlar = K.oyunlar.filter(o => !o.gizli);
  const var_ = id => K.oyunlar.some(o => o.id === id);
  K.yapimcilar.forEach(k => k.oyunlar = k.oyunlar.filter(var_));
  K.yenilikler = K.yenilikler.filter(y => var_(y.oyun));

  const isik = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const acikMi = h => isik(h) > .18, uste = h => acikMi(h) ? '#17131f' : '#ffffff';
  const kural = o => {
    const { zemin, vurgu, ad } = { zemin: '#12343f', vurgu: '#ffcf5a', ad: '#ffe3a1', ...o.renk }, metin = uste(zemin);
    const kelime = o.ad.split(' '), uzun = Math.max(4, ...kelime.map(k => k.length)), kat = kelime.length;
    const boy = (en, yuk) => `min(${(en / (uzun * .66)).toFixed(2)}vw, ${(yuk / kat).toFixed(1)}svh)`;
    const esik = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 72' preserveAspectRatio='none'%3E%3Cpath fill='%23${vurgu.slice(1)}' d='M0 73V40L1200 0V73Z'/%3E%3C/svg%3E")`;
    return `.d-${o.id}{--zemin:${zemin};--yuzey:color-mix(in srgb,${zemin} 86%,${metin});--metin:${metin};--soluk:color-mix(in srgb,${metin} 76%,${zemin});--cizgi:color-mix(in srgb,${zemin} 64%,${metin});
--vurgu:${vurgu};--vurgu-metin:${uste(vurgu)};--ad-renk:${ad};--sirt:${vurgu};--sirt-metin:${uste(vurgu)};--bant:${vurgu};--bant-metin:${uste(vurgu)};
--yazi-ad:"Onest","Segoe UI",sans-serif;--ad-kalin:700;--ad-stil:normal;--ad-aralik:-.045em;--ad-satir:1;--ad-yer:end;--ad-boy:${boy(44, 40)};--ad-boy-dar:${boy(86, 24)};--sirt-boy:${Math.min(.2, 1.2 / o.ad.length).toFixed(3)};
--kose:10px;--odak:${o.odak || '50% 40%'};--odak-dar:${o.odakDar || o.odak || '60% 40%'};--odak-yuz:50% 50%;--perde-x:0;--perde-sol:linear-gradient(90deg,#0000 0,#0003 24%,#000 58%);--perde-ad:linear-gradient(#000,#000);--perde-dar:linear-gradient(25deg,#0003 42%,#000 58%);
--isaret:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='12' r='8'/%3E%3C/svg%3E");--esik-en:100%;--esik-boy:72px;--esik:${esik}}
html.d-${o.id}{color-scheme:${acikMi(zemin) ? 'light' : 'dark'}} .d-${o.id} .galeri img{border-radius:10px}
@media (prefers-reduced-motion:no-preference){html.d-${o.id}::view-transition-new(root){animation-name:sayfa-ac}}`;
  };
  const yeni = K.oyunlar.filter(o => !HAZIR.includes(o.id));
  if (yeni.length) document.head.append(Object.assign(document.createElement('style'), { textContent: yeni.map(kural).join('\n') }));

  /* Adresteki oyunun kılığı ilk çizimden önce giyilir. */
  document.documentElement.className = 'd-' + (K.oyunlar.find(o => '#' + o.id === location.hash) || K.oyunlar[0]).id;
})();
