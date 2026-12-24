# İZ 3.0.0-beta.5 · Konuk hareketi

Konuğun kendi gemisi bir sonraki paket geciktiğinde ilk hücrenin sonunda duruyordu. [Önceki sürüm](tests/fixtures/motion-beta4.js) en çok 80 ms ilerliyordu. [Yeni hareket kodu](netplay.js) yalnızca ekrandaki konumu değiştiriyor. Oda sahibinin son durumu, hücre süresi, onaylanan yön sırası, henüz onaylanmamış tuşlar ve ölçülen ping kullanılıyor.

## Sonuçlar

Her satır aynı paketler ve komutlarla iki kez oynatılan 17.700 görüntü karesini kapsar. Önceki ve yeni değerler yan yana gösterilmiştir.

| Parkur | Tek yön gecikme | Duraklayan kare | Geri hareket eden kare | Belirgin geri sıçrama | Ortalama konum hatası (hücre) |
|---|---:|---:|---:|---:|---:|
| Dönüşlü | 50 ms | 3.158 → 0 | 353 → 60 | 333 → 0 | 0,517 → 0,155 |
| Dönüşlü | 120 ms | 3.076 → 0 | 813 → 27 | 779 → 0 | 1,285 → 0,184 |
| Dönüşlü | 200 ms | 3.088 → 5 | 887 → 31 | 849 → 0 | 2,144 → 0,210 |
| Düz | 50 ms | 3.226 → 0 | 0 → 0 | 0 → 0 | 0,481 → 0,140 |
| Düz | 120 ms | 3.168 → 0 | 0 → 0 | 0 → 0 | 1,217 → 0,141 |
| Düz | 200 ms | 3.224 → 21 | 0 → 0 | 0 → 0 | 2,060 → 0,136 |

### Nasıl ölçüldü?

- [Tekrarlanabilir simülasyon](tests/guest-lag.cjs) beş farklı sabit tohumla 60 saniye çalışır. İlk saniye ısınma için ayrılır. Ekran 60 Hz, ev sahibi 30 güncelleme/sn, hareket süresi 95 ms/hücre. Dönüşlü parkurda her 1.580 ms’de dik açıyla dönülür.
- Gecikme her yönde ayrı uygulanır. Her iletime eş dağılımlı ±30 ms sapma eklenir. 1.800 durum güncellemesinin tam 36’sı (%2) düşürülür. Kalan paketler sırayla, gerekirse birlikte teslim edilir. Kontrol komutları kaybolmaz. Tahminci 3,5 saniyede bir ayrı bir gidiş dönüş örneği alır.
- Duraklama iki çizim arasındaki hareketin 0,01 hücreden az olmasıdır. Geri hareket, önceki bakış yönünün tersine 0,01 hücreden fazla kaymaktır. Belirgin geri sıçrama tek karede en az 0,25 hücre geri gitmektir. Küçük düzeltmeler de görülebilsin diye iki sayaç ayrı tutulur.
- Ortalama hata, çizilen konum ile ev sahibinin aynı andaki konumu arasındaki uzaklıktır. Gerçek operatör ağı, fiziksel telefon veya WebRTC’nin yeniden iletim süresi bu sentetik testle ölçülmez. Gerçek bağlantıdaki duraklama sayıları farklı olabilir.

### Güvenli sınırlar

En çok üç adım veya 300 ms boyunca tahmin yapılır. Küçük konum farkları birkaç kareye yayılır. Ölüm, yeniden doğma, sıçrama, büyük konum değişikliği, mola ve yeni turda eski tahmin taşınmaz. Tahmin gerçek iz yazmaz, çarpışma hesaplamaz, oyuncuyu öldürmez ve güç toplamaz. Uzun ağ kesintisinde tahmin sınıra ulaşınca gemi bekler.

**FPS göster** açıkken ping son gidiş dönüş süresidir. Jitter, ardışık paketlerin vardığı süre ile oyun saatinde geçen süre arasındaki mutlak farkın ağırlıklı ortalamasıdır. WebRTC’nin seçtiği bağlantının iki ucundan biri relay ise TURN görünür. İki uç da açıkça aktarmasız ise Doğrudan görünür. Bilgi eksikse Bilinmiyor, yerel WebSocket odasında Sunucu gösterilir. TURN sınıflandırması yapay ICE kayıtlarıyla sınandı. Gerçek TURN sunucusu üzerinden ayrı koşu yapılmadı.

### Tekrar çalıştırma

İZ dizininde `npm run check:motion` komutu hareket, durum eşitlemesi ve önce/sonra kontrollerini çalıştırır. Ham değerler için `node tests/guest-lag.cjs --report` kullanılabilir. Aynı koşullarda duraklamalar, dönüşlü parkurda geri hareket veya konum hatası iyileşmezse karşılaştırma başarısız olur. Tarayıcı ve oda testleri için [README](README.md) ve [Arena rehberine](ARENA.md) bak.
