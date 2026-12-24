# İZ • Neon Arena

[Canlı oyunu aç](https://zoro2kk.github.io/oyunlar/iz/) · [Konuk hareketi ölçümleri](KONUK-HAREKETI.md) · [24 Aralık geliştirme günlüğü ve test sonuçları](GELISTIRME-2026-12-24.md) · [Oyun kütüphanesi](https://zoro2kk.github.io/oyunlar/arcade/)

İZ, 2–4 oyuncunun sürekli ilerleyerek neon izler bıraktığı bir tarayıcı oyunudur. İstersen tek klavyede oyna, istersen rakipleri bot yap veya arkadaşlarını çevrim içi davet et.

**[Katkı rehberi](../CONTRIBUTING.md)** · **[Yeni oyun modu ekle](ADDING-MODES.md)** · [Yol haritası](ROADMAP.md) · [Claude’un iki mobil görevi](CLAUDE-TASKS.md) · [Testler](#her-sürümde-denetim)

## İZ 3.0.0-beta.5 nasıl denenir?

[Oda daveti, Kariyer, Arena ve sunucu kurulumu](ARENA.md)

Yerel paketi açmak için **dist/iz-3.0.0-beta.5.html** dosyasına çift tıkla. Oyun için yerel kurulum gerekmez. İnternet odaları için [Online](#online) bölümüne bak.

1. GitHub’da [İZ sürüm denetimi](https://github.com/Zoro2kk/oyunlar/actions/workflows/iz.yml?query=branch%3Adevelopment) sayfasını aç. `development` dalındaki yeşil onay işaretli çalışmayı seç.
2. GitHub hesabınla giriş yaptıktan sonra sayfanın altındaki **Artifacts** bölümünden **iz-neon-arena** arşivini indir. ZIP’i çıkar ve içindeki HTML dosyasını güncel bir tarayıcıda aç.
3. **Oyun modu** menüsünden **Kristal Avı**, **Sıcak Bölge** veya **Eleme Ligi** seç. **Seç ve yeni maç** düğmesine bas.
4. **Haritalar → Yörünge örneğini ekle → Kaydet ve seç** yoluyla iki portal çiftli örnek haritayı aç. **Oyna** düğmesine bas. Tek başına deneyeceksen Profiller’den diğer oyuncular için Bot’u seç. Dördüncü oyuncu başlangıçta bottur.

**Güçler → Tek yuva → Kaydet ve yeni maç** yolunu izle. İlk oyuncu varsayılan olarak E ile saklanan gücü kullanır. Yuva boşken E iz atlar. İki yuvalı düzen için **Envanter · 2 yuva** seçeneğine dön. Bu ayar maçtaki tüm oyuncular ve botlar için geçerlidir.

Bu sürümü denemek için ana dalı değiştirmene gerek yok. Yayına almak istediğinde [main ve development arasındaki farkları](https://github.com/Zoro2kk/oyunlar/compare/main...development) incele. Mobil sürümdeki değişikliklerle çakışmaları çöz ve testlerin geçtiğini doğrula.

## V2.3 harita editörü

**Haritalar** menüsünde beş hazır arenadan birini seçebilir veya **Yeni harita** ile kendi alanını çizebilirsin. **Haritalarım** son seçtiğin çizimi açar. Açılır listede aynı oyuncu sayısına ait tüm haritaları bulabilirsin.

| Araç | Nasıl kullanılır? |
|---|---|
| Duvar ve silgi | Duvar için sürükle. Duvarın üstünden başlarsan sürüklediğin alan silinir. Silgi bir portalın iki ucunu birlikte kaldırır. |
| Çizgi ve kutu | Başlangıçtan bitişe sürükle. Kutu yalnız kenarları çizer. Her duvar taşı 2 × 2 karedir. |
| Duvar simetrisi | Sağ ve solu, üst ve altı ya da dört yönü birlikte düzenle. Kesikli çizgiler ayna eksenlerini gösterir. |
| Portal | Duvarsız iki noktaya sırayla tıkla. Her halkanın merkezini diğerlerinden en az 4 kare uzağa yerleştir. Aynı numaralı halkalar iki yönlü çalışır. En fazla dört çift kurabilirsin. |
| Geri al ve yinele | Her harita için düzenleme sırasında son 60 adım tutulur. Ctrl+Z geri alır. Ctrl+Y veya Ctrl+Shift+Z yineler. Mac’te Ctrl yerine ⌘ kullan. Esc yarım çizgiyi veya portalı iptal eder. |
| Temizle | Seçili taslaktaki duvarları ve portal çiftlerini kaldırır. Geri alınabilir. |

Her oyuncu sayısı için **24 harita** saklanır. Adı değiştirebilir, kopya oluşturabilir veya birden fazla haritan varsa seçili olanı silebilirsin. **Kaydet ve seç** o oturumdaki tüm taslakları bu tarayıcıya kaydeder ve seçili haritayla yeni maç hazırlar. Kayıt öncesinde menüyü kapatırsan değişikliklerden vazgeçmek için onay istenir. V2.2 çizimleri aynı tarayıcı ve site adresinde **Kendi haritam** adıyla açılır. Eski kayıt korunur.

**Paylaşım** için kendi haritanda **Harita paylaş / içe aktar → Kodu kopyala** düğmesini kullan. Arkadaşın aynı oyuncu sayısını seçip kodu **Arkadaşının harita kodu** alanına yapıştırmalı, **Yeni harita olarak ekle** ve **Kaydet ve seç** düğmelerine basmalı. Kod yalnızca harita adını, oyuncu sayısını, duvarları ve portal çiftlerini taşır. Çevrim içi maçta konuğun kod girmesi gerekmez. Etkin oyun alanını ev sahibi gönderir.

Kesikli başlangıç bölgeleri ilk 20 adımı korur. Yola denk gelen soluk duvarlar ve portal çiftleri o turda devre dışı kalır. Rastgele başlangıç açıksa etkileri sonraki turda değişebilir. Başlangıçlar arasındaki yol kapalıysa editör uyarır. Bu kontrol sabit duvarları ve portalları dikkate alır. Hareketli engeller, daralma ve sonradan bırakılan izler sonucu değiştirebilir. Daralmada bir uç kapanınca yalnız o portal çifti devreden çıkar.

## V2.2 güçler ve envanter

**Hızlı deneme** için ana menüden **Güçler → Envanter · 2 yuva → Sadece yeniler** seç. Güç aralığını 5 saniyeye indir ve **Kaydet ve yeni maç** düğmesine bas. İlk oyuncu F ve G tuşlarıyla iki yuvayı bağımsız kullanabilir. **Tuşlar** menüsünden atamaları değiştirebilirsin.

| Yeni güç | Ne yapar? |
|---|---|
| Mıknatıs | 5 saniye boyunca en fazla 6 kare uzaktaki güçleri toplar. |
| Ters kontrol | 3 saniye rakiplerin yönlerini ters çevirir. Botlar bu sürede daha kısa mesafe planlar. |
| Zaman bükme | 2 saniye önceki konumuna ve yönüne dönüp bu sürede bıraktığın izleri siler. Skor, canlar, diğer oyuncular ve güçler geri alınmaz. |
| Mayın | Arkandaki boş kareye 8 saniyelik tuzak bırakır. Sahibi ve takım arkadaşı bağışıktır. Kalkan tek mayını durdurur. |
| Duvar | Arkana 5 saniyeliğine 3 veya 5 karelik engel kurar. Duvar herkesi etkiler. |
| Klon | En fazla 5 saniye süren, kendi rotasını izleyen bir kopya çıkarır. Kopya çarpışmaya girmez, alan veya puan kazanmaz. |
| EMP | Rakiplerin 3 saniye atlamasını ve güç kullanmasını engeller. Envanter açıksa bu sırada güç depolanabilir. |

**Güçler** menüsündeki dört seçenek

- **Kapalı** ile sahada güç çıkmaz. Ayarlar’daki Kaos etkileri ayrıca yönetilir.
- **Anında kullan** seçildiğinde toplanan güç hemen uygulanır. Aynı anda en fazla iki güç sahada kalır.
- **Tek yuva** seçildiğinde dolu yuvayla ikinci bir güç alamazsın. Güç yerde kalır ve boş yuvası olan bir rakip alabilir. Atlama tuşu (ilk oyuncu için varsayılan E) önce saklanan gücü kullanır. Yuva boşken iz atlama açıksa aynı tuşla atlarsın.
- **Envanter** açıkken ilk boş yuva dolar. İki yuva da doluysa güç yerde kalır. Geçerli hedef yoksa Zaman bükme, Portal, Mayın, Duvar ve Klon harcanmaz. Elendiğinde ve yeni turda yuvalar sıfırlanır. Haritada en fazla oyuncu sayısı kadar güç bulunur.

İstediğin güçleri tek tek seçebilir veya **Tümü** ile 14 gücü açabilirsin. **Sadece yeniler** V2.2’deki yedi gücü seçer. Yeni bir gücün çıkma aralığı 5, 10, 15, 20 veya 30 saniyedir. Ev sahibinin güç seçimi tüm oyunculara uygulanır. Önceki sürümden gelen özel tuş ayarları korunur. Eski bir atama yeni güç tuşuyla çakışırsa yeni tuş boş bir tuşa atanır.

## Oyun modları

| Mod | Oyuncu | Tur nasıl kazanılır? |
|---|---|---|
| Klasik | 2–4 | Duvarlara ve kendi izin dahil tüm izlere çarpmadan son kalan ol. |
| Kral | 2–4 | Taca veya taşıyana en fazla 2 kare yaklaş. Tacı toplam 60 saniye taşıyan ilk oyuncu kazanır. |
| Yarış | 2–4 | 1’den 5’e kadar her kapıya sırayla 2 kare yaklaş. Parkur her tur rastgele belirlenir. Ortak ekranda her yerel oyuncunun yalnızca sıradaki kapısı kendi rengiyle işaretlenir. İlk bitiren kazanır. 90 saniye dolarsa geçilen kapı sayısı belirleyicidir. |
| Alan Kapmaca | 2–4 | Rakibinin kuyruğuna dokunursan tüm alanını alırsın, rakip geçici olarak elenir. Kendi kesintisiz izine dönerek kapalı alan çiz. İçindeki boş kareler ve rakip alanları senin olur, izin temizlenir. 60 saniye sonunda en çok kareyi al. |
| Takım Savaşı | 4 | 1 ve 3, 2 ve 4’e karşı oynar. Tüm izler tehlikelidir. Rakip takım elenince iki takım arkadaşı da puan alır. |
| Üç Can | 2–4 | Çarpınca bir can kaybedersin. Son canı kalan oyuncu kazanır. |
| Kristal Avı | 2–4 | Kristale 2 kare yaklaş. Aynı anda birden fazla oyuncu ulaşırsa en yakındaki alır. İlk 7 kristali toplayan veya 60 saniye sonunda en çok kristali olan kazanır. |
| Sıcak Bölge | 2–4 | Çemberin içinde tek başına kaldığın süre sayılır. Rakip girince sayaç durur. Bölge 9 saniyede bir taşınır. 45 saniyede en uzun süreyi toplayan kazanır. |
| Eleme Ligi | 2–4 | Rakiplerini eleyerek 5 elemeye ulaş veya 60 saniye sonunda en çok elemeyi yap. Kesik pembe halka liderleri gösterir. Kendi izine çarpmak ve kafa kafaya çarpışmak eleme kazandırmaz. |
| Turnuva | 4 | İlk yarı finalde 1 ve 2, ikincide 3 ve 4 karşılaşır. Yarı final galipleri finalde oynar. Beraberlikte aynı eşleşme tekrarlanır. |

Turnuva dışında galibiyet başına bir puan alırsın. **Ayarlar** menüsünden 1, 3, 5, 10 veya 15 puanlık maç seçebilirsin. Eşitlikte tur puanı verilmez. Kral’da devirden sonra 1,5 saniyelik koruma vardır. Kral, Yarış, Alan Kapmaca, Kristal Avı, Sıcak Bölge, Eleme Ligi ve canın kaldığı sürece Üç Can’da çarpışmadan 1,2 saniye sonra boş bir yolda yeniden başlarsın. Yol yoksa oyun tekrar dener. Üç Can’da herkes 5 saniye boyunca arenaya dönemezse tur berabere biter.

## Bot ve maç ayarları

**Bir bota karşı oynamak için** Profiller’i aç, ikinci oyuncunun Bot kutusunu işaretle, seviyeyi seç ve Kaydet ve yeni maç’a bas. Üç kişilik oyunda iki bota farklı seviyeler verebilirsin. Seviye seçilmemiş profiller Normal seviyeyi kullanır.

| Seviye | Karar verirken taradığı alan | Davranış |
|---|---|---|
| Kolay | 8 kareye kadar | Yakındaki çıkışlara bakar, daha sık yön değiştirir. |
| Normal | 40 kareye kadar | Açık alanı ve ulaşabileceği güçleri daha iyi değerlendirir. |
| Zor | 96 kareye kadar | Rakibin önündeki 4 adımı inceler ve yolunu kesmeye çalışır. |
| Usta | 180 kareye kadar | Rakibin önündeki 8 adımı inceler ve arena sınırına yaklaşırken dönüş alanı bırakır. |

Kristal Avı’nda Kolay bot en yakın kristale yönelir. Normal bot o kristale giden yolu arar. Zor ve Usta botlar tüm kristallere giden yolları portalları da hesaba katarak karşılaştırır. Sıcak Bölge’de çemberin içinde dönmeye, Eleme Ligi’nde öndeki rakibin yolunu kesmeye çalışırlar. Hareketli duvarların bir sonraki konumunu da hesaba katarlar.

Botlar varsayılan olarak yalnızca kendi izlerinin üzerinden atlayabilir. Eski davranış için Maç ayarları bölümünde **Botlar rakip izini atlayabilir** seçeneğini aç. **İz atlama** kapalıysa kimse atlayamaz. Özel güçler açıksa Kalkan tek iz çarpışmasını engeller, Hayalet etkisi boyunca izlerden geçilebilir. Alan Kapmaca’da rakip kuyruğunu kesme kuralı devam eder. Tarama alanı, bir yönü değerlendirirken bakılan erişilebilir kare sayısıdır. Daha yüksek seviye her turu kazanmayı garanti etmez.

- **Ayarlar** menüsünde Klasik, Yıldırım veya Kaos’u seç. Kayıttan önce kuralları değiştirebilirsin. Yıldırım’da oyun hızlanır ve arena daralır. Kaos’ta güçler, rastgele başlangıç ve engeller açılır. Seçili harita ve ses ayarları korunur.
- **Tuşlar** menüsünde bir eylemi seçip yeni tuşa bas. Kaydettiğinde aynı cihazda sonraki maçlar da bu tuşları kullanır. Boşluk ayrılmıştır.
- **Eleme bildirimi** sırasında ok, eleyen oyuncudan elenene gider. Kendi izine, sabit bir duvara veya başka oyuncuyla aynı kareye çarptığında kimseye eleme yazılmaz.
- **Tekrar izle** ile tur bittiğinde son altı eleme anının beşer saniyelik tekrarını izleyebilirsin. Kısa turlarda yalnızca oynanan süre gösterilir. Aynı anda elenenlerin klibi ortaktır. Görüntüyü durdurabilir, zaman çubuğunu sürükleyebilir veya yarı hızda izleyebilirsin. Tekrarlar sonraki turda silinir. Konuk yalnızca bağlı olduğu sürede aldığı kareleri görür.
- **İstatistikler** tur ve maç boyunca hayatta kalınan süreyi, eleme sayısını, toplanan güçleri, atlamaları ve puanı gösterir. **Rövanş** aynı ayarlarla skoru ve maç istatistiklerini sıfırlar. Yerel liderlik geçmişi korunur.

## Özellikler

- **Arena** — İki kişide 96 × 56, üç ve dört kişide 128 × 72 kare. Beş hazır arena ve her oyuncu sayısı için ayrı harita kitaplığı var.
- **Modlar** — Rastgele başlangıç ve engeller, daralan alan, kaos, karanlık, sonsuz iz ve hızlanan oyun birlikte kullanılabilir.
- **Güçler** — Turbo, Hayalet, Kalkan, Buz, Patlama, Portal, Makas ve yukarıdaki yedi yeni güç. Simgenin merkezindeki 3 × 3 karelik alana girmek yeterli.
- **Profiller** — İsim, avatar, renk, desen ve parlaklık seçilebilir. Yerel liderlik tablosu galibiyetleri, serileri, hayatta kalma süresini, seviyeyi ve XP’yi gösterir.
- **Performans** — Ayarlar menüsünde düşük grafik seçeneği, FPS göstergesi, müzik ve ses ayarları bulunur.

## Başlangıç ve kontroller

Yerel oyun için bu klasörü bir arada tut ve index.html dosyasını güncel bir tarayıcıda aç. Tek dosyalı sürümü üretmek için Node.js ile bu klasörde `npm run build` çalıştır. Oyun `dist/` dizinine yazılır. Profiller'den diğer oyuncuları bot yapabilirsin. Ayarlar’dan maç hedefini ve kuralları seç. Haritalar'da sürükleyerek çiz, tekrar üzerinden geçerek sil. Profiller, ayarlar, liderlik ve her oyuncu sayısı için ayrı çizimler tarayıcıda saklanır.

| Oyuncu | Yön | İz üzerinden atlama | 1. yuva | 2. yuva |
|---|---|---|---|---|
| 1 | WASD | E | F | G |
| 2 | Oklar | Sağ Shift | Virgül | Nokta |
| 3 | IJKL | O | U | P |
| 4 | Sayısal tuş takımı 8, 4, 5, 6 | Num 0 | Num 1 | Num 2 |

Boşluk başlatır ve duraklatır. İz üzerinden atlamak için çarpmadan hemen önce yetenek tuşuna bas. Yetenek başarılı olursa 15 saniye bekle. İzler 30 saniyede kaybolur. Sonsuz modda elenene kadar kalır. Karanlık modda ortak görüş alanı kullanılır.

## Online

Oda ekranında mod ve haritayı seçip **Sohbette öner** düğmesine bas. Önerdiğin seçeneğe otomatik olarak oy vermiş olursun. Diğer oyuncular karttan **Oy ver** seçeneğiyle katılabilir. Her oyuncunun son seçimi sayılır. Ev sahibi sonucu maçtan önce veya maç bitince uygulayabilir.

### Odada hazır olma

İnternet ve yerel sunucu odalarında her konuk başlangıçta **Hazır değil** olarak görünür. **Hazırım** ile katılmayı onayla. Maç başlamadan **Hazırlığı geri al** ile fikrini değiştirebilirsin. Oda penceresini kapatırsan **Odaya dön** düğmesiyle listeyi açabilirsin. En az bir konuk bağlı olmalı. Boş koltuklar, yerel oyuncular ve botlar hazır vermek zorunda değildir.

Her tur sonunda **Hazır mısınız?** ekranı açılır. Konuklar yeniden onay verdikten sonra ev sahibi **Sonraki tur** veya **Rövanşı başlat** ile devam eder. Aynı tur içindeki molada onaylar korunur. Oyun sırasında yeni biri katılırsa maç duraklar. Yeni katılan kişi kendisi hazır vermelidir. Rövanş veya yeni maç için herkesin tekrar onay vermesi gerekir.

### Konuk görüntüsü ve ağ ölçümü

İZ internet odalarında saniyede yaklaşık 30 güncelleme hedefler. Konuğun adımı gerçekleştiğinde veya bir komut alındığında ev sahibi bir sonraki çizim döngüsünde güncelleme gönderir. PeerJS bağlantısında ilk paket ve atlanan bir gönderimden sonraki ilk paket tam durum içerir. Aradaki paketlerde yalnızca değişen alanlar, oyuncu özellikleri, yeni ve silinen izler iletilir. Yerel sunucu ve eski bağlantı seçenekleri tam paket kullanır.

Konuğun gemisi görüntüde en çok üç adım veya 300 ms ilerletilir. Yön komutu hemen işaretlenir. Oda sahibinden yeni veri geldikçe küçük konum farkları kademeli olarak kapanır. Çarpışma, ölüm, iz, puan ve güç toplama kararları oda sahibindedir. Rakipler en fazla sekiz güncellemenin tutulduğu bir geçmişten çizilir. Görüntü saati paketlerin gelişine göre hızlanıp yavaşlar. Dalgalı bağlantılarda yumuşatma, rakip görüntüsünü son bilinen durumdan en fazla 125 ms geriden gösterebilir. Sıçrama, yeniden doğuş veya portal geçişinde aradaki yol çizilmez.

Oda sahibi maç ayarlarında **FPS göster** seçeneğini açabilir. Konuk ekranında **Ping** gidiş dönüş süresini, **Jitter** paket aralığındaki dalgalanmayı gösterir. Seçilen bağlantı yolu Doğrudan veya TURN olarak görünür. Tarayıcı yeterli bilgi vermezse Bilinmiyor yazar. **Paket** ortalama güncelleme aralığını, **Komut** ise son yön komutunun gönderilmesinden oda sahibinin alındı bilgisinin gelmesine kadar geçen süreyi gösterir. Komut süresi tarayıcıda sırada beklemeyi de içerir. Telefonda değerler kaydırma ipucunun yerinde görünür.

- node tests/pages-smoke.cjs ile paket indirme hatası, bekleme ekranı, ilk ve ikinci giriş, davet bağlantısı, çevrimdışı oyun ve sürüm geçişini denetle. Yerel sunucu paket indirmesine 220 ms gecikme ekler.
- node tests/trail-perf.cjs ile 1.200 iz hücresinde 900 güncellemenin aynı paketleri ürettiğini denetle. Ev sahibinin iz değişikliklerini kaydetmesi için oyun sırasında hücreleri writeTrail ile değiştir.
- node tests/netplay.cjs ile düzensiz akış, dönüş tahmini ve onayı, bekleme, sıçramalar ve kaçırılan güncellemelerin telafisini denetle.
- node pack.js ve node tests/offline-smoke.cjs ile aynı dört botlu 30 saniyelik Sıcak Bölge maçında 20 tam paket/sn ile 30 artımlı paket/sn için toplam UTF-8 gövde boyutlarını karşılaştır. 2.6.0-beta.4 sürümünde 900 artımlı paket 1.800.918 bayttı. Taşıma katmanı üst bilgileri ölçüme dahil değildir. Çizim testi 1.200 iz parçası bulunan sahnede 120 kez çizim yapar.
- tests/room_check.py --internet, üç konukla PeerJS üzerinden dönüş önizlemesini, 80 ms yapay gecikmeyi, onayı, kalkan kullanımını ve eleme puanının eşleşmesini denetler.

Uygulama notları için [düzensiz güncellemelerin yumuşatılması](https://gafferongames.com/post/snapshot_interpolation/), [istemci tahmini ve doğrulama](https://www.gabrielgambetta.com/client-side-prediction-server-reconciliation.html) ve [Canvas çizimi](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas) kaynaklarına bakabilirsin.

### GitHub Pages ve tek HTML

**Pages paketi** için `node pack.js` çalıştır. `dist/pages/` içinden index.html, iz-sw.js ve derlemenin yazdırdığı iz-…js dosyasını aynı sürümde birlikte sun. Oyun için ayrı bir dizin kullan. Kaynak index.html dosyasını değiştirme. Yerel dosya olarak açmak için tek HTML paketini kullan.

İlk girişte menü açıldıktan sonra tarayıcı oyun dosyasını saklar. HTTPS veya localhost üzerinde Service Worker kullanılabiliyorsa sonraki girişlerde küçük başlangıç sayfası güncellemeyi denetler. Bağlantı kurulamazsa veya iki saniye içinde yanıt gelmezse kayıtlı sürümü kullanır. Önbellek silinirse veya tarayıcı kayıt izni vermezse ilk giriş için tekrar bağlantı gerekir. Oda bağlantıları, sohbet, hesaplar ve puanlar bu önbelleğe girmez. İnternet odası açıldığında PeerJS ayrıca yüklenir.

1. Aynı sürümü açın.
2. Ev sahibi **Online → Oda kur** seçer. İnternet seçeneği otomatik gelir. Kurulum veya adres girişi gerekmez.
3. Konuk **Online** bölümünde altı haneli kodu baştaki sıfırlarla birlikte girip **Kodla katıl** seçer. Konuk **Hazırım** düğmesine basar. Her bağlı konuk hazır olduğunda ev sahibi **Maçı başlat** düğmesine basabilir.

İnternet odası yalnızca düğmeye basıldığında [PeerJS](https://peerjs.com/docs/) 1.5.5 tarayıcı kütüphanesini cdnjs üzerinden yükler ve dosya bütünlüğünü denetler. Eşleştirmeyi PeerJS Cloud yapar. Oyun WebRTC veri kanallarını kullanır. Ev sahibi sekmesi açık kalmalı. Kodu yalnız arkadaşlarınla paylaş. Ağ adresleri oyunculara görünebilir. Ağ kısıtlamaları veya hizmet kesintileri bağlantıyı engelleyebilir. Bağlantı kurulamazsa yerel sunucu veya özel sunucu seçilebilir.

### Aynı Wi-Fi veya özel sunucu

Python üzerinden açılan oyun kendi sunucusunu otomatik seçer. İnternet odasına katılmak için bunun yerine **İnternet · Otomatik** seçin. Oda türü her oyuncuda aynı olmalıdır.

1. Windows'ta Python 3.14 ve websockets hazırsa **Oda-Baslat.cmd** dosyasını çalıştır. İlk seçenek yalnız bu bilgisayardan erişim sağlar. Arkadaşın aynı Wi-Fi'daysa listeden ağ adresini seç ve açılan adresi onunla paylaş. Sunucu penceresi açık kalsın.
2. Ev sahibi oyun modunu seçsin. **Online → Oda kur** ile 2–4 kişilik odayı açsın. Oluşan altı haneli kodu yalnız arkadaşlarına göndersin. Takım Savaşı ve Turnuva dört kişiliktir.
3. Konuklar aynı adresi açıp menüde adlarını yazsın. **Online** bölümüne kodu baştaki sıfırlarla birlikte girip **Kodla katıl** seçsin. Her konuk **Hazırım** düğmesine bassın. Herkes hazır olduğunda ev sahibi **Maçı başlat** düğmesine bassın. Boş koltuklar mevcut bot veya yerel oyuncu ayarını kullanır.
4. Her konuk kendi cihazında birinci oyuncunun tuşlarını veya dokunmatik kontrolleri kullanır. Ev sahibi simülasyonu yönetir. Bir konuk ayrılırsa maç duraklar. Aynı kodla tekrar giren kişi ilk boş koltuğa oturur. Geçici bağlantı kesintisinde aynı sekme boşsa eski koltuğu geri almaya çalışır. Ev sahibi çıkarsa oda kapanır.

Sunucu komut satırından da başlatılabilir. Python 3.11+ ve websockets 15–17 gerekir. Varsayılan adres http://127.0.0.1:8765/ olur.

~~~sh
python server.py
python tests/room_check.py --protocol-only
~~~

Yerel Chrome testi için son komuttan --protocol-only seçeneğini kaldır. CHROMIUM_PATH ile tarayıcı yolu belirtilebilir. node pack.js sonrasında --internet seçeneği ile statik paketi, --file ile çift tıklanarak açılan dosyayı test edebilirsin. Bu iki test dış hizmetlere bağlanır.

**Özel sunucuyu farklı ağlara açmak** için ortak bir HTTPS adresi gerekir. Uygulamayı TLS sağlayan ters vekilin arkasında çalıştır, oyun dosyalarını ve /lobby ile /room WebSocket yollarını aynı işleme yönlendir. Odalar tek sunucu işleminin belleğinde yaşar ve en fazla 4 saat açık kalır. Sunucuya doğrudan bağlanan her adres için dakikada 30 kurma veya katılma denemesi sınırı vardır. Ters vekil arkasında aynı IP paylaşıldığından dışarıya açmadan önce sınırı vekil katmanında düzenle. Kısa kod, oyuncu kimliği doğrulamaz. İnternet barındırması bu paketle birlikte gelmez.

**Diğer bağlantı seçenekleri** altında eski tek konuklu oda ve doğrudan WebRTC daveti korunuyor. WebRTC ile her konuk kendi davet ve yanıt kodunu kullanır. Google STUN kullanılır ve ağ adresleri karşı tarafa görünebilir. TURN hizmeti yoktur. Bazı ağlarda doğrudan bağlantı kurulamayabilir.

## Geliştirme geçmişi

İlk sürüm aynı klavyede oynanan bir iz yarışıydı. Ardından üç kişilik arena büyütüldü, çizim performansı iyileştirildi ve süreli izler, rastgele haritalar ile profiller eklendi. Sonraki sürüm botları, özel güçleri, harita editörünü ve çevrimiçi oyunu getirdi. Son testlerde ikinci tura geçiş, hızlı çizimdeki boşluklar ve çarpışma hataları düzeltildi. Güç toplama alanı genişletildi.

## Koda nereden başlamalı?

[Yeni mod ekleme rehberinde](ADDING-MODES.md) oynanış kurallarını ve testleri adım adım inceleyebilirsin.

- [map-editor.js](map-editor.js) harita kitaplığını ve oyun alanına yerleştirmeyi, [editor-board.js](editor-board.js) çizim ve geri alma araçlarını, [map-store.js](map-store.js) eski kayıtları ve paylaşım kodlarını, [portals.js](portals.js) portal geçişlerini yönetir.
- [index.html](index.html) oyun arayüzünü, CSS stillerini ve JavaScript kodunu içerir. Harita üretimi için `makeLayout()` ve `setup()`, oyun kuralları için `update()`, Canvas çizimi için `paint()` işlevlerine bak. Profil ve ayarlar `localStorage` içinde tutulur.
- [bots.js](bots.js) içindeki `brain()` yön ve atlama kararlarını verir. [controls.js](controls.js) tuş seçimlerini yönetir. [round.js](round.js) hazır kuralları, eleme kayıtlarını, istatistikleri ve tekrarları yönetir.
- [modes.js](modes.js) mod seçimini, takım kurallarını, canları ve yeniden doğmayı yönetir. [objectives.js](objectives.js) Kral ve Yarış’ı, [challenges.js](challenges.js) Kristal Avı, Sıcak Bölge ve Eleme Ligi’ni, [territory.js](territory.js) alan hesaplarını, [tournament.js](tournament.js) turnuva tablosunu içerir.
- [powers.js](powers.js) güç listesini, toplama ve envanter kurallarını, efektleri ve Zaman bükme geçmişini yönetir. [deployables.js](deployables.js) mayın, duvar ve klonların yerleşimini, süresini ve çizimini yönetir.
- [server.py](server.py) Python ve websockets ile oyun dosyalarını ve oda bağlantılarını sunar. [lobby.js](lobby.js) altı haneli kodları, koltukları ve bağlantı durumlarını yönetir.

## Her sürümde denetim

Node.js 22 ve Python 3.11 veya daha yeni bir Python sürümüyle `iz/` klasöründe çalıştır.

```sh
python3 -m pip install "websockets>=15,<18"
npm ci
npx playwright install chromium
npm run check
```

`npm run check` npm bağımlılıklarını denetler, tek HTML paketini üretir, Chromium testlerini ve bot karşılaştırmasını çalıştırır. Testler 8175 ve 8765 numaralı yerel portları kullanır. İstersen Chromium yolunu `CHROMIUM_PATH` ile seçebilirsin.

- [Tarayıcı testleri](tests/) eski kayıtları, kontrolleri, haritaları, güçleri, çarpışmaları, bot kararlarını, tur geçişlerini, tekrarları ve oda sunucusunu kapsar. WebRTC için yerel ICE adresi yoksa oda sunucusunun önerildiğini kontrol eder.
- `npm run benchmark` beş hazır haritada her komşu seviye çifti için 50 başlangıç değerini iki başlangıç konumunda dener. Hızlanma ve daralma açıktır. Güçler 15 saniyelik aralıklarla çıkar. 90 saniyede bitmeyen turlar ayrı sayılır. Üst seviye daha fazla tur kazanamazsa kontrol başarısız olur.
- [GitHub Actions](../.github/workflows/iz.yml) development ve main dallarına gönderilen değişikliklerde, İZ ile ilgili çekme isteklerinde ve `v*` veya `iz-v*` etiketlerinde aynı kontrolleri çalıştırır. Başarılı çalışmada tek dosyalı oyun indirilebilir. Bu denetim canlı siteye yazmaz. GitHub Pages kendi yayın işlemini `main` güncellenince başlatır.

## Yayın akışı

1. `development` üzerinde sürümü `package.json`, `package-lock.json` ve `iz/index.html` içinde güncelle. `npm run check` hem web sayfasını hem tek dosyalı sürümü test eder. Başlık, sürüm etiketi ve paket numarası eşleşmelidir.
2. Kaynakları ve testleri development dalında tut. Yayın paketini oluşturmak için İZ dizininde **node pack.js** çalıştır. **node tests/pages-smoke.cjs** ile sürüm değişimini ve çevrimdışı açılışı denetle.
3. Yayın için main dalının güncel içeriğinden başla. dist/pages içindeki başlangıç sayfası, Service Worker ve son derlemenin belirttiği JS dosyasını iz/ altında birlikte güncelle. arcade/index.html içindeki İZ sürümünü ve iki bağlantıyı kontrol et. Diğer oyunların değişikliklerini koru.
4. [Pages dağıtımı](https://github.com/Zoro2kk/oyunlar/actions/workflows/pages/pages-build-deployment) tamamlanınca canlı dosyaları derlemeyle karşılaştır. Temiz tarayıcıda ilk girişi, çevrimdışı açılışı ve davet bağlantısını dene.
5. Çevrim dışı dağıtım için Actions içindeki `iz-neon-arena` arşivini veya `npm run build` ile üretilen `iz/dist/iz-<sürüm>.html` dosyasını paylaş. Bu dosyayı `iz/index.html` üzerine kopyalama. `dist/` Git dışında kalır.

### Yayın öncesi kontrol listesi

- [ ] Sürüm numarasını ve sürüm notlarını güncelle. Temiz kurulumla `npm run check` çalıştır.
- [ ] İki, üç ve dört oyunculu birer maç oyna. Profil, mod, harita ve tuş ayarlarının yeniden yüklemede korunduğunu denetle.
- [ ] Envanter ve anında kullanım seçeneklerini dene. Oda sunucusunda konuk tuşlarını ve EMP kilidini doğrula.
- [ ] Tur bitişi, eleme tekrarı, maç toplamı ve rövanşı kontrol et.
- [ ] Çevrim içi özellikleri farklı ağlardaki iki cihazda doğrula. Test edilemeyen koşulları belirt.

## Sıradaki işler

[Mobil görevler ve sonraki sürümler](ROADMAP.md) belgesinde Claude için dokunmatik komutlar, envanter arayüzü, gerçek cihaz testleri ve ortak dosyalara ilişkin notlar bulunur.
