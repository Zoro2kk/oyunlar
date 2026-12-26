# Menü denemeleri

Kerkenez Arcade sayfası için hazırlanan, henüz siteye konmayan menüler. Bu dalda yalnız onlar var; oyunlar ve yayındaki menü `main` dalında.

## Kuş Bakışı

Her oyun, yukarıdan bakılan bir adada kendi yapısı olarak duruyor. Yapıya tıklayınca kamera oraya iniyor, yanda oyunun bilgisi açılıyor.

**Denemek için:** [Kerkenez-Menu-Denemesi-0.1.0-Kurulum.exe](https://github.com/Zoro2kk/oyunlar/releases/download/menu-denemesi-v0.1.0/Kerkenez-Menu-Denemesi-0.1.0-Kurulum.exe) dosyasını indirip çift tıkla. Soru sormadan kurar, masaüstüne kısayol koyar ve menüyü tarayıcıda açar. Windows uyarı verirse önce "Ek bilgi", sonra "Yine de çalıştır" seçeneğine bas. Kaldırmak için Windows'un uygulama listesinden "Kerkenez Menü Denemesi"ni kaldır.

Kurmadan denemek için bu dalı ZIP olarak indirip `kus-bakisi/index.html` dosyasını aç.

Yazı tipi internetten gelir. İnternet yoksa menü bilgisayardaki yazı tipiyle açılır.

## Dosyalar

| Yer | Ne işe yarar |
|---|---|
| `kus-bakisi/veri.js` | Oyunlar, yapımcılar ve yenilikler |
| `kus-bakisi/kaynak/` | Kaynak kod: arayüz (`sayfa.js`), 3B ada (`ada/`), three.js |
| `kus-bakisi/paket.js` | Kaynağın tek dosyaya çevrilmiş hali; elle değiştirilmez |
| `paketle.cmd` | `paket.js` dosyasını yeniden üretir (Node.js gerekir) |
| `kurulum/` | Kurulum dosyasının tarifi (Inno Setup 6) |

## Bilinen sınır

Yeni bir oyun `veri.js` dosyasına yazılınca listede görünür, ama adada yeri olmaz. Onun yapısı `kaynak/ada/` içinde ayrıca çizilmeli. Bu yüzden şimdilik yayında başka bir menü var.

## Lisans

`kaynak/three/` içindeki three.js MIT lisanslıdır (`kaynak/three/LICENSE`).
