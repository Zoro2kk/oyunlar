# Garaj Kafe: ortak sözleşme (0.1)

Karakterin gözünden 3B internet kafe oyunu. Unity 6000.7.1f1, URP, yeni Input System. Kod adları Türkçe ve ASCII (`Musteri`, `Ilerle`), oyuncuya görünen bütün metinler düzgün Türkçe (ç, ğ, ı, İ, ö, ş, ü). Sahte marka adları kullanılır, gerçek marka yok.

## Katmanlar ve dosya sahipliği

| Klasör | İçerik | Kural |
|---|---|---|
| `Assets/Motor/` | Oyun kuralları, saf C# | UnityEngine yok. `Tipler.cs` ve `Oyun.cs` ortak dosyadır, yalnız operatör değiştirir |
| `Assets/Ortak/` | `OyunYonetici`, `Modeller` | yalnız operatör |
| `Assets/Dunya/` | 3B garaj, oyuncu, etkileşim, toplama, müşteri görünümü, ses | Motor'u yalnız `OyunYonetici.Oyun` komutlarıyla değiştirir |
| `Assets/Arayuz/` | UI Toolkit ekranları | Aynı kural |
| `Assets/Resources/Modeller/` | Blender'dan gelen FBX'ler | yalnız modelci |
| `testler/` | .NET motor testleri ve denge botu | motor yazarları |

Durum yalnız `Durum` nesnesindedir. JsonUtility ile kaydedildiği için: sözlük yok, null'a anlam yükleme yok, bağlantılar tamsayı kimlikle (0 = yok). Komutlar `Sonuc` döndürür; `ok=false` ise `neden` oyuncuya gösterilecek Türkçe cümledir. Sonuç başarısızsa durum hiç değişmez. Rastgelelik yalnız `Oyun.Rast()` ile (tohum kayıtta).

## Zaman
- Gün 08:00'de başlar (`dakika=480`), 24:00'te (`1440`) oyuncu hâlâ ayaktaysa saat ilerlemeye devam eder (en çok 04:00 = 1680, sonra bayılıp uyur: ertesi gün yorgun başlar).
- 1 gerçek saniye = 1,3333 oyun dakikası (16 saat ≈ 12 dk). `Ilerle(dakika)` küçük ve büyük adımla aynı sonucu vermeye yakın olmalı (içeride 1 dakikalık adımlar).
- `Uyu()`: gece yatıştan 08.00'e kadar, en fazla 480 dakika simüle edilir (gececi müşteri, eğitim, elektrik), gün artar, `sabahRaporu` dolar. En erken 20:00'de uyunur. Gece yarısından sonra her saat ertesi güne 10 yorgunluk taşır. Yeni müşteri geliş olasılığı temel değerin dörtte birine iner.

## Para (başlangıç sayıları, `Ayar.cs` içinde tek yerde)
- Başlangıç 3.200 TL. En ucuz tam PC (8 parça + ekran + klavye-fare) tam 2.400 TL. Garajda bir masa seti hazır, en çok 3 masa.
- Saat ücreti 60 TL (oyuncu 30-120 arası değiştirir, talep ve memnuniyet etkilenir). Garaj gideri günde 120 TL. Elektrik kWh başına.
- Tamir net yaklaşık 180, PC satışı net yaklaşık 450-1.100 TL.
- Dükkâna geçiş 0.1'de yok; hedef olarak kasada "Dükkân: 10.000 TL" görünür.
- Gececi: masaların üçte biri (en az 1), 4 saat, saati 70 TL.
- Borç: bankadan çekilir. Günlük faiz %2. Garaj sınırı 4.000 TL. Para eksiye düşerse fark borca yazılır. Gecelik gider ve faizden sonra sınırı aşan kısım önce kasadan tahsil edilir. Yalnız açık kalırsa art arda geçen günler sayılır. İlk gece uyarı, ikinci gece haciz (kişisel kart da adaydır, son gelir getiren PC korunur), üçüncü gece batış. Aşım kapanınca sayaç sıfırlanır.
- Batış: oyun biter. Yeni oyunda tek araştırma "miras" seçilir, o araştırmanın süresi %25 kısalır. Miras birikmez.

## PC toplama
- Oyuncunun kasaları ayrı bir sayaçla Garaj 1, Garaj 2 diye adlandırılır. Servis kasaları bu sayacı kullanmaz.
- Parça sırası serbest ama: anakart kasadan sonra; işlemci, bellek, ekran kartı anakarttan sonra; soğutucu işlemciden sonra. Disk ve güç kaynağı kasadan sonra.
- Uyum: işlemci.soket == anakart.soket; bellek.bellekTuru == anakart.bellekTuru; kart.boyMm <= kasa.enFazlaKartBoyu; toplam watt * 1,2 <= güç kaynağı.kapasiteWatt.
- 8 parça tamamsa `SistemKur` (disk kademesine göre 20/16/12/8 dk) sonra PC çalışır.
- FPS = min(işlemci.guc, kart.guc) * bellek çarpanı * (1 + modül etkisi) * sağlık etkisi. Hangi parçanın darboğaz olduğu gösterilir.
- Soğutucu ve diskin ilk kademeden sonraki her basamağı arıza riskini sırasıyla %12 ve %3,5 azaltır. İki çarpan birlikte uygulanır. Boş masada ekran ve klavye-fare değiştirilebilir. Her ek kademe memnuniyete 3, bahşişe 2 puan ekler.
- PC testi aynı bilgisayarda günde yalnız bir vaka kazandırır. Arızalı PC'de önce teşhis gerekir. Test çalışmayan sistemin nedenini gösterir.
- Kalıp: aynı 8 model daha önce toplandıysa ve depoda varsa `KalipliTopla` tek seferde takar.

## Müşteri, arıza, iş
- Müşteri kapıda 30–60 oyun dakikası bekler. Sabrı biter ya da oyuncu `MusteriOturt` ile masaya alır. Kapıdaki saat ücreti sabitlenir, oturum sonunda kullanılan dakika ödenir. FPS beklentinin %70'inden düşükse oturum en fazla 25 dakika sürer. En az 80 FPS ve beklentinin en az %110'u bahşiş getirir (%10–35, rekabetçi ve yayıncı için 5 puan fazla). En az FPS beklentisi, komik ama saygılı mahalle replikleri. Tipler: öğrenci, müdavim, rekabetçi, yayıncı heveslisi, emekli amca.
- Temel talep aralığı 49 dakikadır. Tüm çalışan masalar doluyken geliş olasılığı yarıya iner. Boş masa bulamayan müşterinin itibar kaybı 0,0005, diğer ayrılışlarda 0,005'tir.
- Öğrenci, müdavim, rekabetçi ve yayıncı sırasıyla 0, 1, 2, 3 veya ortak kadın modeli 5 ile görünür. Emekli modeli 4'tür. İsim görünüşe göre belirlenir. Uygun alternatif varsa salondaki görünüş tekrarlanmaz.
- Arıza belirti olarak görünür ("Oyuna girince kapanıyor"), nedeni `Teshis` ya da parça değiştirme ile bulunur. Teşhis 15 dakika sürer. Yazılım arızası `YazilimOnar` ile teşhis sonrası 10, teşhissiz 35 dakikada düzelir.
- Her sabah bir yazılım tamiri ve bir satış siparişi gelir. İlk üç gün satış siparişi 1. kademe, sonra rastgele 1–3. kademe sistem ister.
- Donanım tamiri her gün 11.30–15.00 arasında rastgele seçilen bir dakikada bir kez gelir. Bekleyen dakika `GunKaydi.donanimTeklifDakika` alanında saklanır. Teklif gelince alan sıfırlanır.
- Kabul edilen tamirde müşterinin PC'si tezgâha gelir. Yazılım onarımından önce sökülen parçalar geri takılmalıdır. Süresi dolan kabul edilmiş işlerin iptali sabah raporunda görünür.
- Rehber eksik parçaları türleriyle gösterir. Bütçede takılı parçalar, uyumlu depo stoğu, boş masa ekipmanı ve tek kargo ücreti dikkate alınır. Bütçesi yetmeyen oyuncuya masrafsız iş, müşteri adı ve ücretle gösterilir.
- Kasa, portföy ve bot değeri toplamı 2.400 TL altındaysa gece yarısına kadar sabahki yazılım işine ek olarak günde en fazla iki yardım işi gelebilir.
- İkinci el ilan: pazarlık (`PazarlikYap`), gizli kusur. Depoda görünen fiyat tahmindir. Satışta kusur ortaya çıkarsa alıcı kusurlu parça bedelini öder.
- Elektrik hattı garajda 1.500 W; aşılırsa sigorta atar (`sigortaAtik`), oyuncu panodan kaldırır. O an kaydedilmemiş eğitim ilerlemesi kaybolur. Gece yüküne kişisel PC, gececi ve görevlendirilen kartların kasaları girer. Gece kesintisi ve kayıp sabah raporuna yazılır.
- Yorgunluk 0-100: 70'ten sonra yürüyüş ve toplama yavaşlar (`HizCarpani`).

## YZ
Kart-saat (KS), başlangıç kartının (`yzGucu=1`) bir oyun saatlik işidir. Altı ekran kartının gücü sırasıyla 1, 1,5, 2,2, 3, 3,8 ve 4,5'tir. Kişisel PC'nin fabrika kartı 0,6 güç ve 6 GB bellek sağlar. Küçük kasasına en fazla 16 GB kart takılır. 180 W kart beslemesi, kişisel kartın gücünü 2,4 ile sınırlar. 24 GB kartı garajdaki uyumlu kasada kullan.

Eğitim kartları aynı bağlantı üzerinden çalışır. Garajda eğitime ayrılan kartların ham gücü toplamı S ise kişisel karta ek katkıları `1,2 × S / (1,2 + S)` olur. Yalnız çalıştırmaya ayrılan gece kartları önce açık işlerin yükünü taşır. Artan çalıştırma gücü eğitime geçmez. Kart bellekleri toplanmaz. Gündüz oturan müşteri gece için ayrılmış kartı engellemez. Dağıtık eğitimde kullanılan raf PC’si de elektrik ve sigorta hesabına katılır.

1. **Veri gerekir:** her araştırmanın en az vaka şartı var. Vakayı yalnız iş yaparak kazanırsın. En azın 3 katına kadar fazla vaka gerçek isabeti yükseltir. Arıza araştırmasında altı farklı tamirden sonra toplam tamir sayısı dokuz vakaya kadar katkı verir. Dağıtık eğitim için kişisel PC dahil dört çalışan PC gerekir. Borsada fiyat ve haber koşullarından oransal olarak geride olanı ilerlemeyi belirler.
2. **Ayar seçimi:** `Temkinli` (süre x1,3; patlama %2), `Dengeli` (x1; %8), `Cesur` (x0,7; %22). Patlama ihtimali bütün eğitim içindir, rastgele bir anda olur: ilerleme son kayıt noktasına döner. Cesur gerçek isabeti 5 puan (borsada 1,5), Temkinli ise ters yönde 1,5 puan (borsada 0,3) değiştirir. Borsa isabeti en fazla %58 olur.
3. **Kayıt noktası:** oyuncu aralığı seçer (0 = kapalı, %10, %25). Sık kayıt süreyi %8, seyrek %3 uzatır. Elektrik kesilirse de son kayda dönülür.
4. **Ezberleme:** eğitim fazla sürdürülürse ya da veri azsa eğitim puanı yükselir, gerçek isabet düşer. Oyuncu iki eğriyi izler; %70'ten sonra `ErkenBitir` diyebilir. En iyi durma noktası veri miktarına bağlıdır. Oyuncu gerçek isabeti ancak `SinavYap` ile (5 KS) kaba bir aralık olarak ya da kullanınca görür.
5. **Eskime:** çalışan modelin isabeti günde yaklaşık 0,6 puan (borsa botunda 1,5) düşer; `Tazele` ilk bedelin %30'uyla yeniler. Gün içinde yetkiyi kapatmak o günkü eskimeyi engellemez.
6. **Çalıştırmak da kart ister:** her açık YZ işinin `yuk` değeri var; kapasite yetmezse iş açılamaz. Eğitim kalan güçle ilerler.
7. **Bellek şartı:** araştırmanın istediği GB, eğitime ayrılan en büyük kartta olmalı. 12 GB ve üzeri modellerin ilk eğitiminde ilk %70 için veri yolu saatte en fazla 1,8 temel KS okur. Ayar ve kayıt hesap yükünü değiştirir, okunacak veriyi değiştirmez. Miras bu yükü de %25 azaltır. Sınav ve tazeleme bu sınıra girmez.

| id | Ad | Evre | KS | Bellek | Vaka şartı | Yük | Modül yuvası |
|---|---|---|---:|---:|---|---:|---:|
| performans | Performans analizi | 1 | 12 | 4 | 1 PC testi | 0 | 1 |
| ariza | Arıza tahmini | 1 | 64 | 4 | 3 farklı tamir | 0,2 | 0 |
| talep | Talep tahmini | 1 | 62 | 6 | 15 oturum | 0,2 | 0 |
| oturum | Otomatik oturum | 2 | 230 | 6 | 40 oturum | 0,3 | 1 |
| uzaktan | Uzaktan onarım | 2 | 260 | 8 | 6 yazılım arızası | 0,4 | 1 |
| fiyat | Akıllı fiyat | 2 | 290 | 8 | 60 oturum | 0,3 | 0 |
| hiz | Oyun hızlandırma | 3 | 285 | 12 | 8 donanım testi | 0 | 2 |
| kararlilik | Kararlılık | 3 | 265 | 12 | 12 tamir | 0 | 1 |
| dagitik | Dağıtık eğitim | 3 | 600 | 12 | 4 çalışan PC | 0,3 | 2 |
| borsa | Borsa botu | 3 | 600 | 12 | 60 fiyat kaydı ve 10 haber | 0,8 | 0 |
| sikistirma | Model küçültme | 4 | 440 | 16 | 4 biten araştırma | 0 | 0 |
| lisans | Ticari lisans | 4 | 460 | 16 | 40 başarılı YZ işlemi | 0,5 | 0 |
| rakip | Rakip analizi | 4 | 480 | 24 | 100 oturum | 0,5 | 0 |

İlk iki evrede ikişer, üçüncü evrede üç araştırma tamamlamak sonraki evreyi açar. Borsa üçüncü evrede sayılır ve isteğe bağlıdır. Dördüncü evre hedefi iki araştırmadır.

- Akıllı fiyat dünkü ücreti ve kaybedilen müşteri oranını kullanır. Günlük adım en fazla 6 TL, yanlış tahmin sapması ayrıca 10–15 TL'dir. Rakip analizi yarının piyasa eşiğini ve üç saatlik yoğun aralığını tahmin eder.
- Arıza isabet sayacı yalnız verilen alarmları içerir. Önlenen planlı arızalar doğru sayılır. Uzaktan onarım oyun saatini ileri almaz.
- Ticari lisans günlük 190–290 TL kazandırır. %12 olasılıkla destek sorunu çıkar ve o gün ödeme yapılmaz.

Yetkiler: `Kapali`, `Oner`, `BanaSor`, `KendinYap`. YZ önerileri `Oneri` listesine düşer, oyuncu kabul/ret eder. Oturum önerisi müşterinin sabrı kadar, borsa önerisi 60 oyun dakikası geçerlidir. Kabulde güncel emir tutarı hesaplanır. Bot bütçesini sıfırlamak açık seansta hisseleri masraflarıyla satar ve tüm nakdi kasaya aktarır. Model hatalı olabilir; isabet oranı gerçek sonuçlardan sayılır (`dogru/toplam`). Yetki arttıkça hata ihtimali değişmez, yalnız oyuncunun durdurma fırsatı azalır.

## Borsa (oyun içi, hayalî şirketler)
- 5 hisse: Kartal Çip (KRTL), Volta Enerji (VOLT), NetBaba Telekom (NETB), Piksel Oyun (PIKS), Simitçioğlu Gıda (SMIT). 10:00-18:00, 15 oyun dakikasında bir fiyat. Günlük sınır ±%10.
- Fiyat: gizli dönem (yükselen, düşen, yatay, dalgalı; 3-8 gün sürer) + gürültü + haber etkisi. Haberler %75 doğru çıkar, bir kısmı söylenti.
- **Dükkâna bağlı:** KRTL çok yükselirse mağazada ekran kartı ve işlemci pahalanır (en çok ±%20), VOLT yükselirse elektrik pahalanır. Referans son 25 kapanışın hareketli ortalamasıdır.
- Komisyon %0,2, alış-satış farkı %0,3. Büyük emir fiyatı aleyhe kaydırır: borsa kafenin yerini alamaz. Açığa satış ve kaldıraç yok.
- Oyuncu elle alıp satabilir. Beklenen elle rastgele kazanç komisyondan ötürü hafif eksidir.
- Botun gerçek isabeti %50 yazı tura, %53-58 iyi. Ezberlemiş bot geçmiş sınavda %70 görünür ama gerçekte %48-51'dir. Oyuncu bütçe ve günlük zarar sınırı koyar; zarar sınırı dolunca bot o gün durur. İyi botun uzun dönem ortalaması bütçenin günde yaklaşık %0,5-0,7'si, kötü günler %-4'e kadar. 20 günlük dönemlerin %10-18'inde zarar beklenir. Kazanç garanti değildir.

## Oyun hissi
İlk 12 dakikada oyuncu: kargoyu açar, ilk PC'yi elle toplar, ilk müşteriyi oturtur, ilk araştırmayı başlatır, uyur. İkinci sabah YZ'nin ilk sonucunu görür. Başlangıçta ilk PC'nin parçaları **sipariş edilmiş ve kapıda** beklemez: oyuncu ilk siparişi kendi verir, ilk kargo ücretsiz ve 10 oyun dakikasında gelir.
