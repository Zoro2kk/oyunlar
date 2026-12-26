(() => {
  const { oyunlar, yapimcilar, yenilikler } = window.KERKENEZ, ON = '';
  const $ = id => document.getElementById(id), kok = document.documentElement;
  const kac = s => String(s).replace(/[&<>"]/g, k => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[k]));
  const adres = a => /^https?:/.test(a) ? a : ON + a;
  const bul = id => oyunlar.find(o => o.id === id);
  const azalt = matchMedia('(prefers-reduced-motion: reduce)');
  const buyukHarf = s => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
  let secili = null, suzgec = 'Hepsi', sira = 0, gecis = null, sonKayit = 0;

  /* Raf */
  const suzgecler = { Hepsi: () => true, Oynanabilir: o => !!o.dugme };
  for (const o of oyunlar) suzgecler[o.durum] ??= x => x.durum === o.durum;
  /* Seçilen kutu, kapağın aynısını değil oyunun içinden bir kareyi gösterir. */
  const yuz = o => ON + o.resimler[o.rafResmi || 0][0];
  const raftakiler = () => oyunlar.filter(suzgecler[suzgec]);

  $('raf').innerHTML = oyunlar.map(o => `<li data-id="${o.id}"><button type="button" class="kutu d-${o.id}" data-id="${o.id}">
    <span class="sirt" style="view-transition-name:sirt-${o.id}"><span class="oyun-adi">${kac(o.ad)}</span></span><img class="yuz" alt="" width="1600" height="900" decoding="async"></button></li>`).join('');
  $('suz').innerHTML = Object.keys(suzgecler).map(s => `<button type="button" aria-pressed="${s === suzgec}">${kac(s)}</button>`).join('');

  function rafCiz() {
    const var_ = raftakiler();
    $('raf').classList.toggle('cok', var_.length > 4);
    for (const li of $('raf').children) {
      const b = li.firstElementChild, bu = li.dataset.id === secili.id;
      li.hidden = !var_.some(o => o.id === li.dataset.id);
      if (bu) { b.setAttribute('aria-current', 'true'); b.querySelector('img').src = yuz(secili); } else b.removeAttribute('aria-current');
    }
    for (const b of $('suz').children) b.setAttribute('aria-pressed', b.textContent === suzgec);
    /* Raf sığmıyorsa seçilen kutu ortaya gelir. */
    const r = $('raf'), li = r.querySelector(`li[data-id="${secili.id}"]`);
    r.scrollLeft = li.offsetLeft - (r.clientWidth - li.offsetWidth) / 2;
  }

  /* Kontroller: cümleyi parçalara ayırır, tanıdığı tuşu çizer, kalan sözü altına yazar. */
  const ok = d => `<span class="tus"><svg viewBox="0 0 24 24"><path d="${d}"/></svg></span>`;
  const tus = t => `<span class="tus">${kac(t)}</span>`;
  const CIZIM = {
    wasd: `<div class="tuslar capraz" role="img" aria-label="W A S D tuşları">${'WASD'.split('').map(tus).join('')}</div>`,
    oklar: `<div class="tuslar capraz" role="img" aria-label="Ok tuşları">${['M12 20V4m-7 7 7-7 7 7', 'M20 12H4m7-7-7 7 7 7', 'M12 4v16m-7-7 7 7 7-7', 'M4 12h16m-7-7 7 7-7 7'].map(ok).join('')}</div>`,
    fare: '<svg class="cizim" viewBox="0 0 40 56" role="img" aria-label="Fare"><path class="dolu" d="M19 3v18H4v-3A15 15 0 0 1 19 3Z"/><rect x="3" y="2" width="34" height="52" rx="17"/><path d="M3 22h34M20 2v20"/></svg>',
    dokun: '<svg class="cizim" viewBox="0 0 92 56" role="img" aria-label="Telefon ekranı"><rect x="2" y="5" width="88" height="46" rx="8"/><circle class="dolu" cx="26" cy="31" r="7"/><circle cx="26" cy="31" r="12"/><path d="M56 31h20m-7-7 7 7-7 7"/></svg>'
  };
  const RENK = { mavi: '#56e7ff', pembe: '#ff7ad2' };
  function kontroller(metin) {
    return metin.split(/[,.](?:\s+|$)/).filter(Boolean).map(p => {
      let cizim = '', m, soz = p;
      if (/W A S D/.test(p)) { cizim = CIZIM.wasd; soz = p.replace(/W A S D/, ''); }
      else if (/ok tuşları/i.test(p)) { cizim = CIZIM.oklar; soz = p.replace(/ok tuşları/i, ''); }
      else if (m = p.match(/^(Shift|Ctrl|Boşluk|Enter|Esc|Tab|[A-ZÇĞİÖŞÜ])\s+/)) { cizim = `<div class="tuslar">${tus(m[1])}</div>`; soz = p.slice(m[0].length); }
      else if (/^fare/i.test(p)) cizim = CIZIM.fare;
      else if (/dokunmatik/i.test(p)) cizim = CIZIM.dokun;
      const renk = RENK[p.split(' ')[0].toLocaleLowerCase('tr')];
      return `<li${renk ? ` style="--tus:${renk}"` : ''}>${cizim}${kac(buyukHarf(soz.trim()))}</li>`;
    }).join('');
  }

  /* 3 resim: bir iri, iki ufak. 6 resim: aynı dizilim, ikincisi aynadan. Ötekiler yan yana. */
  const yer = (i, n) => n % 3 ? '' : i % 3 ? 'ufak' : i % 6 ? 'iri sag' : 'iri';

  function sayfaCiz() {
    const o = secili, d = o.dugme;
    kok.className = `d-${o.id}` + (kok.classList.contains('asagi') ? ' asagi' : '') + ' hazir';
    document.title = `${o.ad} | Kerkenez`;
    $('kapak').src = ON + o.kapak;
    $('ad').textContent = o.ad; $('altAd').textContent = o.altAd; $('kisa').textContent = o.kisa;
    $('ustAd').textContent = o.ad; $('ustAd').className = 'ust-ad oyun-adi';
    const ana = d ? `<a class="dugme" href="${kac(adres(d.adres))}">${kac(d.yazi)}</a>` : '';
    $('eylem').innerHTML = ana + `<a class="${d ? 'ikincil' : 'dugme cerceve'}" href="#ayrinti">Ayrıntılar</a>` + (d ? '' : `<p class="yok">${kac(o.not)}</p>`) + (d?.indirme && o.not ? `<p class="uyari">${kac(o.not)}</p>` : '');
    $('ustDugme').hidden = !d;
    if (d) { $('ustDugme').href = adres(d.adres); $('ustDugme').textContent = d.indirme ? 'İndir' : d.yazi; $('ustDugme').setAttribute('aria-label', `${o.ad}: ${d.yazi}`); }
    $('kunye').innerHTML = [['Tür', o.tur], ['Yer', o.yer], ['Sürüm', o.surum], ['Durum', o.durum]].filter(x => x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${kac(b)}</dd></div>`).join('');
    const n = o.resimler.length;
    $('ayrinti').innerHTML = `<div class="arka"><h2 class="arka-ad oyun-adi">${kac(o.ad)}</h2><div><p class="uzun">${kac(o.uzun)}</p>${d && !d.indirme && o.not ? `<p class="not">${kac(o.not)}</p>` : ''}</div>
      <ul class="ozellik" aria-label="Özellikler">${o.ozellik.map(x => `<li>${kac(x)}</li>`).join('')}</ul></div>
      <div class="bolum"><div class="galeri g${n}">${o.resimler.map(([r, y], i) => `<figure class="${yer(i, n)}"><button type="button" data-resim="${i}" aria-label="${kac(y)}, büyüt"><img src="${ON + r}" alt="" width="1600" height="900" loading="lazy" decoding="async"></button><figcaption>${kac(y)}</figcaption></figure>`).join('')}</div></div>
      ${o.kontrol ? `<div class="bolum kontroller"><h2>Kontroller</h2><ul>${kontroller(o.kontrol)}</ul></div>` : ''}`;
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(kok).getPropertyValue('--zemin').trim();
    rafCiz();
  }

  /* Yalnız rafta yanında duranlar önceden iner; raf büyüse de açılış ağırlaşmaz. */
  const komsular = () => { const r = raftakiler(), i = r.indexOf(secili); for (const o of [r[i + 1], r[i - 1]]) if (o) hazirla(o); };
  const hazirla = o => Promise.all([ON + o.kapak, yuz(o)].map(a => { const r = new Image(); r.src = a; return r.decode().catch(() => {}); }));

  /* Tek geçiş: durum hemen değişir, çizim yalnız en son seçime yapılır; süren geçiş kesilir. */
  async function sec(id, { yaz = true, yukari = false } = {}) {
    const o = bul(id); if (!o) return;
    if (!suzgecler[suzgec](o)) suzgec = 'Hepsi';
    if (yaz && location.hash !== '#' + id) {
      const simdi = Date.now();
      history[simdi - sonKayit < 900 ? 'replaceState' : 'pushState'](null, '', '#' + id);
      sonKayit = simdi;
    }
    if (secili === o) { rafCiz(); if (yukari) scrollTo({ top: 0 }); return; }
    secili = o;
    const bu = ++sira, odakRafta = $('raf').contains(document.activeElement);
    await Promise.race([Promise.all([hazirla(o), document.fonts.ready]), new Promise(r => setTimeout(r, 600))]);
    if (bu !== sira) return;
    const ciz = () => {
      sayfaCiz();
      if (yukari) { scrollTo({ top: 0, behavior: 'instant' }); $('ad').tabIndex = -1; $('ad').focus({ preventScroll: true }); }
      if (odakRafta) $('raf').querySelector(`button[data-id="${o.id}"]`).focus({ preventScroll: true });
      $('duyuru').textContent = `${o.ad} seçildi`;
      komsular();
    };
    gecis?.skipTransition();
    if (!document.startViewTransition || azalt.matches || document.hidden) return ciz();
    const g = gecis = document.startViewTransition(ciz);
    for (const s of [g.ready, g.updateCallbackDone, g.finished]) s.catch(() => {});
    g.finished.finally(() => { if (gecis === g) gecis = null; }).catch(() => {});
  }
  function kay(yon) {
    const r = raftakiler(), i = r.indexOf(secili) + yon;
    if (!r[i]) return false;
    sec(r[i].id); return true;
  }

  /* Girdiler */
  $('raf').addEventListener('click', e => { const b = e.target.closest('.kutu'); if (b) sec(b.dataset.id); });
  $('suz').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    suzgec = b.textContent;
    const r = raftakiler();
    if (r.includes(secili)) rafCiz(); else sec(r[0].id);
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); if ($('menu').matches(':popover-open')) $('menu').hidePopover();
    if (a.dataset.oyun) return sec(a.dataset.oyun, { yukari: true });
    /* Sayfa içi bağlantı adresteki oyunu silmesin: kaydır, odağı taşı, adrese dokunma. */
    const h = document.querySelector(a.getAttribute('href'));
    h.scrollIntoView(); h.tabIndex = -1; h.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', e => {
    if (!/^Arrow(Left|Right)$/.test(e.key) || e.altKey || e.ctrlKey || e.metaKey || $('buyut').open || e.target.closest('[role=tablist]')) return;
    if (scrollY > innerHeight * .6) return;
    e.preventDefault(); kay(e.key === 'ArrowRight' ? 1 : -1);
  });
  let bekle = 0;
  $('raf').addEventListener('wheel', e => {
    if (e.ctrlKey) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY, simdi = Date.now();
    if (simdi < bekle) return e.preventDefault();
    if (Math.abs(d) < 8) return;
    if (kay(Math.sign(d))) { e.preventDefault(); bekle = simdi + 420; }
  }, { passive: false });
  let dx, dy;
  $('sahne').addEventListener('touchstart', e => { dx = e.touches[0].clientX; dy = e.touches[0].clientY; }, { passive: true });
  $('sahne').addEventListener('touchend', e => {
    const t = e.changedTouches[0], x = t.clientX - dx, y = t.clientY - dy;
    if (Math.abs(x) > 44 && Math.abs(x) > Math.abs(y) * 1.5) kay(x < 0 ? 1 : -1);
  }, { passive: true });
  new IntersectionObserver(([g]) => kok.classList.toggle('asagi', !g.isIntersecting), { rootMargin: '-72px 0px 0px' }).observe($('eylem'));

  /* Büyük resim */
  const kutu = $('buyut'), serit = $('serit');
  let resimNo = 0;
  function resimYaz() {
    const r = secili.resimler;
    $('buyutYazi').innerHTML = `${kac(r[resimNo][1])}<span>${resimNo + 1} / ${r.length}</span>`;
    /* disabled odağı düşürür; düğme yerinde kalır, yalnız etkisizdir. */
    $('onceki').setAttribute('aria-disabled', !resimNo); $('sonraki').setAttribute('aria-disabled', resimNo === r.length - 1);
    yaklas(false);
  }
  /* Dik ekranda yatay resim küçük kalır: yakınlaşınca boyu doldurur, yana kaydırılır. */
  function yaklas(ac) {
    for (const d of serit.children) d.classList.toggle('yakin', ac && d === serit.children[resimNo]);
    serit.classList.toggle('dur', ac); $('yakin').setAttribute('aria-pressed', ac);
    if (ac) { const d = serit.children[resimNo]; d.scrollLeft = (d.scrollWidth - d.clientWidth) / 2; }
  }
  const yakinMi = () => $('yakin').getAttribute('aria-pressed') === 'true';
  function resme(i, aninda) {
    if (i < 0 || i >= secili.resimler.length) return;
    resimNo = i; resimYaz();
    serit.scrollTo({ left: i * serit.clientWidth, behavior: aninda || azalt.matches ? 'instant' : 'smooth' });
  }
  $('ayrinti').addEventListener('click', e => {
    const b = e.target.closest('[data-resim]'); if (!b) return;
    serit.innerHTML = secili.resimler.map(([r, y]) => `<div><img src="${ON + r}" alt="${kac(y)}" decoding="async"></div>`).join('');
    for (const i of serit.querySelectorAll('img')) { const o = () => i.naturalWidth && i.style.setProperty('--oran', i.naturalWidth / i.naturalHeight); i.onload = o; o(); }
    history.pushState({ buyut: true }, '');
    kutu.showModal(); resme(+b.dataset.resim, true);
  });
  let dur;
  serit.addEventListener('scroll', () => { clearTimeout(dur); dur = setTimeout(() => { const i = Math.round(serit.scrollLeft / serit.clientWidth); if (kutu.open && i !== resimNo) { resimNo = i; resimYaz(); } }, 90); }, { passive: true });
  addEventListener('resize', () => { if (kutu.open) resme(resimNo, true); });
  $('onceki').onclick = () => resme(resimNo - 1); $('sonraki').onclick = () => resme(resimNo + 1); $('kapat').onclick = () => kutu.close();
  $('yakin').onclick = () => yaklas(!yakinMi());
  serit.addEventListener('click', e => { if (e.target.matches('img') && $('yakin').offsetWidth) yaklas(!yakinMi()); });
  document.addEventListener('keydown', e => {
    if (!kutu.open) return;
    const y = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (y) { e.preventDefault(); resme(resimNo + y); }
    if (e.key !== 'Tab') return;
    const d = [...kutu.querySelectorAll('button')].filter(b => b.offsetWidth), i = d.indexOf(document.activeElement);
    e.preventDefault(); d[i < 0 ? (e.shiftKey ? d.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + d.length) % d.length].focus();
  });
  kutu.addEventListener('close', () => { if (history.state?.buyut) history.back(); });

  addEventListener('popstate', () => {
    if (kutu.open && !history.state?.buyut) kutu.close();
    const id = location.hash.slice(1);
    if (bul(id)) sec(id, { yaz: false }); else if (!id) sec(oyunlar[0].id, { yaz: false });
  });

  /* Yenilikler */
  $('yenListe').innerHTML = yenilikler.map((y, i) => { const o = bul(y.oyun);
    return `<li class="d-${o.id}"><a href="#${o.id}" data-oyun="${o.id}"><span class="etiket" aria-hidden="true"><span class="oyun-adi">${kac(o.ad)}</span></span>${i ? '' : `<img src="${ON + o.resimler.at(-1)[0]}" alt="" width="1600" height="900" loading="lazy" decoding="async">`}<span class="yazi"><h3>${kac(y.baslik)}</h3><p>${kac(y.metin)}</p></span><time>${kac(y.tarih)}</time></a></li>`; }).join('');

  /* Denemeler */
  const denemeler = window.KERKENEZ.denemeler || [];
  $('denemeler').hidden = !denemeler.length;
  if (!denemeler.length) document.querySelectorAll('a[href="#denemeler"]').forEach(a => a.remove());
  $('denListe').innerHTML = denemeler.map(d => `<li><img src="${ON + d.resim}" alt="${kac(d.alt)}" width="1440" height="650" loading="lazy" decoding="async"><div><h3>${kac(d.ad)}</h3><p>${kac(d.metin)}</p><p class="is"><a class="dugme" href="${kac(d.adres)}">İndir ve kur (${kac(d.boyut)})</a><a class="kod" href="${kac(d.kod)}" target="_blank" rel="noopener">Kaynak kodu</a></p><p class="uyari">Windows uyarı verirse önce “Ek bilgi”, sonra “Yine de çalıştır” seçeneğine bas.</p></div></li>`).join('');

  /* Yapımcılar */
  $('kisiler').innerHTML = yapimcilar.map((k, i) => `<button type="button" role="tab" id="k${i}" aria-controls="kisi">${kac(k.ad)}</button>`).join('');
  function kisiSec(i, odak) {
    const k = yapimcilar[i];
    [...$('kisiler').children].forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; if (odak && i === j) b.focus(); });
    $('kisi').setAttribute('aria-labelledby', 'k' + i);
    $('kisi').innerHTML = (k.oyunlar.length ? `<ul class="tahta">${k.oyunlar.map(bul).map(o => `<li><a class="kap d-${o.id}" href="#${o.id}" data-oyun="${o.id}" aria-label="${kac(o.ad)}"><span class="sirt"><span class="oyun-adi">${kac(o.ad)}</span></span><img src="${ON + o.kapak}" alt="" loading="lazy" decoding="async" width="1774" height="887"></a></li>`).join('')}</ul>` : '<p class="tahta bos">Şu an yayında oyunu yok.</p>')
      + (k.github ? `<a class="git" href="${kac(k.github)}" target="_blank" rel="noopener">${kac(k.ad)}, GitHub’da</a>` : '');
  }
  $('kisiler').addEventListener('click', e => { const i = [...$('kisiler').children].indexOf(e.target.closest('button')); if (i >= 0) kisiSec(i); });
  $('kisiler').addEventListener('keydown', e => {
    const y = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!y) return; e.preventDefault();
    kisiSec(([...$('kisiler').children].indexOf(document.activeElement) + y + yapimcilar.length) % yapimcilar.length, true);
  });
  kisiSec(0);
  $('dipYazi').textContent = `Kerkenez oyunlarını ${new Intl.ListFormat('tr').format(yapimcilar.map(k => k.ad))} yapıyor.`;

  /* Açılış */
  if (history.state?.buyut) history.replaceState(null, '');
  $('rafAlani').style.setProperty('--n', Math.max(4, oyunlar.length));
  secili = bul(location.hash.slice(1)) || oyunlar[0];
  sayfaCiz();
  addEventListener('load', () => (window.requestIdleCallback || setTimeout)(() => {
    komsular();
    for (const s of ['1em Bungee', 'italic 700 1em "Chakra Petch"', '1em Limelight', '1em "Titan One"']) document.fonts.load(s, 'İZş').catch(() => {});
  }));
})();
