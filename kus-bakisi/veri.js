// Üç tasarımın ortak içeriği. Yol'lar arcade/ klasörüne göredir; sayfa kendi önekini ekler ('../../').
window.KERKENEZ = {
  oyunlar: [
    { id: 'iz', ad: 'İZ', altAd: 'Neon Arena', tur: 'Arcade', yer: 'Tarayıcı ve telefon', surum: '3.0.0-beta.5', durum: 'Geliştiriliyor',
      kisa: 'İzini bırak, rakibini sıkıştır, hayatta kal.',
      uzun: 'Işıklı izler bırakan gemilerle oynanan bir arena oyunu. Arkadaşlarına altı haneli kodla oda kur ya da tek başına botlara karşı oyna.',
      ozellik: ['10 oyun modu', '2-4 kişilik internet odası', 'Dört seviyeli botlar', 'Harita editörü', 'Kariyer: altı gemi, altı iz stili', 'İlk açılıştan sonra internetsiz bot maçı'],
      kontrol: 'Mavi oyuncu W A S D, pembe oyuncu ok tuşları. Telefonda dokunmatik.',
      dugme: { yazi: 'Oyna', adres: 'https://zoro2kk.github.io/oyunlar/iz/?v=3.0.0-beta.5', indirme: false },
      not: 'Hesaplı Arena ve dereceli maçlar için ayrı sunucu gerekir.',
      kapak: 'iz-cover.jpg', resimler: [['iz-30-menu.png', 'Maç kurma ekranı'], ['iz-30-oda.png', 'Arkadaş odası ve sohbet'], ['iz-30-yaris.png', 'Dört kişilik yarış'], ['iz-30-kariyer.png', 'Kariyer: gemi ve iz seçimi']] },
    { id: 'garaj', ad: 'Garaj Kafe', altAd: '', tur: '3B yönetim', yer: 'Windows 10/11', surum: '0.1.0', durum: 'Geliştiriliyor',
      kisa: 'Dökük bir garajdan internet kafe çıkar.',
      uzun: 'Garajda yaşa, bilgisayarları parça parça topla, kendi internet kafeni kur. Arıza tamir et, borsada şansını dene, ekran kartlarınla kendi yapay zekânı eğit.',
      ozellik: ['8 parçadan bilgisayar toplama', 'Müşteriler, tamir ve satış işleri', '13 araştırmalı yapay zekâ laboratuvarı', '5 hisseli borsa', 'Borç, haciz ve batış', 'Gündüz ve gece'],
      kontrol: 'W A S D yürü, Shift koş, E kullan. Fareyle bak ve parça tak.',
      dugme: { yazi: 'İndir ve kur (83 MB)', adres: 'https://github.com/Zoro2kk/oyunlar/releases/download/garaj-kafe-v0.1.0/Garaj-Kafe-0.1.0-Kurulum.exe', indirme: true },
      not: 'Windows uyarı verirse önce “Ek bilgi”, sonra “Yine de çalıştır” seçeneğine bas.',
      kapak: 'garaj-cover.jpg', resimler: [['garaj-gunduz.jpg', 'Garajda bir öğleden sonra'], ['garaj-tezgah.jpg', 'Tezgâhta bilgisayar toplama'], ['garaj-musteri.jpg', 'Kapıda bekleyen müşteriler'], ['garaj-yz.jpg', 'Yapay zekâ eğitimi'], ['garaj-borsa.jpg', 'Borsa'], ['garaj-gece.jpg', 'Gece oynayanlar']] },
    { id: 'snow', ad: 'Snowpeak', altAd: '', tur: 'Simülasyon', yer: '', surum: '', durum: 'Geliştiriliyor',
      kisa: 'Karlı zirvede kendi dağ otelini işlet.',
      uzun: 'Karlı zirvelerde kendi dağ otelini işlet. Telesiyeji onar, pistte hızını dene ve Çamlık’a doğru yola çık.',
      ozellik: ['Dağ oteli işletmesi', 'Onarılacak telesiyej', 'Kayak pisti', 'Araçla Çamlık yolu'], kontrol: '', dugme: null, not: 'Henüz oynanabilir sürümü yok.',
      kapak: 'snow-cover.jpg', resimler: [['start.png', 'Snowpeak oteli'], ['ski.png', 'Kayak pisti'], ['drive.png', 'Çamlık yolu']] },
    { id: 'hotel', ad: 'Zoro Hotel', altAd: '', tur: 'Yönetim', yer: '', surum: '', durum: 'Prototip',
      kisa: 'Küçük bir oteli adım adım büyüt.',
      uzun: 'İlk misafirini karşıla, odalarını yenile ve teras kafeni aç. Küçük bir oteli adım adım büyüt.',
      ozellik: ['Misafir karşılama', 'Oda yenileme', 'Lobi dekorasyonu', 'Teras kafe'], kontrol: '', dugme: null, not: 'Henüz oynanabilir sürümü yok.',
      kapak: 'hotel-cover.jpg', resimler: [['4-dekorlu-lobi.png', 'Dekorlu lobi'], ['2-oyun.png', 'Resepsiyon']] }
  ],
  yapimcilar: [
    { ad: 'Zoro', oyunlar: ['hotel', 'snow', 'iz'], github: 'https://github.com/Zoro2kk' },
    { ad: 'Zanis', oyunlar: [], github: 'https://github.com/keremcan0911-code' },
    { ad: 'Samuray', oyunlar: ['iz', 'garaj'], github: 'https://github.com/SamurayJax' }
  ],
  yenilikler: [
    { tarih: '26 Aralık 2026', oyun: 'garaj', baslik: 'Garaj Kafe 0.1.0 çıktı', metin: 'İlk oynanabilir sürüm. Tek tıkla kurulur.' },
    { tarih: '24 Aralık 2026', oyun: 'iz', baslik: 'İZ 3.0.0-beta.5', metin: 'Odada konuk gemileri daha akıcı. FPS, ping ve bağlantı yolu görülebiliyor.' },
    { tarih: '24 Aralık 2026', oyun: 'iz', baslik: 'İZ 3.0.0-beta.4', metin: 'Her tur için hazır onayı, sohbetten oylama, internetsiz açılış.' },
    { tarih: '22 Aralık 2026', oyun: 'iz', baslik: 'İZ 2.0', metin: 'Dört bot seviyesi, eleme tekrarları ve maç istatistikleri.' }
  ]
};
