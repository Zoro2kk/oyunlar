/* Kerkenez'in bütün içeriği burada. Yollar arcade/ klasörüne göredir.
   Yeni oyun: aşağıya bir kayıt ekle, kapağı (2:1) ve ekran görüntülerini (16:9) bu klasöre koy.
   renk: { zemin, vurgu, ad } verirsen sayfa o oyunda bu renklere girer; altı haneli yazılır (#12343f).
   Kendi yazı tipi ve deseni olan özel bir dünya istersen stil.css başındaki .d-... bloklarına bak.
   gizli: true yazılan oyun hiçbir yerde görünmez. */
window.KERKENEZ = {
  oyunlar: [
    { id: 'iz', ad: 'İZ', altAd: 'Neon Arena', tur: 'Arcade', yer: 'Tarayıcı ve telefon', surum: '3.0.0-beta.5', durum: 'Geliştiriliyor',
      kisa: 'İzini bırak, rakibini sıkıştır, hayatta kal.',
      uzun: 'Işıklı izler bırakan gemilerle oynanan bir arena oyunu. Arkadaşlarına altı haneli kodla oda kur ya da tek başına botlara karşı oyna.',
      ozellik: ['10 oyun modu', '2-4 kişilik internet odası', 'Dört seviyeli botlar', 'Harita editörü', 'Kariyer: altı gemi, altı iz stili', 'İlk açılıştan sonra internetsiz bot maçı'],
      kontrol: 'Mavi oyuncu W A S D, pembe oyuncu ok tuşları. Telefonda dokunmatik.',
      dugme: { yazi: 'Oyna', adres: '../iz/?v=3.0.0-beta.5', indirme: false },
      not: 'Hesaplı Arena ve dereceli maçlar için ayrı sunucu gerekir.',
      rafResmi: 2, kapak: 'iz-cover.jpg', resimler: [['iz-30-menu.png', 'Maç kurma ekranı'], ['iz-30-oda.png', 'Arkadaş odası ve sohbet'], ['iz-30-yaris.png', 'Dört kişilik yarış'], ['iz-30-kariyer.png', 'Kariyer: gemi ve iz seçimi']] },
    { id: 'ralli', ad: 'Sisli Geçit', altAd: 'Zoro Ralli', tur: '4×4 arazi yarışı', yer: 'Windows 64 bit', surum: '', durum: 'Oynanabilir',
      renk: { zemin: '#101e23', vurgu: '#ffbe36', ad: '#f3f1df' }, odak: '70% 60%', odakDar: '73% 52%',
      kisa: 'Çamurda hızını koru, yokuşta düşük vitese geç.',
      uzun: 'Siyah 4×4’ün direksiyonuna geç ve 3 kilometrelik dağ etabında zamana karşı yarış. Şelalenin önündeki taşlı dereden geçerken su üstündeki kayalara dikkat et. Patika ikiye ayrıldığında hangi yoldan gideceğine sen karar ver.',
      ozellik: ['Sürücü koltuğundan sabit görüş', 'İkiye ayrılan dağ patikaları', 'Beş şelale', 'Çamurda saplanma ve kurtarma', '4H ve 4L sürüş modları', 'Kişisel süre rekoru'],
      kontrol: 'W gaz, S fren ve geri vites, A / D direksiyon. Boşluk fren, L düşük vites, F kurtarma, R yeniden başlatma, Esc ayarlar.',
      dugme: { yazi: 'Windows için indir (34 MB)', adres: 'Sisli-Gecit-Windows.zip', indirme: true },
      not: 'ZIP dosyasının tamamını bir klasöre çıkar. Klasördeki Ralli.exe dosyasını aç.',
      kapak: 'ralli-selale.jpg', rafResmi: 1, resimler: [['ralli-camur.jpg', 'Çamurlu tırmanış'], ['ralli-selale.jpg', 'Şelale ve dere geçişi'], ['ralli-patika.jpg', 'Kayalık sırtın ardındaki yol ayrımı'], ['ralli-dere.jpg', 'Taşların arasından 39 cm derinlikte su geçişi']] },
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
      kapak: 'hotel-cover.jpg', resimler: [['4-dekorlu-lobi.png', 'Dekorlu lobi'], ['2-oyun.png', 'Resepsiyon']] },
    { id: 'kasa', gizli: true, ad: 'Kasa Arkası', altAd: '', tur: 'Yönetim', yer: 'Tarayıcı', surum: '0.3.0', durum: 'Geliştiriliyor',
      renk: { zemin: '#22093f', vurgu: '#8ff0c8', ad: '#ffd9a0' }, odak: '50% 35%', odakDar: '78% 35%',
      kisa: 'Eski bir bilgisayardan mahallenin en iyi kafesine.',
      uzun: 'Eski bir bilgisayarla başla, mahallenin en iyi internet kafesini kur. Masaları istediğin gibi yerleştir, odaları süsle, çöpleri süpür. Para sıkışınca motora atlayıp kargo dağıt.',
      ozellik: ['Masaları sürükleyip çevirme', '20 süs, duvar ve zemin renkleri', 'Süpürgeyle temizlik', 'Motorla kargo oyunu'], kontrol: '',
      dugme: { yazi: 'Oyna', adres: '../kasa-arkasi/?v=0.3.0', indirme: false }, not: '',
      kapak: 'kasa-cover.jpg', resimler: [['kasa-salon.png', 'Süslenmiş salon'], ['kasa-yerlesim.png', 'Masa yerleşimi'], ['kasa-kargo.png', 'Kargo oyunu'], ['kasa-baslangic.png', 'Başlangıç']] }
  ],
  yapimcilar: [
    { ad: 'Zoro', oyunlar: ['ralli', 'hotel', 'snow', 'iz'], github: 'https://github.com/Zoro2kk' },
    { ad: 'Zanis', oyunlar: [], github: 'https://github.com/keremcan0911-code' },
    { ad: 'Samuray', oyunlar: ['iz', 'garaj', 'kasa'], github: 'https://github.com/SamurayJax' }
  ],
  // Siteye konmamış, indirilip denenen menüler. Liste boşsa bölüm sayfada hiç görünmez.
  denemeler: [
    { ad: 'Kuş Bakışı menüsü', metin: 'Her oyun, yukarıdan bakılan bir adada kendi yapısı olarak duruyor. Windows bilgisayarına kurulur, kısayolu masaüstüne gelir ve tarayıcında açılır.', resim: 'deneme-kus-bakisi.jpg', alt: 'Oyunların bir adada yapılar olarak durduğu menü',
      adres: 'https://github.com/Zoro2kk/oyunlar/releases/download/menu-denemesi-v0.1.0/Kerkenez-Menu-Denemesi-0.1.0-Kurulum.exe', boyut: '12 MB', kod: 'https://github.com/Zoro2kk/oyunlar/tree/menu-denemeleri' }
  ],
  yenilikler: [
    { tarih: '27 Aralık 2026', oyun: 'ralli', baslik: 'Sisli Geçit Windows’ta', metin: 'Sürücü koltuğundan 3 kilometrelik dağ etabına çık. İki patikayı da dene, en iyi süreni bul.' },
    { tarih: '26 Aralık 2026', oyun: 'garaj', baslik: 'Garaj Kafe 0.1.0 çıktı', metin: 'İlk oynanabilir sürüm. Tek tıkla kurulur.' },
    { tarih: '24 Aralık 2026', oyun: 'iz', baslik: 'İZ 3.0.0-beta.5', metin: 'Odada konuk gemileri daha akıcı. FPS, ping ve bağlantı yolu görülebiliyor.' },
    { tarih: '24 Aralık 2026', oyun: 'iz', baslik: 'İZ 3.0.0-beta.4', metin: 'Her tur için hazır onayı, sohbetten oylama, internetsiz açılış.' },
    { tarih: '22 Aralık 2026', oyun: 'iz', baslik: 'İZ 2.0', metin: 'Dört bot seviyesi, eleme tekrarları ve maç istatistikleri.' }
  ]
};
