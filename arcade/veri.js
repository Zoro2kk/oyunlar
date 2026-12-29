window.KERKENEZ = {
  oyunlar: [
    { id: 'iz', kod: 'https://github.com/Zoro2kk/oyunlar/tree/main/iz', ad: 'İZ', altAd: 'Neon Arena', tur: 'Arcade', yer: 'Tarayıcı ve telefon', surum: '3.0.0-beta.5', durum: 'Geliştiriliyor',
      kisa: 'İzini bırak, rakibini sıkıştır, hayatta kal.',
      uzun: 'Işıklı izler bırakan gemilerle oynanan bir arena oyunu. Arkadaşlarına altı haneli kodla oda kur ya da tek başına botlara karşı oyna.',
      ozellik: ['10 oyun modu', '2-4 kişilik internet odası', 'Dört seviyeli botlar', 'Harita editörü', 'Kariyer: altı gemi, altı iz stili', 'İlk açılıştan sonra internetsiz bot maçı'],
      kontrol: 'Mavi oyuncu W A S D, pembe oyuncu ok tuşları. Telefonda dokunmatik.',
      dugme: { yazi: 'Oyna', adres: '../iz/?v=3.0.0-beta.5', indirme: false },
      not: 'Hesaplı Arena ve dereceli maçlar için ayrı sunucu gerekir.',
      rafResmi: 2, kapak: 'iz-cover.jpg', resimler: [['iz-30-menu.png', 'Maç kurma ekranı'], ['iz-30-oda.png', 'Arkadaş odası ve sohbet'], ['iz-30-yaris.png', 'Dört kişilik yarış'], ['iz-30-kariyer.png', 'Kariyer: gemi ve iz seçimi']] },
    { id: 'ralli', ad: 'Sisli Geçit', altAd: 'Akış · Zoro Ralli', tur: '4×4 arazi sürüşü', yer: 'Windows 64 bit', surum: 'v1.1.0', durum: 'Oynanabilir',
      renk: { zemin: '#101e23', vurgu: '#ffbe36', ad: '#f3f1df' }, odak: '70% 60%', odakDar: '73% 52%',
      kisa: 'Tipide yolu bul. Arkadaşın kara saplanırsa in, halatı bağla ve vinçle çek.',
      uzun: 'Kuzgun, Doruk veya Amarok ile 3 kilometrelik dağ geçidinde tek başına süre tut. İki kişilik sürüşte aynı patikaya çıkın. Lastikler karı ezer, derin karda çekiş azalır. Araçtan inip halatı bir ağaca ya da arkadaşının çeki halkasına bağlayabilirsin.',
      ozellik: ['Tek oyuncu', 'Davetle 2 kişi', '3 arazi aracı', 'Ön ve arka çeki halkaları', 'Yoğun tipi ve sis', 'Ayarlanabilir grafikler'],
      kontrol: 'W A S D sürüş, Boşluk fren, L düşük vites, C kamera. E in ve bin, Q kancayı kullan, Y çekişi onayla, G vinci sar. F1 grafik ayarları, F9 FPS. Garajda O ile oda aç.',
      dugme: { yazi: 'Windows indir · 38,6 MB', adres: 'sisli-gecit/Sisli-Gecit-Akis-1.1.0-Windows.zip', indirme: true },
      karsilastirma: [
        { kare: 'yokus', ad: 'Yokuş', nokta: '33 m', eski: 'Siyah 4×4 ile çamurlu orman yolunda tırmanış', yeni: 'Kuzgun’un silecekleri arasından görünen buzlu yokuş',
          metin: 'İlk sürümde yokuşu aşmak için çamurda hızını koruyordun. Şimdi aynı virajda buz var. Tipide yolun kenarını reflektörlerden takip ediyorsun.' },
        { kare: 'dere', ad: 'Dere geçişi', nokta: '76 m', eski: 'Şelale ve su içindeki kaya sürücü koltuğundan görünüyor', yeni: 'Kuzgun’un ön camından tipide dere geçişi',
          metin: 'Su iki karede de 39 cm derinliğinde. İlk sürümde suyun ortasındaki kaya açıkça görünüyor. Akış’ta tipiden karşı kıyıyı bile seçmek zor.' },
        { kare: 'ayrim', ad: 'Yol ayrımı', nokta: '140 m', eski: 'Çam ağaçlarının arasından ayrılan iki toprak yol', yeni: 'Tipi içinde Amarok’un haritasında görünen iki patika',
          metin: 'İki patika ilk oyunda da vardı. Şimdi sis yolu kapattığında Amarok’un ekranından ayrımı ve kalan 2.860 metreyi görebiliyorsun.' },
        { kare: 'garaj', ad: 'Garaj', nokta: 'Başlangıç', eski: 'İlk Sisli Geçit menüsünde yarış, ayarlar ve çıkış seçenekleri', yeni: 'Akış garajında üç araç, ortak sürüş ve kurtarma seçenekleri',
          metin: 'İlk sürümde tek araçla zamana karşı yarışıyordun. Şimdi üç araçtan birini seçebilir, arkadaşınla aynı etaba çıkıp kara saplanan aracı vinçle kurtarabilirsin.' }
      ],
      kaynak: { indirme: true, yazi: 'Unity kaynakları · ZIP', adres: 'sisli-gecit/Sisli-Gecit-Akis-1.1.0-Unity.zip' },
      not: 'Windows ZIP’inin tamamını bir klasöre çıkar ve Ralli.exe’yi aç. Oynamak için Unity gerekmez. İki oyuncunun da v1.1.0 kullanması ve aynı ağa veya ortak bir aktarıcıya erişmesi gerekir. Bağlantı adımları README.md içinde.',
      kapak: 'sisli-gecit/akis-arazi.jpg', rafResmi: 0, resimler: [
        ['sisli-gecit/akis-yol.jpg', 'İki kişilik sürüş'],
        ['sisli-gecit/akis-vinc.jpg', 'Kuzgun’u vinçle kurtarma'],
        ['sisli-gecit/akis-arazi.jpg', 'Buzlu yolda Amarok'],
        ['sisli-gecit/akis-kokpit.jpg', 'Tipide kokpit görüşü'],
        ['sisli-gecit/akis-yaya.jpg', 'Kancayı taşıyan sürücü'],
        ['sisli-gecit/akis-ayar.jpg', 'Grafik ayarları']
      ] },
    { id: 'garaj', kod: 'https://github.com/Zoro2kk/oyunlar/tree/main/garaj-kafe', ad: 'Garaj Kafe', altAd: '', tur: '3B yönetim', yer: 'Windows 10/11', surum: '0.1.0', durum: 'Geliştiriliyor',
      kisa: 'Dökük bir garajdan internet kafe çıkar.',
      uzun: 'Garajda yaşa, bilgisayarları parça parça topla, kendi internet kafeni kur. Arıza tamir et, borsada şansını dene, ekran kartlarınla kendi yapay zekânı eğit.',
      ozellik: ['8 parçadan bilgisayar toplama', 'Müşteriler, tamir ve satış işleri', '13 araştırmalı yapay zekâ laboratuvarı', '5 hisseli borsa', 'Borç, haciz ve batış', 'Gündüz ve gece'],
      kontrol: 'W A S D yürü, Shift koş, E kullan. Fareyle bak ve parça tak.',
      dugme: { yazi: 'Windows indir · 83 MB', adres: 'https://github.com/Zoro2kk/oyunlar/releases/download/garaj-kafe-v0.1.0/Garaj-Kafe-0.1.0-Kurulum.exe', indirme: true },
      not: 'Windows kurulum dosyasını indir. Kurulum tamamlandığında masaüstü kısayolundan başlat.',
      kapak: 'garaj-cover.jpg', resimler: [['garaj-gunduz.jpg', 'Garajda bir öğleden sonra'], ['garaj-tezgah.jpg', 'Tezgâhta bilgisayar toplama'], ['garaj-musteri.jpg', 'Kapıda bekleyen müşteriler'], ['garaj-yz.jpg', 'Yapay zekâ eğitimi'], ['garaj-borsa.jpg', 'Borsa'], ['garaj-gece.jpg', 'Gece oynayanlar']] },
    { id: 'snow', gizli: true, ad: 'Snowpeak', altAd: '', tur: 'Simülasyon', yer: '', surum: '', durum: 'Geliştiriliyor',
      kisa: 'Karlı zirvede kendi dağ otelini işlet.',
      uzun: 'Karlı zirvelerde kendi dağ otelini işlet. Telesiyeji onar, pistte hızını dene ve Çamlık’a doğru yola çık.',
      ozellik: ['Dağ oteli işletmesi', 'Onarılacak telesiyej', 'Kayak pisti', 'Araçla Çamlık yolu'], kontrol: '', dugme: null, not: 'Henüz oynanabilir sürümü yok.',
      kapak: 'snow-cover.jpg', resimler: [['start.png', 'Snowpeak oteli'], ['ski.png', 'Kayak pisti'], ['drive.png', 'Çamlık yolu']] },
    { id: 'hotel', ad: 'Zoro Hotel', altAd: '', tur: 'Yönetim', yer: '', surum: '', durum: 'Prototip',
      kisa: 'Küçük bir oteli adım adım büyüt.',
      uzun: 'İlk misafirini karşıla, odalarını yenile ve teras kafeni aç. Küçük bir oteli adım adım büyüt.',
      ozellik: ['Misafir karşılama', 'Oda yenileme', 'Lobi dekorasyonu', 'Teras kafe'], kontrol: '', dugme: null, not: 'Henüz oynanabilir sürümü yok.',
      kapak: 'hotel-cover.jpg', resimler: [['4-dekorlu-lobi.png', 'Dekorlu lobi'], ['2-oyun.png', 'Resepsiyon']] },
    { id: 'kasa', gizli: true, kod: 'https://github.com/Zoro2kk/oyunlar/tree/main/kasa-arkasi', ad: 'Kasa Arkası', altAd: '', tur: 'Yönetim', yer: 'Tarayıcı', surum: '0.3.0', durum: 'Geliştiriliyor',
      renk: { zemin: '#22093f', vurgu: '#8ff0c8', ad: '#ffd9a0' }, odak: '50% 35%', odakDar: '78% 35%',
      kisa: 'Eski bir bilgisayardan mahallenin en iyi kafesine.',
      uzun: 'Eski bir bilgisayarla başla, mahallenin en iyi internet kafesini kur. Masaları istediğin gibi yerleştir, odaları süsle, çöpleri süpür. Para sıkışınca motora atlayıp kargo dağıt.',
      ozellik: ['Masaları sürükleyip çevirme', '20 süs, duvar ve zemin renkleri', 'Süpürgeyle temizlik', 'Motorla kargo oyunu'], kontrol: 'Ok tuşlarıyla masayı seç, Enter ile aç. T ile süpür. Yerleşim modunda eşyaları sürükle.',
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
    { tarih: '28 Aralık 2026', oyun: 'ralli', hedef: 'ralli-karsilastir', resim: 'sisli-gecit/karsilastir/yokus-ilk.jpg', baslik: 'Sisli Geçit’in ilk hâlinden bugüne', metin: 'Aynı parkurda çamurdan tipiye geçişi üç noktada karşılaştır. Garajda nelerin değiştiğini gör.' },
    { tarih: '28 Aralık 2026', oyun: 'ralli', baslik: 'Sisli Geçit v1.1.0 · Akış', metin: 'Kar fırtınasında iki kişilik sürüş, vinçle kurtarma ve yeni grafik ayarları. Windows oyunu ve tam Unity projesi ayrı ayrı indirilebilir.' },
    { tarih: '27 Aralık 2026', oyun: 'ralli', resim: 'ralli-selale.jpg', baslik: 'Sisli Geçit Windows’ta', metin: 'Sürücü koltuğundan 3 kilometrelik dağ etabına çık. İki patikayı da dene, en iyi süreni bul.' },
    { tarih: '26 Aralık 2026', oyun: 'garaj', baslik: 'Garaj Kafe 0.1.0 çıktı', metin: 'İlk oynanabilir sürüm. Tek tıkla kurulur.' },
    { tarih: '24 Aralık 2026', oyun: 'iz', resim: 'iz-30-oda.png', baslik: 'İZ 3.0.0-beta.5', metin: 'Odada konuk gemileri daha akıcı. FPS, ping ve bağlantı yolu görülebiliyor.' },
    { tarih: '24 Aralık 2026', oyun: 'iz', resim: 'iz-30-menu.png', baslik: 'İZ 3.0.0-beta.4', metin: 'Her tur için hazır onayı, sohbetten oylama, internetsiz açılış.' },
    { tarih: '22 Aralık 2026', oyun: 'iz', resim: 'iz-26-yaris.png', baslik: 'İZ 2.0', metin: 'Dört bot seviyesi, eleme tekrarları ve maç istatistikleri.' }
  ]
};
