# Kasa Arkası, tarayıcı sürümü

Tek bilgisayarla başlayıp mahallenin internet kafesini büyüttüğün yönetim oyunu. `index.html` dosyasını aç, kurulum yok. Telefonda da çalışır.

Bir üst klasördeki Unity prototipinden ayrıdır. Fiyatlar, alanlar ve donanım kataloğu aynı tasarım belgesinden (`../TASARIM.md`, 1.1) gelir. Bu sürümde 1× hızda bir oyun günü 3 dakikadır.

## Oynanış

- Boş yere dokunup set kur. 7 parça türünün her birinde 15 model var; masaları parça parça ya da oda oda yükselt.
- Baloncuk çıkınca siparişi götür, çöpleri süpür, arızayı onar. Personel alınca bunlar kendiliğinden yapılır.
- Masaları istediğin yere sürükle ve çevir. Süs sekmesinden cam, çiçek ve neon al, duvarı ve zemini boya.
- Para sıkışınca Defter sekmesinden kargo dağıt; paketi doğru anda attıkça kazancın artar.
- Arka oda, alt kat, iki üst kat, yan dükkân ve çatı ayrı ayrı açılır.
- Elektrik, internet, sıcaklık, gürültü ve fiyat memnuniyeti belirler. Kesinti, rakip kampanyası ve denetim gibi olaylar çıkar.
- Memnun müşteri yıldızı, yıldız da saatlik ücreti yükseltir.
- 4 açık alan, 5.000 itibar ve 4 yıldızda şubeyi devredebilir ya da ikinci şubeyi açabilirsin.

Klavye: Boşluk durdurur, 1, 2 ve 4 hızı seçer, S sipariş götürür, T süpürür. Yerleşimde oklar kaydırır, R çevirir, Esc bitirir.

Oyun tarayıcıya kaydedilir. Kapalıyken ya da sekme arkadayken zaman ilerlemez. Menüden JSON yedeği indirip yükleyebilirsin.

## Geliştirme

`index.html` üretilen dosyadır, elle değiştirme.

    node build.cjs                    # src/ içinden index.html üretir
    node --test test/core.test.cjs    # motor testleri
    node test/bot.cjs 5 80            # 5 oyunu 80 gün oynatıp dengeyi ölçer
    node test/akis.cjs                # yerleşim, süpürge, süs ve kargoyu fare ve klavyeyle dener (playwright-core ister)
    node test/shots.cjs               # Chrome'da açar, ekran görüntüsü alır (playwright-core ister)

`src/core.js` oyun kuralları, `src/scene.js` çizim, `src/kargo.js` kargo mini oyunu, `src/img/` görseller, `src/ui.js` arayüz, ses ve kayıt.

Yazı tipleri Tilt Neon ve Saira Semi Condensed, SIL Open Font License 1.1.
