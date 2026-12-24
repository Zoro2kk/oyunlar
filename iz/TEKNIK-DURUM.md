# İZ • Neon Arena | 2.4 teknik incelemesi ve 2.5 başlangıcı

> Bu inceleme 2.4 sürümüne aittir. Uygulanan çözümler ve açık işler için [3.0 beta günlüğüne](GELISTIRME-2026-12-24.md) bak.

24 Aralık 2026 · [İncelenen kaynak](https://github.com/Zoro2kk/oyunlar/tree/b9170c0677dcb809aa54a3a89d982fe4c72f5573/iz) · [Yol haritası](ROADMAP.md)

**Karar önerisi** — Mevcut oyun çekirdeğini koruyalım. 2.5'te önce telefondan bir maça girip tamamlamayı güvenilir hâle getirelim. Oda altyapısı ve yeniden bağlanma 3.0'da kalsın. 2.5 numarası bir çalışma önerisi. Henüz sürüm çıkarılmadı.

## Bulgular ve öncelikler

Satırlar inceleme öncesindeki b9170c0 sürümüne aittir.

| Öncelik | Kod ve gözlem | Oyuncuya etkisi ve öneri |
|---|---|---|
| 1 · İlk çalışma hazır | index.html 493–509, controls.js ve editor-board.js 152–175. Maç komutları klavyeye bağlı. Editörün dokunma olayları yalnız çizim yüzeyinde. | Telefonda maçı başlatan oyuncu dönemiyor. Yerel denemeye kaydırma, atlama, güçler ve botla başlama eklendi. Gerçek cihaz kontrolü açık. |
| 1 · Yerelde düzeltildi | index.html 90–101 ve 184. Konuk oturunca bot kutusu gizleniyor. Kaydetme kodu gizli kutuyu kapalı sayıyor. | Bir isim değişikliği sonraki maçta bot tercihini silebiliyor. Kayıtlı ayarı koruyup yalnız aktif maçta koltuğu konuğa verdim. Sahte konukla kayıt testi geçti. |
| 1 · Açık | index.html 48–49, 257–265. Genel kayıt işlevi depolama hatalarını sessizce yutuyor. map-store.js 70–82 hatayı kullanıcıya iletebiliyor. | Depolama doluysa profil veya XP kaydı oturumda görünüp yenilemede kaybolabilir. Kayıt sonucunu arayüze döndürüp kalıcı olmayan değişiklikleri bildir. Kota hatasıyla test ekle. Bu senaryo kod incelemesine dayanıyor. |
| 2 · Ölçülecek | index.html 511–565. Ev sahibi çalışırken yaklaşık 50 ms aralıkla tüm durumu JSON olarak yolluyor. Konuk gelen paketi doğrudan çiziyor. Bağlantı kapanınca konuk sayfası yenileniyor. | Uzun izli dört kişilik maçlarda veri miktarı ve görüntü akıcılığı ölçülmeli. Konukta son iki görüntü arasında hareketi yumuşatmayı dene. Yetkili oyun durumu ev sahibinde kalsın. Gerçek ağda takılma doğrulanmadı. |
| 2 · Ölçülecek | index.html 283–295, round.js 130–165. Simülasyon 5 ms adımlı. Tekrar kaydı 50 ms arayla iz tablosunu kopyalıyor. En fazla altı olay klibi tutuluyor. | Sonsuz iz ve uzun maçlarda bellek baskısı olası. Düşük donanımlı telefonda tekrar açıkken kare sürelerini ve belleği ölç. Ölçüm olmadan tekrar biçimini değiştirme. |
| 2 · Açık | editor-board.js 152–175 yalnız birincil işaretçiyi izliyor. | İki parmakla yakınlaştırma ve kaydırma yok. Çizimi bozmadan hareketler arası geçiş için [kabul testlerini](CLAUDE-TASKS.md) uygula. |
| 3 · 3.0 öncesi | server.py 17–48. Oda eşleştirmesi bellekte, ilk bağlantı mesajları temizleme bloğundan önce. | Eşleşme sırasında kopma olursa oda temizliğini doğrula. Bağlantı yaşam döngüsünü tek temizleme bloğuna al. Barındırma ve saklama kararları açık. |

## Mimari ve kapsam

- index.html oyun döngüsünü, çarpışmayı, çizimi, profil kaydını ve ağ bağlantısını birlikte yönetiyor. Yeni girişler sendAction üzerinden aynı kurallara ulaşıyor. Önce testleri koruyarak ağ kodunu ayrı bir modüle taşımak bakım maliyetini azaltabilir.
- modes.js, objectives.js, challenges.js, territory.js ve tournament.js toplam 12 seçenek sunuyor. round.js eleme, sonuç ve tekrarları yönetiyor. Yerel XP ve seviye zaten var. 3.1'de yeni bir XP hesabı açmak eski ilerlemeyi bölebilir.
- powers.js, deployables.js ve portals.js güçleri, sahadaki nesneleri ve geçitleri yönetiyor. bots.js bot kararlarını veriyor. Aşağıdaki bot karşılaştırması envanter dengesini veya her moddaki başarıyı ölçmüyor.
- map-editor.js, editor-board.js ve map-store.js çizim, paylaşım ve kayıt işlerini ayırıyor. Özel harita denemesinde boş varsayılan çizim kullanıldı. Kullanıcı haritaları ayrıca denenmeli.
- pack.js ile ilk üretilen HTML, CRLF satır sonları LF'ye dönüştürülüp sona bir LF eklenince main dalındaki iz/index.html ile aynı Git nesne kimliğini verdi. 8f3b0179f7920c04af572478ecb32328548689d8. Bu karşılaştırma yerel değişikliklerden önce yapıldı.

## Ölçümler

Yerel Chrome'da bağımsız HTML üzerinde 390 × 844 ve 844 × 390 görünüm alanları kullanıldı. Her boyutta 12 mod × 6 harita seçeneği, dört botla en çok beş simülasyon saniyesi çalıştı. 72/72 başlangıç ve çizim kontrolü her iki boyutta geçti. Kazanan, skor ve tam maç kuralları bu kısa testin kapsamı dışında. Senaryoların sonundaki en büyük durum örneği 7.762 bayt. Bu değer ağ trafiğinin üst sınırı değildir.

Depodaki bot karşılaştırmasının simülasyon gövdesi Chrome'da 300 maç çalıştırıldı. Yerel değişikliklerden önce ve sonra sonuç aynıydı.

| Eşleşme | Alt seviye kazandı | Üst seviye kazandı | Berabere | 90 sn sınırı |
|---|---:|---:|---:|---:|
| Kolay / Normal | 25 | 75 | 0 | 0 |
| Normal / Zor | 32 | 68 | 0 | 0 |
| Zor / Usta | 26 | 71 | 2 | 1 |

Üst seviye her eşleşmede daha çok kazandı. Tek süre aşımı kilitlenme kanıtı sayılmaz. Sonraki ölçümde o maçın başlangıç değerini, haritasını ve son durumunu kaydet.

**2.5 yerel denemesi** — Kaydırma başına tek yön, iptal, geri sayım, ikinci parmakla güç, EMP kilidi, tek yuva, konuk komutu, botla ikinci tur ve profil koruma kontrolleri geçti. Dokunma olayları sentetik, konuk kanalı taklit. Yatay maçta kompakt skor görünümü var. Alt bilgi ve ayrıntılı durum satırları gizleniyor. Oyun içindeki sürüm numarası 2.4.0 olarak kaldı.

Tekrar çalıştırmak için iz klasöründe Node ve yerel Chrome ile aşağıdaki komutları kullan. Chrome farklı konumdaysa CHROMIUM_PATH tanımla.

~~~powershell
node pack.js
node tests/offline-smoke.cjs
~~~

JavaScript sözdizimi, server.py derleme ve git diff --check geçti. Playwright ve aiohttp yerelde bulunmadı. Ağdan paket kurulmadı. Depodaki 19 Playwright test dosyası, tam npm run check, gerçek WebRTC ve oda sunucusu, iOS Safari ve Android Chrome testleri çalıştırılmadı. Bu rapor sürüm onayı vermiyor.

## 2.5 için kalan işler

1. Fiziksel telefonda bot maçını iki yönde tamamla. Küçük ekranda skor, hedef süresi, güç adları, mola ve yeniden başlama erişilebilir olsun. Solak düzen ve isteğe bağlı yön takımı ekle.
2. Kayıt başarısızlığını görünür yap. Klavye, dokunma ve konuk komutlarını gerçek tarayıcı testlerine ekle. Mevcut CI paketini çalıştır.
3. İki ayrı ağda telefon ve bilgisayar arasında maç yap. Kopmayı, giriş gecikmesini ve tüm tur boyunca aktarılan baytları kaydet. Uzun izli dört bot maçında bellek ve kare sürelerini ölç.
4. Editör ve konuk görselleştirmesi için açık maddeleri ekiple değerlendir. Test sonuçlarını ROADMAP.md ile eşleştirip sürüm kapsamını kesinleştir.
