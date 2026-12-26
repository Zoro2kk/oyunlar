# Hız koşusu (26 Aralık 2026)

Hiçbir model, doku, ses, ekran, kural, efekt ya da görüntü ayarı eksilmedi. Bütün sayılar Windows IL2CPP derlemesinden (RTX 3060, Ryzen 5 5500). Hız sınırı ölçüm sırasında kapalıydı. "Kafe" sahnesi: 3 masa, 6 müşteri, sabit kayıt.

## Kare süresi, ortanca / %99 (ms)

| Sahne | 1080p önce | 1080p sonra | 1440p önce | 1440p sonra |
|---|---|---|---|---|
| Ana menü | 3,32 / 4,98 | 2,82 / 3,66 | 6,01 / 9,09 | 5,12 / 6,98 |
| Boş garaj | 4,04 / 5,41 | 3,25 / 3,84 | 7,16 / 9,40 | 5,71 / 7,15 |
| Kafe, gündüz | 4,49 / 5,58 | 3,70 / 5,51 | 7,76 / 8,98 | 6,25 / 7,47 |
| Kafe, gece | 4,64 / 6,27 | 3,76 / 4,64 | 8,19 / 9,21 | 6,34 / 7,62 |
| Tezgâh | 3,76 / 4,94 | 3,56 / 5,04 | 6,63 / 7,91 | 6,32 / 7,50 |
| Kişisel PC, 7 pencere | 3,31 / 4,13 | 0,87 / 0,95 | 6,50 / 7,74 | 1,24 / 2,55 |
| Konuşma | 2,94 / 3,85 | 2,82 / 3,01 | 5,38 / 6,74 | 5,09 / 6,93 |

En kötü kareler birkaç ms oynuyor. Kafe gündüzde bir koşuda tek bir 20,4 ms'lik kare görüldü; son derlemede tekrarlanınca en kötüsü 5,2 ms çıktı.

## Çizim yükü ve çöp (1080p)

| Sahne | Çizim (önce = sonra) | Üçgen | SetPass önce / sonra | Çöp önce / sonra (B/kare) |
|---|---|---|---|---|
| Boş garaj | 1.136 | 503 bin | 52 / 58 | 18.869 / 309 |
| Kafe, gündüz | 3.175 | 1,72 milyon | 57 / 63 | 2.050 / 256 |
| Kafe, gece | 3.600 | 1,92 milyon | 57 / 63 | 2.040 / 241 |
| Tezgâh | 1.506 | 678 bin | 45 / 50 | 1.596 / 288 |
| Konuşma | 517 | 297 bin | 45 / 42 | 1.592 / 356 |
| Kişisel PC | 610 / 88 | 250 bin / 36 bin | 45 / 1 | 2.712 / 786 |

## Takılmalar, en uzun kare (ms, 1080p)

| An | Önce | Sonra |
|---|---|---|
| İlk müşterinin gelişi | 21,8 | 3,8 - 3,9 |
| İlk kargoyu açma | 25,6 | 4,3 - 5,4 |
| Dolu kafe kaydını yükleme | 85 - 106 | 16,7 - 17,9 |
| Yeni oyun | 14,5 - 19,9 | 11,3 - 12,1 |
| Tezgâha giriş | 7,4 - 7,9 | 6,3 - 9,0 (değişmedi) |
| Mağaza penceresini ilk açış | 20,8 - 24,9 | 17,5 - 25,9 (değişmedi) |
| Yansımanın yenilenmesi | 20,1 - 22,0 | 18,8 - 19,9 (değişmedi) |
| Kaydetme / uyuma | 12,7 - 14,2 / 15,3 - 15,8 | 11,7 - 14,3 / 14,6 - 14,9 (değişmedi) |

Açılıştan menüye 2,3 - 2,8 sn, değişmedi. Sistem belleği oyun sonunda 854 MB iken 842 - 858 MB; dokular 113 MB, aynı. Dokular artık menüde okunduğu için 113 MB'a daha erken çıkıyor. Oyun klasörü yaklaşık 226 MB, aynı (`BackUpThisFolder` klasörü dağıtılmaz).

## Yapılanlar

1. **Boşa boyama:** duvar, tavan ve zemin eşyalardan sonra; duvarın ve zeminin arkasında kalan dolgular ile sokak en son çiziliyor (`DunyaKurucu.cs`, `Isik.cs`).
2. **Kişisel PC:** Pervaz ekranı görüntüyü tamamen örterken arkadaki garaj çizilmiyor (`DunyaKurucu.cs`).
3. **Gösterge:** her kare yerine saniyede 4 kez ve para, saat, hız, sigorta, dükkân ya da olay değişince yenileniyor. Nişangâh ipucu yine anında (`Gosterge.cs`, `ArayuzKoku.cs`).
4. **Ön yükleme:** müşteri, parça, masa ve kargo modelleri menüde arka planda okunuyor (`DunyaKurucu.cs`).
5. **Malzeme kopyaları:** PC başına yalnız yanıp sönen ışık malzemesi kopyalanıyor, PC ya da ekran kalkınca siliniyor. Kafe sahnesinde ayrı malzeme 606'dan 400'e indi (`PcGorunumu.cs`).
6. **Sigorta düzeltmesi:** sigorta atınca ekran, klavye ve kişisel PC'nin güç ışıkları sönüyor, kalkınca yanıyor (`Yardim.cs`, `DunyaKurucu.cs`).

## Denenip bırakılanlar

- GPU Resident Drawer: editörde denendi, ölçülür kazanç yok.
- Kapalı kasanın içindeki parçaların gölgesini kapatmak: editörde denendi, çizim azaldı, süre değişmedi.
- Yalnız duvarları sona almak: konuşmada kare %16 uzadı. Arkadaki dolgular da sona alınınca düzeldi.
- Yazı harflerini açılışta hazırlamak: Mağaza'nın ilk açılışı kısalmadı.

## Görüntü denetimi

Aynı kayıt, aynı kameralar, 15 kare, 1600x900. Kişisel PC kareleri birebir aynı. Oyun içi karelerde en büyük fark 255'te 7, aynı derlemenin iki koşusu arasında da 11'e kadar fark çıkıyor. Konuşma ve sigorta karelerinde ortalama 0,4 - 0,5 düzey fark var; gözle görünmüyor, nedeni kesinleştirilmedi. Sigorta karelerinde bunun dışında yalnız sönen ışıklar değişti. Menü karesi açılış logosunun solmasına denk geldiği için sayıyla karşılaştırılamadı, gözle bakıldı.

## Yeniden ölçmek

Bayraklar olmadan ölçüm kodu (`Assets/Olcum`) hiçbir nesne kurmaz. Kayıt varken ölçüm başlamaz.

- `"Garaj Kafe.exe" -olc sonuc.txt`: süreler. Ekran kartı süresi için `Derle.Olcum` ile derle.
- `"Garaj Kafe.exe" -kareler klasor`: karşılaştırma kareleri.
- `"Garaj Kafe.exe" -dene klasor`: menü, yeni oyun ya da "Devam et", kayıt. Oyunun kayıt klasörüne kayıt yazar.
