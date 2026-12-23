# İZ • Neon Arena

[GitHub Pages’teki yayımlanmış sürümü oyna](https://zoro2kk.github.io/oyunlar/iz/)

İZ, 2–4 oyuncunun sürekli ilerleyerek neon izler bıraktığı bir tarayıcı oyunudur. İstersen tek klavyede oyna, istersen rakipleri bot yap veya arkadaşlarını çevrim içi davet et.

**[Katkı rehberi](../CONTRIBUTING.md)** · **[Yeni oyun modu ekle](ADDING-MODES.md)** · [Yol haritası](ROADMAP.md) · [Claude’un iki mobil görevi](CLAUDE-TASKS.md) · [Testler](#her-sürümde-denetim)

## V2.4 nasıl denenir?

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
| Kral | 2–4 | Taca veya taşıyana en fazla 2 kare yaklaş. 60 saniyede tacı toplamda en uzun süre tut. |
| Yarış | 2–4 | 1’den 5’e kadar her kapıya sırayla 2 kare yaklaş. İlk bitiren kazanır. 90 saniye dolarsa geçilen kapı sayısı belirleyicidir. |
| Alan Kapmaca | 2–4 | Kendi kesintisiz izine dönerek kapalı alan çiz. İçindeki boş kareler ve rakip alanları senin olur, izin temizlenir. 60 saniye sonunda en çok kareyi al. |
| Bomba | 2–4 | 15 saniye dolmadan rakibe 2 kare yaklaşarak bombayı devret. Devir süreyi sıfırlamaz. Patlamada taşıyan elenir. Son kalan kazanır. |
| Enfeksiyon | 3–4 | Bir oyuncu enfekte başlar. Çarpan veya taşıyana 2 kare yaklaşan oyuncular enfekte olarak döner. 60 saniye sağlıklı kalanların her biri puan alır. Herkes enfekte olursa ilk taşıyan kazanır. |
| Takım Savaşı | 4 | 1 ve 3, 2 ve 4’e karşı oynar. Tüm izler tehlikelidir. Rakip takım elenince iki takım arkadaşı da puan alır. |
| Üç Can | 2–4 | Çarpınca bir can kaybedersin. Son canı kalan oyuncu kazanır. |
| Kristal Avı | 2–4 | Kristale 2 kare yaklaş. Aynı anda birden fazla oyuncu ulaşırsa en yakındaki alır. İlk 7 kristali toplayan veya 60 saniye sonunda en çok kristali olan kazanır. |
| Sıcak Bölge | 2–4 | Çemberin içinde tek başına kaldığın süre sayılır. Rakip girince sayaç durur. Bölge 9 saniyede bir taşınır. 45 saniyede en uzun süreyi toplayan kazanır. |
| Eleme Ligi | 2–4 | Rakiplerini eleyerek 5 elemeye ulaş veya 60 saniye sonunda en çok elemeyi yap. Kesik pembe halka liderleri gösterir. Kendi izine çarpmak ve kafa kafaya çarpışmak eleme kazandırmaz. |
| Turnuva | 4 | İlk yarı finalde 1 ve 2, ikincide 3 ve 4 karşılaşır. Yarı final galipleri finalde oynar. Beraberlikte aynı eşleşme tekrarlanır. |

Turnuva dışında galibiyet başına bir puan alırsın. **Ayarlar** menüsünden 1, 3, 5, 10 veya 15 puanlık maç seçebilirsin. Eşitlikte tur puanı verilmez. Kral ve Bomba’da devirden sonra 1,5 saniyelik koruma vardır. Kral, Yarış, Alan Kapmaca, Enfeksiyon, Kristal Avı, Sıcak Bölge, Eleme Ligi ve canın kaldığı sürece Üç Can’da çarpışmadan 1,2 saniye sonra boş bir yolda yeniden başlarsın. Yol yoksa oyun tekrar dener. Üç Can’da herkes 5 saniye boyunca arenaya dönemezse tur berabere biter.

## Bot ve maç ayarları

**Bir bota karşı oynamak için** Profiller’i aç, ikinci oyuncunun Bot kutusunu işaretle, seviyeyi seç ve Kaydet ve yeni maç’a bas. Üç kişilik oyunda iki bota farklı seviyeler verebilirsin. Seviye seçilmemiş profiller Normal seviyeyi kullanır.

| Seviye | Karar verirken taradığı alan | Davranış |
|---|---|---|
| Kolay | 8 kareye kadar | Yakındaki çıkışlara bakar, daha sık yön değiştirir. |
| Normal | 40 kareye kadar | Açık alanı ve ulaşabileceği güçleri daha iyi değerlendirir. |
| Zor | 96 kareye kadar | Rakibin önündeki 4 adımı inceler ve yolunu kesmeye çalışır. |
| Usta | 180 kareye kadar | Rakibin önündeki 8 adımı inceler ve arena sınırına yaklaşırken dönüş alanı bırakır. |

Kristal Avı’nda Kolay bot en yakın kristale yönelir. Normal bot o kristale giden yolu arar. Zor ve Usta botlar tüm kristallere giden yolları portalları da hesaba katarak karşılaştırır. Sıcak Bölge’de çemberin içinde dönmeye, Eleme Ligi’nde öndeki rakibin yolunu kesmeye çalışırlar. Hareketli duvarların bir sonraki konumunu da hesaba katarlar.

Tüm seviyelerde botlar oyuncularla aynı hareket hızı, güç ve atlama kurallarını kullanır. Tarama alanı, bir yönü değerlendirirken bakılan erişilebilir kare sayısıdır. Daha yüksek seviye her turu kazanmayı garanti etmez.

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

Herkes aynı sürümü açmalı. Ev sahibi oyuncu sayısını, profilleri ve modları seçer. Her konuk için ayrı davet oluşturur. Konuk Online kısmına kodu yapıştırıp yanıt oluşturur. Ev sahibi bu yanıtı yapıştırıp bağlantıyı tamamlar. Konuklar kendi cihazlarındaki 1. oyuncu tuşlarıyla oynar. Varsayılan yön ve atlama tuşları WASD ve E, envanter tuşları F ve G’dir. Maçı ev sahibi yönetir ve sonuçlar onun tarayıcısına kaydedilir.

Davetleri yalnız güvenilir arkadaşlarla paylaş. WebRTC, Google STUN kullanır. Ağ adresleri karşı tarafa görünebilir. TURN hizmeti dahil değildir. Bazı ağlarda doğrudan bağlantı kurulamayabilir.

## İsteğe bağlı oda sunucusu

Python 3.11 veya daha yeni bir sürümle bu dizinde çalıştır.

```
python -m pip install "aiohttp>=3.10,<4"
python server.py
```

Aynı bilgisayarda http://127.0.0.1:8765 aç. Online menüsünde Alternatif bağlantı bölümünden oda oluştur. Her konuk için ayrı kod kullan. Uzak erişim için kendi HTTPS sunucunda `/`, `/arena.css`, `/bots.js`, `/controls.js`, `/round.js`, `/modes.js`, `/tournament.js`, `/objectives.js`, `/challenges.js`, `/territory.js`, `/powers.js`, `/deployables.js`, `/map-store.js`, `/editor-board.js`, `/map-editor.js`, `/portals.js` ve `/room` yollarını bu yerel servise yönlendir ve WebSocket yükseltmesini etkinleştir. Tüm oyuncular aynı HTTPS adresini özel oda alanına girer. Oda kodunu gizli tut. Sunucu oyun verilerini aktarır ve dosyaya kaydetmez. Oturum sınırı 4 saattir. GitHub Pages yalnızca HTML sürümünü sunar, Python çalıştırmaz.

## Geliştirme geçmişi

İlk sürüm aynı klavyede oynanan bir iz yarışıydı. Ardından üç kişilik arena büyütüldü, çizim performansı iyileştirildi ve süreli izler, rastgele haritalar ile profiller eklendi. Sonraki sürüm botları, özel güçleri, harita editörünü ve çevrimiçi oyunu getirdi. Son testlerde ikinci tura geçiş, hızlı çizimdeki boşluklar ve çarpışma hataları düzeltildi. Güç toplama alanı genişletildi.

## Koda nereden başlamalı?

[Yeni mod ekleme rehberinde](ADDING-MODES.md) oynanış kurallarını ve testleri adım adım inceleyebilirsin.

- [map-editor.js](map-editor.js) harita kitaplığını ve oyun alanına yerleştirmeyi, [editor-board.js](editor-board.js) çizim ve geri alma araçlarını, [map-store.js](map-store.js) eski kayıtları ve paylaşım kodlarını, [portals.js](portals.js) portal geçişlerini yönetir.
- [index.html](index.html) oyun arayüzünü, CSS stillerini ve JavaScript kodunu içerir. Harita üretimi için `makeLayout()` ve `setup()`, oyun kuralları için `update()`, Canvas çizimi için `paint()` işlevlerine bak. Profil ve ayarlar `localStorage` içinde tutulur.
- [bots.js](bots.js) içindeki `brain()` yön ve atlama kararlarını verir. [controls.js](controls.js) tuş seçimlerini yönetir. [round.js](round.js) hazır kuralları, eleme kayıtlarını, istatistikleri ve tekrarları yönetir.
- [modes.js](modes.js) mod seçimini, takım kurallarını, enfeksiyonu, canları ve yeniden doğmayı yönetir. [objectives.js](objectives.js) Kral, Bomba ve Yarış’ı, [challenges.js](challenges.js) Kristal Avı, Sıcak Bölge ve Eleme Ligi’ni, [territory.js](territory.js) alan hesaplarını, [tournament.js](tournament.js) turnuva tablosunu içerir.
- [powers.js](powers.js) güç listesini, toplama ve envanter kurallarını, efektleri ve Zaman bükme geçmişini yönetir. [deployables.js](deployables.js) mayın, duvar ve klonların yerleşimini, süresini ve çizimini yönetir.
- [server.py](server.py) isteğe bağlı Python ve aiohttp tabanlı WebSocket oda sunucusudur. Dört yerel tarayıcı oturumunda test edildi. Farklı ağlardan bağlantı henüz doğrulanmadı.

## Her sürümde denetim

Node.js 22 ve Python 3.11 veya daha yeni bir Python sürümüyle `iz/` klasöründe çalıştır.

```sh
python3 -m pip install "aiohttp>=3.10,<4"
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
2. [Yayın farkını incele](https://github.com/Zoro2kk/oyunlar/compare/main...development). PR açarken hedef `main`, kaynak `development` olmalı. Kaynak dosyalarını, testleri, belgeleri ve iş akışını koru. Son denetim geçince repo sahibi normal bir birleştirme commit’i ile yayınlayabilir.
3. GitHub Pages, `main` kökünden [oyun sayfasını](https://zoro2kk.github.io/oyunlar/iz/) ve sayfanın kullandığı JS ve CSS dosyalarını sunar. [Pages yapılandırması](../_config.yml) testleri, araçları ve belgeleri web çıktısından ayırır. Diğer kök HTML sayfaları yerinde kalır.
4. [Pages dağıtımı](https://github.com/Zoro2kk/oyunlar/actions/workflows/pages/pages-build-deployment) tamamlanınca canlıdaki sürüm etiketini ve güç menüsünü kontrol et. Hatalı yayında ilgili birleştirmeyi geri alan bir PR aç.
5. Çevrim dışı dağıtım için Actions içindeki `iz-neon-arena` arşivini veya `npm run build` ile üretilen `iz/dist/iz-<sürüm>.html` dosyasını paylaş. Bu dosyayı `iz/index.html` üzerine kopyalama. `dist/` Git dışında kalır.

### Yayın öncesi kontrol listesi

- [ ] Sürüm numarasını ve sürüm notlarını güncelle. Temiz kurulumla `npm run check` çalıştır.
- [ ] İki, üç ve dört oyunculu birer maç oyna. Profil, mod, harita ve tuş ayarlarının yeniden yüklemede korunduğunu denetle.
- [ ] Envanter ve anında kullanım seçeneklerini dene. Oda sunucusunda konuk tuşlarını ve EMP kilidini doğrula.
- [ ] Tur bitişi, eleme tekrarı, maç toplamı ve rövanşı kontrol et.
- [ ] Çevrim içi özellikleri farklı ağlardaki iki cihazda doğrula. Test edilemeyen koşulları belirt.

## Sıradaki işler

[Mobil görevler ve sonraki sürümler](ROADMAP.md) belgesinde Claude için dokunmatik komutlar, envanter arayüzü, gerçek cihaz testleri ve ortak dosyalara ilişkin notlar bulunur.
