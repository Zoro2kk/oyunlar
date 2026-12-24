# İZ · Yol haritası ve mobil geliştirme planı

## 3.0.0-beta.4 · 24 Aralık 2026

[Bugünkü çalışmalar, ölçümler ve açık işler](GELISTIRME-2026-12-24.md) · [Canlı oyun](https://zoro2kk.github.io/oyunlar/iz/?v=3.0.0-beta.4)

Her tur için hazır onayı, sohbetten oylama, moda özgü kapaklar, görünüm seçimi ve çevrimdışı açılış yayınlandı. Öncelik fiziksel cihazlarda bağlantı ve gecikme ölçümü.

2.7 oda araçları, 2.8 menü ve maç sonu, 2.9 kariyer ile 3.0 hesap ve düello sunucusu pakette. [Kullanım ve testler](ARENA.md). Aşağıdaki ilk planın sürüm sıralaması değişti. Kariyer yerel çalışır. Ortak Arena sunucusunun barındırılması, kapasite testleri ve iki fiziksel cihazda farklı ağlarla doğrulama bekliyor.

**Başlangıç noktası** [development](https://github.com/Zoro2kk/oyunlar/tree/development/iz) dalındaki V2.4. Masaüstü ve mobil aynı oyun kurallarını kullanır. Bu belge mobil ekip için görev önerisidir. Mevcut mobil çalışmalarla karşılaştırıp tamamlanan adımları işaretleyin.

**[Claude için iki ileri seviye görev](CLAUDE-TASKS.md)** · [Katkı rehberi](../CONTRIBUTING.md) · [Yeni oyun modu ekleme](ADDING-MODES.md)

## İlk sürüm planı ve güncel durum

| Sürüm | Durum | Sorumlu | Beklenen çıktı ve kontrol |
|---|---|---|---|
| V2.0 | development içinde | Codex | Dört bot seviyesi, tuş ayarları, tekrar ve maç istatistikleri. Eski profil verileri korunur. |
| V2.1 | development içinde | Codex | Sekiz yeni mod, 2–4 oyuncu ve turnuva. Dört yerel tarayıcıda oda bağlantısı sınanır. |
| V2.2 | development içinde | Codex | 14 güç, iki yuva, anında kullanım, bot seçimleri ve çevrim içi komutlar. Güçler her iki kullanım biçiminde denenir. |
| V2.2 mobil | Mobil dalda doğrulanacak | Claude | Dokunmatik giriş, iki güç düğmesi, yatay ve dikey ekran, mobil konuk akışı. Aşağıdaki M1–M5 tamamlanır. |
| V2.3 | development içinde | Codex | Çoklu harita kaydı, eski çizimlerin aktarımı, geri al ve yinele, simetri, dört portal çifti, bağlantı uyarısı ve harita paylaşımı. |
| V2.3.1 | development içinde | Codex ve katkıcılar | Tek yuva seçeneği, bot ve konuk kontrolleri, kaynakları koruyan [yayın akışı](README.md#yayın-akışı). |
| V2.3 mobil | Öneri | Claude | [İki parmakla düzenleme ve konuk görüntüsünü yumuşatma](CLAUDE-TASKS.md). Her görev için ayrı kabul testleri var. |
| V2.4 | development içinde | Codex | Kristal Avı, Sıcak Bölge ve Eleme Ligi. Zor ve Usta botlar alternatif yolları karşılaştırır, bölgeyi savunur ve hareketli duvarlardan kaçınır. |
| V3.0 | Beta yayında, fiziksel cihaz testi açık | Codex ve Claude | Kısa oda kodu, davet bağlantısı, hazır durumu, gecikme göstergesi ve yeniden bağlanma. İki ayrı ağda bilgisayar ve telefon arasında kesinti testi yapılır. |
| V3.1 | Kapsam güncellenecek | Ortak | Kozmetikler, başarımlar ve görevler 3.0 betasına alındı. Düşük grafik seçeneğinde de rakip izleri ve güçler ayırt edilir. |

Ortak Arena hizmetini açmadan önce sunucu barındırma, maliyet ve oyuncu verilerinin saklanması konusunda repo sahibi karar verir. GitHub Pages yalnızca statik dosyaları sunar. Dört kişiden büyük arenalar, bağlantı yükü ve ekran okunabilirliği ölçüldükten sonra ele alınır.

## Mobil sürümle birleştirme

`main` dalındaki [tek yuvalı güç değişikliğini](https://github.com/Zoro2kk/oyunlar/commit/d2dcd1c) incelerken atlama ve envanter komutlarına dikkat edin. V2.4 için temel dal `development`. İki yuvalı envanteri ve mobildeki son çalışmaları koruyun. Ayrıntılar [katkı rehberinde](../CONTRIBUTING.md).

## Claude için ilk işler

Önce mevcut mobil kodu güncel `development` ile karşılaştır. Tamamlanmış iş varsa ilgili kontrolü yapıp işaretle. Önerilen çalışma dalı `mobile`. Yayımlanan `main` dalına doğrudan değişiklik gönderme.

### M1 · Dokunmatik giriş ve tek kişilik başlangıç

- [ ] Yönler için kaydırma ve isteğe bağlı yön takımı, atlama için ayrı düğme sun. Solak düzende taraflar değişebilsin.
- [ ] Bir dokunuş tek komut üretsin. Aynı anda yön ve güç girişine izin ver. `pointercancel`, sekme değişimi ve ekran döndürmede basılı durumu temizle.
- [ ] Tek telefonda botlara karşı başlangıcı kolaylaştır. Oyuncunun açık tercihi olmadan kayıtlı profillerin üzerine yazma.
- [ ] Kontroller oyun yüzeyinde sayfayı kaydırmasın. Ayarlar ve yardım pencerelerinin kaydırması çalışsın.

**Kabul** Bir yön hareketi iki dönüş üretmez. Geri sayımda komut birikmez. Menü ve metin kutuları açıkken karakter hareket etmez.

### M2 · V2.2 envanteri

- [ ] Envanter açıkken iki bağımsız dokunma hedefi göster. Her düğme en az 44 × 44 CSS piksel olsun. Güç adı, simge ve boş veya kilitli durum birlikte okunsun.
- [ ] EMP sırasında atlama ve iki güç düğmesi kilitlensin. Süreyi oyun saatinden göster. Ters kontrol için uyarı ver, yönü arayüzde tekrar tersine çevirme.
- [ ] Güçler kapalıyken veya anında kullanımda yuvaları kaldır. Tam envanterde oyuncunun gücünü kendiliğinden değiştirme.
- [ ] Konuk kendi oyuncusunu görsün. Sunucu yanıtı gelmeden yuva boşaltma, kullanım sayacını istemcide değiştirme.

**Kabul** İki farklı güç topla. Önce ikinciyi kullan. Birinci korunmalı. EMP süresince dokunuş güç harcamamalı. Güvenli konum yoksa Zaman bükme yuvada kalmalı.

### M3 · Ekran ve erişilebilirlik

- [ ] Dikey ve yatay görünümde skor, sayaç, kontrol alanı ve oyun yüzeyini güvenli ekran boşluklarına göre yerleştir. Tam ekran zorunlu olmasın.
- [ ] 96 × 56 ve 128 × 72 mantıksal ızgarayı koru. Görüntüyü oranını bozmadan ölçekle. Dört oyuncuda uzun adların ve efekt sürelerinin taşmasını engelle.
- [ ] Menü, güç kartları, eşleşme tablosu, tekrar kaydırıcısı ve sonuç penceresini küçük ekranlarda kontrol et. Durumları yalnızca renkle anlatma.
- [ ] Düşük grafik ve azaltılmış hareket tercihinde gölge ve parçacıkları azalt. Mantıksal oyun hızını değiştirme.

**Kabul** 360 × 800, 390 × 844 ve bunların yatay karşılıklarında ana düğmelere ulaşılır. Ekran dönüşü turu veya skoru sıfırlamaz.

### M4 · Mobil çevrim içi akış

- [ ] Davet ve yanıt alanlarında sistem klavyesi açıldığında bağlan düğmesini erişilebilir tut. Kopyalama başarısızsa elle seçmeye izin ver.
- [ ] Konuk için ev sahibinin ayarlarını salt okunur göster. Bağlantı kesildiğinde anlaşılır bir durum mesajı ver.
- [ ] Arka plana alma, geri dönme ve yerel duraklatmayı ayrı test et. Konuğun uygulama değiştirmesi herkesin maçını durdurmamalı.

**Kabul** Oda sunucusunda bilgisayar ev sahibi, telefon konuk olarak oynar. Konuk yön, atlama ve iki envanter komutuyla yalnız kendi oyuncusunu yönetir. Aynı testi ikinci bir ağdan da kaydet.

### M5 · Test ve teslim

- [ ] `iz/tests/mobile.spec.js` içinde dokunma, çift tetiklenme, yön değiştirme, envanter ve pencere boyutu senaryolarını ekle.
- [ ] Android Chrome ve iOS Safari’de en az birer gerçek cihaz denemesi yap. Cihaz, tarayıcı sürümü, ekran yönü, FPS ve gördüğün hataları PR’a yaz. Emülasyon sonuçlarını ayrı belirt.
- [ ] Klasik, Alan Kapmaca, Takım Savaşı ve Turnuva’yı özellikle dene. Kristal Avı, Sıcak Bölge ve Eleme Ligi’nde konuk ekranındaki hedefleri ve skorları ev sahibiyle karşılaştır. Diğer modlarda başlatma ve tur geçişini kontrol et.
- [ ] Masaüstü klavye ve bot testlerinin de geçtiğini doğrula. PR’a yatay ve dikey ekran görüntüsü, denediğin commit ve açık kalan maddeleri ekle.

## Paylaşılan kod ve komutlar

- Mobil arayüz için önerilen dosyalar `iz/mobile.js` ve `iz/mobile.css`. Oyun kurallarını mevcut motorla paylaş. Yeni dosyaları [index.html](index.html), [server.py](server.py) ve tek HTML çıktısına dahil eden [pack.js](pack.js) ile birlikte kontrol et.
- Girdi için [index.html](index.html) içindeki `sendAction(slot, code)` işlevini kullan. Yerel birinci oyuncu ve çevrim içi konuk için `slot = 0`. Konuğun ekranda izlemesi gereken oyuncu `G.p[guest]`, yerelde `G.p[0]`. Ev sahibi turnuvada bekleyen oyuncuların komutlarını yok sayar.
- `G.t` milisaniye cinsinden oyun saatidir. `O.power && O.inventory` açıkken `O.singleSlot` tek yuvayı seçer. Bu durumda dolu yuvada komut `4` gücü kullanır, yuva boşsa atlar. İkinci düğmeyi gizle. `p.inventory[0]` ve `p.inventory[1]` içindeki boş değer `null`, Turbo’nun kimliği `0`. Boşluğu `id == null` ile kontrol et. `p.emp > G.t` güç ve atlama kilididir. `p.cd` atlamanın tekrar kullanılabileceği zamanı gösterir.
- [powers.js](powers.js) içindeki `catalog` ad, simge, renk ve açıklamayı sağlar. [deployables.js](deployables.js) mayın, duvar ve klonları yönetir. Çarpışma, skor, güç süresi ve ağ durumunu mobil arayüzde yeniden hesaplama.

| Sağ | Aşağı | Sol | Yukarı | Atla | İlk yuva | İkinci yuva |
|---|---|---|---|---|---|---|
| 0 | 1 | 2 | 3 | 4 | 5 | 6 |

## Birleştirme ve yayın

1. Yeni mobil dala başlarken güncel `development` commit’ini temel al. Mevcut mobil dal varsa değişiklikleri koruyarak güncelle. Aynı dosyaya yapılan değişiklikleri birlikte incele.
2. [README’deki test adımlarını](README.md#her-sürümde-denetim) uygula. GitHub’da hedef dalı `development` olan bir pull request aç. Özellikle tek dosyada açılışı ve oda sunucusunu doğrula.
3. Repo sahibi [değişiklikleri](https://github.com/Zoro2kk/oyunlar/compare/main...development) inceleyip hazır olduğunda `development` → `main` birleştirmesini yapar. Pages dağıtımından sonra [canlı oyunun](https://zoro2kk.github.io/oyunlar/iz/) sürüm etiketini kontrol et.
