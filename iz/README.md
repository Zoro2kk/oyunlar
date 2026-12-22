# İZ • Neon Arena

[GitHub Pages’teki yayımlanmış sürümü oyna](https://zoro2kk.github.io/oyunlar/iz/)

İZ, iki veya üç oyuncunun aynı arenada birbirinin yolunu kesmeye çalıştığı bir 2D tarayıcı oyunudur. Her oyuncu sürekli ilerler ve arkasında neon bir iz bırakır. Duvara, engele veya kendi izi dahil herhangi bir ize çarpan elenir. Elenenin izleri hemen silinir. Son kalan 1 puan alır. Beraberlikte puan verilmez. Seçilen 5, 10 veya 15 puan hedefine ilk ulaşan maçı kazanır.

## V2.0 ile gelenler

**Bir bota karşı oynamak için** Profiller’i aç, ikinci oyuncunun Bot kutusunu işaretle, seviyeyi seç ve Kaydet ve yeni maç’a bas. Üç kişilik oyunda iki bota farklı seviyeler verebilirsin. Mevcut profiller ilk açılışta Normal seviyeyi kullanır.

| Seviye | Karar verirken taradığı alan | Davranış |
|---|---|---|
| Kolay | 8 kareye kadar | Yakındaki çıkışlara bakar, daha sık yön değiştirir. |
| Normal | 40 kareye kadar | Açık alanı ve ulaşabileceği güçleri daha iyi değerlendirir. |
| Zor | 96 kareye kadar | Rakibin önündeki 4 adımı inceler ve yolunu kesmeye çalışır. |
| Usta | 180 kareye kadar | Rakibin önündeki 8 adımı inceler ve arena sınırına yaklaşırken dönüş alanı bırakır. |

Tüm seviyelerde botlar oyuncularla aynı hareket hızı, güç ve atlama kurallarını kullanır. Tarama alanı, bir yönü değerlendirirken bakılan erişilebilir kare sayısıdır. Daha yüksek seviye her turu kazanmayı garanti etmez.

- **Modlar** menüsünde Klasik, Yıldırım veya Kaos’u seç. Kayıttan önce kuralları değiştirebilirsin. Yıldırım’da oyun hızlanır ve arena daralır. Kaos’ta güçler, rastgele başlangıç ve engeller açılır. Seçili harita ve ses ayarları korunur.
- **Tuşlar** menüsünde bir eylemi seçip yeni tuşa bas. Kaydettiğinde aynı cihazda sonraki maçlar da bu tuşları kullanır. Boşluk ayrılmıştır.
- **Eleme bildirimi** sırasında ok, eleyen oyuncudan elenene gider. Kendi izine, duvara veya başka oyuncuyla aynı kareye çarptığında kimseye eleme yazılmaz. Tur puanını son kalan oyuncu alır.
- **Tekrar izle** ile tur bittiğinde her elemenin son 5 saniyesini izleyebilirsin. Kısa turlarda yalnızca oynanan süre gösterilir. Aynı anda elenenlerin klibi ortaktır. Görüntüyü durdurabilir, zaman çubuğunu sürükleyebilir veya yarı hızda izleyebilirsin. Tekrarlar sonraki turda silinir. Konuk yalnızca bağlı olduğu sürede aldığı kareleri görür.
- **İstatistikler** tur ve maç boyunca hayatta kalınan süreyi, eleme sayısını, toplanan güçleri, atlamaları ve puanı gösterir. **Rövanş** aynı ayarlarla skoru ve maç istatistiklerini sıfırlar. Yerel liderlik geçmişi korunur.

## Özellikler

- **Arena** — İki kişide 96 × 56, üç kişide 128 × 72 kare. Altı harita seçeneği ve çizim editörü var.
- **Modlar** — Rastgele başlangıç ve engeller, daralan alan, kaos, karanlık, sonsuz iz ve hızlanan oyun birlikte kullanılabilir.
- **Güçler** — Turbo, hayalet, kalkan, buz, patlama, portal ve makas. Simgenin merkezindeki 3 × 3 karelik alana girmek yeterli. Aynı anda en fazla iki güç bulunur.
- **Profiller** — İsim, avatar, renk, desen ve parlaklık seçilebilir. Yerel liderlik tablosu galibiyetleri, serileri, hayatta kalma süresini, seviyeyi ve XP’yi gösterir.
- **Performans** — Modlar menüsünde düşük grafik seçeneği, FPS göstergesi, müzik ve ses ayarları bulunur.

## Başlangıç ve kontroller

Yerel oyun için bu klasörü bir arada tut ve index.html dosyasını güncel bir tarayıcıda aç. Tek dosyalı sürümü üretmek için Node.js ile bu klasörde `npm run build` çalıştır. Oyun `dist/` dizinine yazılır. Profiller'den ikinci ve üçüncü oyuncuyu bot yapabilirsin. Modlar'da maç hedefini ve kuralları seç. Haritalar'da sürükleyerek çiz, tekrar üzerinden geçerek sil. Profiller, ayarlar, liderlik ve iki harita boyutu için ayrı çizimler tarayıcıda saklanır.

| Oyuncu | Yön | İz üzerinden atlama |
|---|---|---|
| 1 | WASD | E |
| 2 | Oklar | Sağ Shift |
| 3 | IJKL | O |

Boşluk başlatır ve duraklatır. İz üzerinden atlamak için çarpmadan hemen önce yetenek tuşuna bas. Yetenek başarılı olursa 15 saniye bekle. İzler 30 saniyede kaybolur. Sonsuz modda elenene kadar kalır. Karanlık modda ortak görüş alanı kullanılır.

## Online

Ev sahibi oyuncu sayısını, profilleri ve modları seçer. Her konuk için ayrı davet oluşturur. Konuk Online kısmına kodu yapıştırıp yanıt oluşturur. Ev sahibi bu yanıtı yapıştırıp bağlantıyı tamamlar. Konuklar kendi cihazlarındaki 1. oyuncu tuşlarıyla oynar. Varsayılan tuşlar WASD ve E’dir. Maçı ev sahibi yönetir ve sonuçlar onun tarayıcısına kaydedilir.

Davetleri yalnız güvenilir arkadaşlarla paylaş. WebRTC, Google STUN kullanır. Ağ adresleri karşı tarafa görünebilir. TURN hizmeti dahil değildir. Bazı ağlarda doğrudan bağlantı kurulamayabilir.

## İsteğe bağlı oda sunucusu

Python 3.11 veya daha yeni bir sürümle bu dizinde çalıştır.

```
python -m pip install "aiohttp>=3.10,<4"
python server.py
```

Aynı bilgisayarda http://127.0.0.1:8765 aç. Online menüsünde Alternatif bağlantı bölümünden oda oluştur. Her konuk için ayrı kod kullan. Uzak erişim için kendi HTTPS sunucunda `/`, `/arena.css`, `/bots.js`, `/controls.js`, `/round.js` ve `/room` yollarını bu yerel servise yönlendir ve WebSocket yükseltmesini etkinleştir. Tüm oyuncular aynı HTTPS adresini özel oda alanına girer. Oda kodunu gizli tut. Sunucu oyun verilerini aktarır ve dosyaya kaydetmez. Oturum sınırı 4 saattir. GitHub Pages yalnızca HTML sürümünü sunar, Python çalıştırmaz.

## Geliştirme geçmişi

İlk sürüm aynı klavyede oynanan bir iz yarışıydı. Ardından üç kişilik arena büyütüldü, çizim performansı iyileştirildi ve süreli izler, rastgele haritalar ile profiller eklendi. Sonraki sürüm botları, özel güçleri, harita editörünü ve çevrimiçi oyunu getirdi. Son testlerde ikinci tura geçiş, hızlı çizimdeki boşluklar ve çarpışma hataları düzeltildi. Güç toplama alanı genişletildi.

## Koda nereden başlamalı?

- [index.html](index.html) oyun arayüzünü, CSS stillerini ve JavaScript kodunu içerir. Harita üretimi için `makeLayout()` ve `setup()`, oyun kuralları için `update()`, Canvas çizimi için `paint()` işlevlerine bak. Profil ve ayarlar `localStorage` içinde tutulur.
- [bots.js](bots.js) içindeki `brain()` yön ve atlama kararlarını verir. [controls.js](controls.js) tuş seçimlerini yönetir. [round.js](round.js) hazır kuralları, eleme kayıtlarını, istatistikleri ve tekrarları yönetir.
- [server.py](server.py) isteğe bağlı Python ve aiohttp tabanlı WebSocket oda sunucusudur. Üç yerel tarayıcı oturumunda test edildi. Farklı ağlardan bağlantı henüz doğrulanmadı.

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
- [GitHub Actions](../.github/workflows/iz.yml) development ve main dallarına gönderilen değişikliklerde, İZ ile ilgili çekme isteklerinde ve `v*` veya `iz-v*` etiketlerinde aynı kontrolleri çalıştırır. Başarılı çalışmada tek dosyalı oyun indirilebilir. Otomatik dağıtım yapılmaz.

Yayın öncesi kontrol listesi

- [ ] Sürüm numarasını ve sürüm notlarını güncelle. Temiz kurulumla `npm run check` çalıştır.
- [ ] İki ve üç oyunculu birer maç oyna. Profil, mod, harita ve tuş ayarlarının yeniden yüklemede korunduğunu denetle.
- [ ] Tur bitişi, eleme tekrarı, maç toplamı ve rövanşı kontrol et.
- [ ] Çevrim içi özellikleri farklı ağlardaki iki cihazda doğrula. Test edilemeyen koşulları belirt.

## Gelecek sürümler için fikirler

- Çevrimiçi bağlantıyı farklı ağlarda test etmek, kalıcı sunucu ve kısa oda kodlu lobi eklemek.
- Takımlı ve 4–8 kişilik maçları denemek.
- Mobil kontroller ve oyun kumandası desteği eklemek.
