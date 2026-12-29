# Sisli Geçit · Atmosfer v2.3.0

[Arcade](https://zoro2kk.github.io/oyunlar/arcade/#ralli) · [Windows 64 bit](./Sisli-Gecit-Atmosfer-2.3.0-Windows.zip) · [Eski bilgisayarlar için: Akış v1.1.0](./Sisli-Gecit-Akis-1.1.0-Windows.zip) · [v1.1.0 Unity proje arşivi](./Sisli-Gecit-Akis-1.1.0-Unity.zip) · [SHA-256](./SHA256SUMS.txt) · [Atmosfer v2.1.0](./Sisli-Gecit-Atmosfer-2.1.0-Windows.zip) · [Atmosfer v2.0.0](./Sisli-Gecit-Atmosfer-2.0.0-Windows.zip)

## Hangi sürümü indirmeliyim?

- **v2.3.0:** en yeni sürüm. İlk açılışta grafik seviyesini bilgisayarına göre seçer. Takılırsa F8 ile Düşük seviyeye geç. Düşük, gerçek bir eski bilgisayarda henüz denenmedi.
- **v1.1.0:** eski bilgisayarlar için. Grafiği daha sade ve daha hafiftir. Aynı kamera açılarında, RTX 3060 ile 1080p'de ortalama 316 FPS verdi; v2.0.0 227 FPS verdi. Eski bir ekran kartında denenmedi.
- Birlikte oynayacak iki kişi aynı sürümü indirmeli.

## Oynamak için

Windows arşivinin tamamını bir klasöre çıkar. Ralli.exe ile Ralli_Data yan yana kalmalı. Ralli.exe dosyasını aç. Oynamak için Unity gerekmez. Enter tek kişilik etabı, O ortak sürüşü, F1 grafik ayarlarını açar. Arkadaşınla aynı sürümü kullan. Ortak ağ veya erişebildiğiniz bir aktarıcı gerekir. Kurulum ve davet adımları ZIP içindeki README.md dosyasında.

## Kodla çalışmak için

Bu arşiv Akış v1.1.0'a aittir. v2.0.0 ve sonrası, ayrı geliştirilen Atmosfer Motoru'nu kullanır; kaynakları yayımlanmadı.

Unity arşivini ayrı bir klasöre çıkar. Unity Hub'da Assets, Packages ve ProjectSettings klasörlerini birlikte içeren dizini aç. Unity 6000.7.1f1, Built-in Render Pipeline ve Windows x64 kullanıldı. İlk açılışta Unity önbelleği oluşturur. Assets/Ralli.unity sahnesini açıp Play düğmesine bas. Toplu Windows derlemesi için giriş noktası Assets/Editor/Kur.cs içindeki Kur.Build metodudur. Derleme Oyun/Ralli.exe üretir.

Arşiv oyuna ait C# betiklerini, gölgelendiricileri, sahneyi, proje ayarlarını, paket tanımlarını, aktarıcıyı, tekerlek üretim betiğini, testleri ve performans raporunu içerir. Unity editörü ve geçici derleme klasörleri arşive dahil değildir.

[Zoro Ralli'nin ilk Arcade sürümü](https://github.com/Zoro2kk/oyunlar/tree/5b7f04c065f9f061b4b47aa74eab882e245f6750/arcade) temel alınmıştır.
