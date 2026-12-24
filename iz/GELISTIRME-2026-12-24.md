# İZ • 24 Aralık 2026 geliştirme günlüğü

**3.0.0-beta.4** · [Oyunu aç](https://zoro2kk.github.io/oyunlar/iz/?v=3.0.0-beta.4) · [Kerkenez](https://zoro2kk.github.io/oyunlar/arcade/) · [Yayın değişiklikleri](https://github.com/Zoro2kk/oyunlar/commit/9fea4516efef5d9258fd98f0a1b161724efa7915) · [Kullanım ve sunucu rehberi](ARENA.md)

Güne [2.4 kaynaklarını](https://github.com/Zoro2kk/oyunlar/tree/b9170c0677dcb809aa54a3a89d982fe4c72f5573/iz) inceleyerek başladık. [İlk teknik rapor](TEKNIK-DURUM.md) o günkü sorunları ve önerileri kaydediyor. Önceliği telefondan oynayabilmeye, arkadaşlarla oda kurmaya ve konuk ekranındaki gecikmeye verdik.

## Ne değişti ve neden?

| Aşama | Oyuncunun ihtiyacı | Uygulama |
|---|---|---|
| 2.5 · Kontroller ve kurallar | Telefonda tuşlara erişmek, mod hedeflerini anlayabilmek | [Dokunmatik kontroller](controls.js) ile sahada kaydırma ve güç düğmeleri eklendi. [Kral ve Yarış](objectives.js) hedefleri güncellendi. Kral’da taç toplam 60 saniye tutuluyor. Yarış’ta her tur değişen parkurda sıradaki numara gösteriliyor. [Alan Kapmaca](territory.js) modunda rakibin kuyruğunu kesen alanını devralıyor. Bomba ve Enfeksiyon kaldırıldı. |
| 2.6 · Özel oda | Dosya indirmeden arkadaş davet etmek | [Online](lobby.js) üzerinden altı haneli kodla 2–4 kişilik oda kuruluyor. [PeerJS](peer-room.js) sadece internet odasına girince yükleniyor. Aynı ağ için [yerel sunucu](server.py) da var. Ev sahibi oyunu hesaplıyor, konuklar komut gönderiyor. |
| 2.6 · Adalet ve gecikme | Botun rakip izinden geçmesini ve konukta görüntünün donmasını önlemek | Rakip izini atlama botlar için varsayılan olarak kapatıldı. [Ağ kodu](netplay.js) yerel yönü hemen gösteriyor, rakiplerin hareketlerini gelen konumlar arasında yumuşatıyor. Çarpışmayı ev sahibi belirliyor. Eksik güncellemede tam durumla eşitleme yapılıyor. |
| 2.7–2.9 · Oda, arayüz ve kariyer | Bağlantı koptuğunda dönebilmek, maçı ve kişisel ilerlemeyi takip etmek | [Oda araçları](rooms27.js) davet, gecikme göstergesi, bot yönetimi, sohbet ve oylama sağlıyor. [Arayüz](visual28.js) maç kurulumunu ve sonuçları gösteriyor. [Kariyer](career29.js) XP, seviye, görevler, başarımlar ve görünümleri tarayıcıda saklıyor. |
| 3.0 beta 1 · Arena | Hesap, arkadaşlık ve dereceli düello | [Arena istemcisi](arena30.js) ve [Python hizmeti](arena_service.py) eklendi. Puanlar ve arkadaşlıklar sunucuda tutuluyor. GitHub Pages statik oyunu sunuyor. Ortak Arena hizmetinin barındırılması ayrı bir iş. |
| Beta 2 · Görsel seçim | Modu kapaktan tanımak ve gemiyi kişiselleştirmek | 10 moda ayrı SVG kapak çizildi. Altı gemi ve altı iz stili önizlenebiliyor. Görünüm seçimi çarpışma alanını veya hızı değiştirmiyor. |
| Beta 3 · Tekrar hazır kontrolü | Bir önceki turdaki onayla yeni turun başlamasını önlemek | [Tur sonunda](index.html) bağlı konukların hazır durumu sıfırlanıyor. Konuklar tekrar onay verince ev sahibi başlatıyor. Molalarda onaylar korunuyor. Sohbet sağda, kadro ve mod seçimi solda. Dar ekranda alt alta geliyor. Öneriler sohbet kartından oylanıyor. Her oyuncunun son oyu geçerli. |
| Beta 4 · Açılış ve işlem yükü | Aynı oyunu tekrar indirmemek ve uzun izlerin işlem maliyetini düşürmek | [Derleme](pack.js), [yükleme ekranı](loading.html) ve [Service Worker](pages-worker.js) birlikte çalışıyor. PeerJS üzerinden güncelleme hazırlarken ev sahibi değişen iz karelerini kaydediyor. Bir önceki durum yoksa tam paket gönderiliyor. |

![Örnek oyuncularla oda ve sohbetten oylama](https://raw.githubusercontent.com/Zoro2kk/oyunlar/9fea4516efef5d9258fd98f0a1b161724efa7915/arcade/iz-30-oda.png)

## Açılışta ve maçta hangi veriler aktarılıyor?

1. İlk girişte küçük HTML sayfası yükleme ekranını gösteriyor. Oyun kodu çalışıp menüyü hazırlayınca ekran kapanıyor. Dosya yüklenemezse tekrar deneme düğmesi çıkıyor.
2. Tarayıcı destekliyorsa kayıt tamamlandığında oyun paketi ve başlangıç sayfası o cihazda saklanıyor. Sonraki girişte başlangıç sayfası yeni sürümü kontrol ediyor. İçerik değişince dosya adı da değişiyor. Açık maç otomatik yenilenmiyor.
3. Bağlantı kurulamazsa veya iki saniye içinde yanıt gelmezse kayıtlı sayfa kullanılabiliyor. Çevrimdışı bot ve aynı cihazdaki maçlar oynanabiliyor. İnternet odası için bağlantı gerekiyor. Önbellek sohbetleri, hesapları veya canlı oda trafiğini saklamıyor.
4. Maç içindeki gecikme için paket hazırlama süresi, bağlantı gecikmesi ve çizim süresi ayrı ölçülmeli. Önbellek tek başına konuk gecikmesini çözmüyor.

## Neyi doğruladık?

| Deney | Sonuç ve sınır |
|---|---|
| [Yerel Chrome açılış testi](tests/pages-smoke.cjs) | Paket isteğine 220 ms gecikme eklenen koşuda ilk giriş 642 ms, tekrar giriş 76 ms sürdü. Tekrar girişte JS için 0 bayt aktarıldı. Başlangıç HTML isteği devam etti. Yükleme hatası, davet, çevrimdışı bot maçı ve güncelleme sonrası çevrimdışı açılış geçti. Bu süreler canlı site için garanti değildir. |
| [İz işleme](tests/trail-perf.cjs) | 1.200 hücre ve 900 güncellemede beş ölçümün ortancası tam taramada 165,1 ms, değişim kaydında 15,1 ms oldu. İki yöntem aynı paketleri üretti. Bu süre yalnızca paket hazırlama işinin toplamını ölçüyor. |
| [Oda](tests/room_check.py) | Chrome’da ev sahibi ve üç konukla yerel ağ ve PeerJS testleri geçti. Yeniden bağlanma, yeni oyuncunun hazır durumu, 80 ms komut gecikmesi, iz çarpışması, sohbetten oy, yeni tur, rövanş ve oda kapatma denendi. Dosyadan internet odası açılışı da geçti. |
| [Oyun](tests/offline-smoke.cjs) ve [ağ](tests/netplay.cjs) | 10 kapak, 60 mod ve harita birleşimi, 3.000 eşitleme kontrolü, botlar, mobil ekran boyutları, iz silme ve kayıp güncelleme testleri geçti. |
| [Kariyer](tests/career29.cjs) ve [Arena](tests/arena_check.py) | Yerel ilerleme, profil ayrımı, günlük sıfırlama, hesap, arkadaşlık, düello ve puan testleri geçti. Arena testi geçici veritabanıyla çalıştı. |

### Canlı kontrol ve GitHub denetimi

- GitHub Pages’te oyun, önbellek dosyaları, kütüphane ve oda görseli yayımlanan dosyalarla eşleşti. Temiz Chrome profilinde menü ilk girişte ve aynı profilde site bağlantısı engellendikten sonra tekrar açıldı.
- [İlk GitHub denetiminde](https://github.com/Zoro2kk/oyunlar/actions/runs/51594730029) 111 tarayıcı testi geçti. Bot karşılaştırmasının yerel dosya filtresi rakamları dışladığı için career29.js yüklenemedi. [Test sunucusunun filtresi](tests/bot-benchmark.js) düzeltildi. Artık açılıştaki JavaScript hataları karşılaştırma başlamadan raporlanıyor.

## Kaynaklar ve yayın

- Güncel kaynak, test ve belgeler [development/iz](https://github.com/Zoro2kk/oyunlar/tree/development/iz) altında. Kurulum ve tekrar deneme komutları [README](README.md) ve [Arena rehberinde](ARENA.md).
- `node pack.js` tek dosyalık çevrimdışı HTML ve Pages için üç dosya üretir. Pages’e `dist/pages/index.html`, `dist/pages/iz-sw.js` ve komutun yazdırdığı içerik kimlikli JS dosyası birlikte gider. Yayın hedefi [main/iz](https://github.com/Zoro2kk/oyunlar/tree/main/iz).
- [Kütüphanede](https://github.com/Zoro2kk/oyunlar/tree/main/arcade) İZ sürümü, iki oyun bağlantısı, açıklama ve galeri güncellendi. Yapımcılar bölümü korundu.

## Sırada ne var?

1. Bir bilgisayar ve bir fiziksel telefonla farklı ağlardan odaya katıl. Ek konuklarla dört kişilik oda denemesi yap. Komut onayı, paket aralığı ve FPS değerlerini hem kısa hem uzun izlerde kaydet. Zayıf cihazın ev sahibi ve konuk olduğu durumları ayrı karşılaştır.
2. Mobil tarayıcıda ekran kilidi, arka plana geçiş, ağ değiştirme, geri bağlanma ve yeni sürüme geçişi kontrol et. Eski hazır onayı yeni oyuncuya geçmemeli.
3. Ortak Arena hizmeti için barındırma bütçesi, kalıcı veritabanı, yedekleme ve veri saklama kararlarını kesinleştir. Ardından eşzamanlı oda yükünü ölç. Bu adımlar tamamlanana kadar Arena ayrı bir sunucu gerektiriyor.
4. Yeni ölçümlere göre en büyük gecikme kaynağını seç. Daha fazla kozmetik ve mod için [yol haritasını](ROADMAP.md) güncelle.
