# Kerkenez Arcade · Menü 2.0.0

Altı oyunun 3B vitrini, ekran görüntüleri, yapımcıları ve sürüm haberleri bir arada. Bu sürüm numarası Arcade menüsüne aittir. Oyun sürümleri ayrı takip edilir.

## Menüyü açma

- Bilgisayar paketi kullanıyorsan ZIP'in tamamını bir klasöre çıkar ve Arcade-Ac.html dosyasını tarayıcıda aç. Vitrin, galeri ve Sisli Geçit ZIP'leri yereldir. Tarayıcı oyunları, GitHub ve diğer kurulum bağlantıları internet kullanır.
- Web sunucusunda başlangıç sayfası index.html dosyasıdır. Sisli Geçit için #ralli, İZ için #iz, Garaj Kafe için #garaj, Snowpeak için #snow, Kasa Arkası için #kasa, Zoro Hotel için #hotel adresini kullan. Site ağacında iz/ ve kasa-arkasi/ klasörleri arcade/ ile yan yana bulunur.
- Vitrindeki oklarla oyun değiştir. Modeli sürükle veya modele odaklanıp ok tuşlarıyla döndür. Galeride sağa sola kaydırabilir, klavyeyle gezebilir ve Esc ile çıkabilirsin. 3B desteklenmediğinde kapaklar görünür.

## Oyun durumları

İZ ve Kasa Arkası tarayıcıda açılır. Garaj Kafe ve Sisli Geçit Windows indirmesidir. Snowpeak ve Zoro Hotel için önizleme vardır. Sisli Geçit Windows ve Unity kaynakları için [ayrıntılar](sisli-gecit/README.md).

## Bakım

Oyun kayıtları, yapımcılar ve haberler veri.js dosyasında. Kartlar, filtreler, ayrıntılar ve galeri galeri.js içinde. Yerel Three.js paketi ve yazı tipi lisansları vendor/ klasöründedir. sahneler.js, her oyun için ayrı bir sahne üretir. Yeni 3B sahnesi olmayan oyunların kapakları kullanılır. CSS dosyası galeri.css.

Yayın dosyalarını güncelledikten sonra index.html içindeki sürüm parametrelerini ve galeri.js içindeki sahne modülü sürümünü birlikte güncelle. Çift tıklanan Arcade-Ac.html web paketinin ayrı bir taşınabilir kopyasıdır.
