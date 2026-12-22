# İZ • Neon Arena

[Tarayıcıda oyna](https://zoro2kk.github.io/oyunlar/iz/)

İZ, iki veya üç oyuncunun aynı arenada birbirinin yolunu kesmeye çalıştığı bir 2D tarayıcı oyunudur. Her oyuncu sürekli ilerler ve arkasında neon bir iz bırakır. Duvara, engele veya kendi izi dahil herhangi bir ize çarpan elenir. Elenenin izleri hemen silinir. Son kalan 1 puan alır. Beraberlikte puan verilmez. Seçilen 5, 10 veya 15 puan hedefine ilk ulaşan maçı kazanır.

## Özellikler

- **Arena** — İki kişide 96 × 56, üç kişide 128 × 72 kare. Altı harita seçeneği ve çizim editörü var.
- **Modlar** — Rastgele başlangıç ve engeller, daralan alan, kaos, karanlık, sonsuz iz ve hızlanan oyun birlikte kullanılabilir.
- **Güçler** — Turbo, hayalet, kalkan, buz, patlama, portal ve makas. Simgenin merkezindeki 3 × 3 karelik alana girmek yeterli. Aynı anda en fazla iki güç bulunur.
- **Profiller** — İsim, avatar, renk, desen ve parlaklık seçilebilir. Yerel liderlik tablosu galibiyetleri, serileri, hayatta kalma süresini, seviyeyi ve XP’yi gösterir.
- **Performans** — Modlar menüsünde düşük grafik seçeneği, FPS göstergesi, müzik ve ses ayarları bulunur.

## Başlangıç ve kontroller

Yerel oyun için index.html dosyasını güncel bir tarayıcıda aç. Profiller'den ikinci ve üçüncü oyuncuyu bot yapabilirsin. Modlar'da maç hedefini ve kuralları seç. Haritalar'da sürükleyerek çiz, tekrar üzerinden geçerek sil. Profiller, ayarlar, liderlik ve iki harita boyutu için ayrı çizimler tarayıcıda saklanır.

| Oyuncu | Yön | İz üzerinden atlama |
|---|---|---|
| 1 | WASD | E |
| 2 | Oklar | Sağ Shift |
| 3 | IJKL | O |

Boşluk başlatır ve duraklatır. İz üzerinden atlamak için çarpmadan hemen önce yetenek tuşuna bas. Yetenek başarılı olursa 15 saniye bekle. İzler 30 saniyede kaybolur. Sonsuz modda elenene kadar kalır. Karanlık modda ortak görüş alanı kullanılır.

## Online

Ev sahibi oyuncu sayısını, profilleri ve modları seçer. Her konuk için ayrı davet oluşturur. Konuk Online kısmına kodu yapıştırıp yanıt oluşturur. Ev sahibi bu yanıtı yapıştırıp bağlantıyı tamamlar. Konuklar WASD ve E ile oynar. Maçı ev sahibi yönetir ve sonuçlar onun tarayıcısına kaydedilir.

Davetleri yalnız güvenilir arkadaşlarla paylaş. WebRTC, Google STUN kullanır. Ağ adresleri karşı tarafa görünebilir. TURN hizmeti dahil değildir. Bazı ağlarda doğrudan bağlantı kurulamayabilir.

## İsteğe bağlı oda sunucusu

Python 3.11 veya daha yeni bir sürümle bu dizinde çalıştır.

```
python -m pip install "aiohttp>=3.10,<4"
python server.py
```

Aynı bilgisayarda http://127.0.0.1:8765 aç. Online menüsünde Alternatif bağlantı bölümünden oda oluştur. Her konuk için ayrı kod kullan. Uzak erişim için kendi HTTPS sunucunda / ve /room yollarını bu yerel servise yönlendir ve WebSocket yükseltmesini etkinleştir. Tüm oyuncular aynı HTTPS adresini özel oda alanına girer. Oda kodunu gizli tut. Sunucu oyun verilerini aktarır ve dosyaya kaydetmez. Oturum sınırı 4 saattir. GitHub Pages yalnızca HTML sürümünü sunar, Python çalıştırmaz.

## Geliştirme geçmişi

İlk sürüm aynı klavyede oynanan bir iz yarışıydı. Ardından üç kişilik arena büyütüldü, çizim performansı iyileştirildi ve süreli izler, rastgele haritalar ile profiller eklendi. Sonraki sürüm botları, özel güçleri, harita editörünü ve çevrimiçi oyunu getirdi. Son testlerde ikinci tura geçiş, hızlı çizimdeki boşluklar ve çarpışma hataları düzeltildi. Güç toplama alanı genişletildi.

## Koda nereden başlamalı?

- [index.html](index.html) oyun arayüzünü, CSS stillerini ve JavaScript kodunu içerir. Harita üretimi için `makeLayout()` ve `setup()`, oyun kuralları için `update()`, botlar için `brain()`, Canvas çizimi için `paint()` işlevlerine bak. Profil ve ayarlar `localStorage` içinde tutulur.
- [server.py](server.py) isteğe bağlı Python ve aiohttp tabanlı WebSocket oda sunucusudur. Üç yerel tarayıcı oturumunda test edildi. Farklı ağlardan bağlantı henüz doğrulanmadı.

## Gelecek sürümler için fikirler

- Çevrimiçi bağlantıyı farklı ağlarda test etmek, kalıcı sunucu ve kısa oda kodlu lobi eklemek.
- Takımlı ve 4–8 kişilik maçları denemek.
- Botların kararlarını geliştirmek, mobil kontroller ve oyun kumandası desteği eklemek.
