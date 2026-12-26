# Garaj Kafe

Karakterin gözünden 3B internet kafe oyunu. Garajda parça parça topladığın tek PC'yle başlarsın; tamir, PC satışı, kendi eğittiğin yapay zekâ ve borsa ile dükkânı büyütürsün.

## Kurulum

Windows 10/11, 64 bit. [Garaj-Kafe-0.1.0-Kurulum.exe](https://github.com/Zoro2kk/oyunlar/releases/download/garaj-kafe-v0.1.0/Garaj-Kafe-0.1.0-Kurulum.exe) dosyasını indir, çift tıkla. Soru sormadan kurar, masaüstüne kısayol koyar ve oyunu açar. Yönetici izni ve internet istemez.

Dosya imzasız olduğu için Windows uyarı gösterebilir: **Ek bilgi**, sonra **Yine de çalıştır**. Kaldırmak için Ayarlar > Uygulamalar > Garaj Kafe; kayıtların silinmez.

## Nasıl oynanır?

- **W A S D** yürü, **Shift** koş, **E** kullan, **Esc** geri ve menü, **1 / 2 / 4** oyun hızı.
- Tezgâhta parçayı kasaya **sürükle** ya da **çift tıkla**; **sağ tıkla** sök.
- Masadaki bilgisayarından Mağaza'yı aç, ilk takımı sipariş et. Kargo kapıya gelir.
- Saat 20.00'den sonra yatağa girip günü bitir. Oyun her sabah kendiliğinden kaydeder.

## 0.1'de neler var?

- 8 parçadan PC toplama, parça uyumu, ikinci el pazarı ve gizli kusurlar
- Müşteriler, bahşiş, arızalar, tamir ve satış işleri, gece müşterisi, elektrik sınırı
- Borç, haciz ve batış; batınca bir araştırmayı yeni oyuna taşıma
- 13 araştırmalı yapay zekâ laboratuvarı: eğitim eğrisi, patlama riski, gerçek işte doğruluk
- 5 hisseli borsa ve YZ'ye öğretilen al-sat botu

## Geliştirme

Unity 6000.7.1f1 (URP).

- `Assets/Motor`: Unity'den bağımsız oyun kuralları. Testler: `dotnet test testler`
- `Assets/Dunya`: 3B garaj ve etkileşim. `Assets/Arayuz`: ekranlar. `Assets/Ortak`: köprü ve kayıt.
- `AgentScripts/Derle.cs`: Windows sürümünü `Build/GarajKafe` altına çıkarır. `BackUpThisFolder` ile biten klasör dağıtılmaz.
- `araclar/kurulum/garaj-kafe.iss`: tek tık kurulum dosyası (Inno Setup 6). Oyunu derledikten sonra çalıştır, çıktı `Build` altına gelir.
- Hız ölçümleri ve nasıl yineleneceği: `belgeler/OPTIMIZASYON.md`
- `araclar/blender`: modellerin kaynak betikleri. Bütün modeller, dokular ve sesler bu projede üretildi; markalar hayalîdir.
- Kurallar ve katman sözleşmesi: `belgeler/SOZLESME.md`
