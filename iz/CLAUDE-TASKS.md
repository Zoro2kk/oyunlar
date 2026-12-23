# Claude için iki ileri seviye mobil görev

V2.3 ile birlikte planlanan işler. Bu sayfa uygulama ve test talimatıdır. Çalışmaya başlamadan önce kendi mobil dalındaki son değişikliklerle `origin/development` arasındaki farkı incele. Mevcut mobil işlerini koru. Bitmiş bir özellik varsa önce aşağıdaki kabul testlerini çalıştır.

Her görev için [katkı rehberindeki](../CONTRIBUTING.md) akışla ayrı bir çalışma dalı ve hedefi `development` olan bir PR kullanabilirsin. İlk görevden başla. İki görev birbirinden bağımsız. Telefon girişleri [yol haritasındaki](ROADMAP.md) ortak komutları kullanmalı. İki yuvalı modda atlama `4`, güç yuvaları `5` ve `6`. Tek yuva doluyken `4` gücü kullanır, boşken atlar.

## 1. Harita editöründe çoklu dokunma

**Hedef** Küçük ekranda iki parmağınla haritayı büyütüp kaydır. Parmaklarını kaldırınca tek parmakla tam istediğin kareye duvar veya portal koyabil.

**Önerilen dal** `mobile/editor-gestures`

- [editor-board.js](editor-board.js) içindeki `createEditorBoard`, `cell`, `draw`, `addGate`, `commit` ve `reset` akışını incele. [map-editor.js](map-editor.js) araçları ve geçmişi yönetmek için bu modülü çağırıyor. Mevcut masaüstü fare davranışını koru.
- Aktif dokunuşları `pointerId` ile izle. İlk parmak çizime başlayabilir. İkinci parmak gelirse o hareketin geçici çizgisini veya henüz onaylanmamış portalını geri çek. İki parmak kaydırma veya büyütme bittikten sonra tüm parmaklar kalkana kadar yeniden çizme. `pointercancel` ve `lostpointercapture` durumlarını da işle.
- Görüntüyü 1–4 kat büyüt. İki parmağın orta noktası altındaki kare büyütme boyunca aynı yerde kalsın. Kaydırmayı görünür alanın kenarlarında sınırla. Koordinatları tek yerde ters dönüşümle hesapla. Duvarlar 2 × 2 kareye, portallar tek kareye oturur.
- Ekran dönüşünde taslağı, geçmişi ve seçili aracı koru. “Sığdır” ile görünümü sıfırla. Yalnızca çizim alanında sayfa kaydırmasını engelle, menüler kaydırılabilsin. Görüntü ölçeğini ve kaydırma miktarını [paylaşım koduna](map-store.js) katma.

**Kabul testleri**

1. Aynı 96 × 56 haritayı 1× ve 3× büyütmede çiz. Aynı hedeflere dokununca dışa aktarılan kodlar birebir eşit olmalı. 128 × 72 için tekrarla.
2. Duvar çizerken ikinci parmağı ekle, yakınlaştır ve sırayla kaldır. Yeni duvar, portal ya da fazladan geri alma adımı oluşmamalı. İlk portal ucu daha önce tamamlanmış bir dokunuşla konduysa kaybolmamalı.
3. Çizimin ortasında ekranı döndür, ardından harita değiştir ve geri dön. Bekleyen bir hareket yeni haritaya taşınmamalı. Bir sürükleme tek geçmiş adımı olmalı.
4. `tests/mobile-editor.spec.js` içine en az bir gerçek çoklu dokunma dizisi ekle. Chromium’da Playwright CDP ile `Input.dispatchTouchEvent` kullanılabilir. Fareyle çalışan [editör testlerini](tests/map-editor.spec.js) de çalıştır.

## 2. Dalgalı bağlantıda mobil konuk görüntüsünü yumuşatma

**Hedef** Telefonda bağlantı düzensizleştiğinde rakip hareketindeki takılmaları azalt. Görüntü gecikmesi oyuncunun komutunu, çarpışmayı veya puanı etkilemesin.

**Önerilen dal** `mobile/guest-interpolation`

- [index.html](index.html) içindeki `broadcast`, `connect`, `loop`, `render` ve `paint` işlevlerini incele. Oyun sırasında ev sahibi yaklaşık 50 ms aralıklarla durum gönderiyor. Bir durum birden fazla mesaj parçasından oluşabilir. Yalnızca tam olarak birleştirilen ve doğrulanan durumları kullan.
- Konukta son birkaç örneği `G.serial`, `G.t` ve yerel alınma zamanı ile sınırlı bir kuyrukta tut. Aynı turda geriye giden veya yinelenen oyun zamanını hareket için kullanma. Duraklama gibi aynı zamandaki durum değişikliklerini arayüze hemen yansıt.
- İki onaylı konum arasında yalnızca rakibin çizilen konumunu hesapla. Düz bir adım ve dönüş için ayrı test hazırla. Mevcut `paint` içindeki hareket hesabıyla aynı gecikmeyi iki kez ekleme. Portal, Zaman bükme, yeniden doğma veya atlamada ara karelerden geçme. Eksik veriyle gelecekteki konumu tahmin etme.
- Konuğun kendi oyuncusu ve `sendAction` bu kuyruğu beklemesin. `G`, skor, envanter, iz ve [tekrar kayıtları](round.js) ev sahibinin bilgisini aynen korusun. Tur değişimi, sekme dönüşü, uzun kesinti ve bağlantı kapanışında eski örnekleri temizle.
- Basit bir bağlantı göstergesi ekle. Paketlerin geliş aralığını ölçüyorsan bunu “güncelleme aralığı” diye adlandır. Ping göstermek için ayrı gidiş dönüş ölçümü gerekir.

**Kabul testleri**

1. `tests/mobile-network.spec.js` içinde sabit zaman dizileriyle 50 ms düzenli akış, 20–140 ms aralıklı akış, yinelenen veri ve 500 ms kesinti üret. Bellekte tutulan örnek sayısının sınırlandığını doğrula.
2. Portal çıkışına geçişte aradaki duvarların içinde bir kare dahi çizilmemeli. Yeni turda önceki turun konumu görünmemeli. Geri sayım, duraklatma ve sekmeden dönüşü dene.
3. [İki tarayıcılı oda testini](tests/map-network.spec.js) örnek al. Konuğun eşzamanlı yön ve güç komutları tam birer kez işlenmeli. Aynı oyun anında ev sahibi ve konukta puan, eleme, envanter ve tekrar verileri eşleşmeli.
4. Öncesi ve sonrasında aynı hareket için takılan kareleri ve eklenen görüntü gecikmesini ölç. İyileşme görülmezse varsayılanı değiştirmeden bulguyu PR’a yaz.

## Teslim

Her PR’da yapılan değişiklikleri, çalıştırılan testleri, performans ölçümünü ve açık kalan sorunları belirt. [Tam denetimi](README.md#her-sürümde-denetim) çalıştır. Android Chrome ile iOS Safari’de gerçek cihaz sonuçlarını emülasyon sonuçlarından ayrı yaz. Cihaz yoksa bunu belirt. Harita editörü için yatay ve dikey görüntüler, bağlantı için ölçüm tablosu ekle. Yeni dosyaların [sunucu](server.py) ve [tek HTML paketi](pack.js) üzerinden de yüklendiğini doğrula.
