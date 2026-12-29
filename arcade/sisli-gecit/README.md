# Sisli Geçit · Atmosfer v2.0.0

[Arcade](https://zoro2kk.github.io/oyunlar/arcade/#ralli) · [Windows 64 bit](./Sisli-Gecit-Atmosfer-2.0.0-Windows.zip) · [Önceki sürüm: Akış v1.1.0](./Sisli-Gecit-Akis-1.1.0-Windows.zip) · [v1.1.0 Unity proje arşivi](./Sisli-Gecit-Akis-1.1.0-Unity.zip) · [SHA-256](./SHA256SUMS.txt)

## Oynamak için

Windows arşivinin tamamını bir klasöre çıkar. Ralli.exe ile Ralli_Data yan yana kalmalı. Ralli.exe dosyasını aç. Oynamak için Unity gerekmez. Enter tek kişilik etabı, O ortak sürüşü, F1 grafik ayarlarını açar. Arkadaşınla aynı sürümü kullan. Ortak ağ veya erişebildiğiniz bir aktarıcı gerekir. Kurulum ve davet adımları ZIP içindeki README.md dosyasında.

## Kodla çalışmak için

Bu arşiv Akış v1.1.0'a aittir. v2.0.0, ayrı geliştirilen Atmosfer Motoru'nu kullanır; kaynakları yayımlanmadı.

Unity arşivini ayrı bir klasöre çıkar. Unity Hub'da Assets, Packages ve ProjectSettings klasörlerini birlikte içeren dizini aç. Unity 6000.7.1f1, Built-in Render Pipeline ve Windows x64 kullanıldı. İlk açılışta Unity önbelleği oluşturur. Assets/Ralli.unity sahnesini açıp Play düğmesine bas. Toplu Windows derlemesi için giriş noktası Assets/Editor/Kur.cs içindeki Kur.Build metodudur. Derleme Oyun/Ralli.exe üretir.

Arşiv oyuna ait C# betiklerini, gölgelendiricileri, sahneyi, proje ayarlarını, paket tanımlarını, aktarıcıyı, tekerlek üretim betiğini, testleri ve performans raporunu içerir. Unity editörü ve geçici derleme klasörleri arşive dahil değildir.

[Zoro Ralli'nin ilk Arcade sürümü](https://github.com/Zoro2kk/oyunlar/tree/5b7f04c065f9f061b4b47aa74eab882e245f6750/arcade) temel alınmıştır.
