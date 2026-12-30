# Kerkenez Arcade · Menü 2.5.0

Altı oyunun 3B vitrini, ekran görüntüleri, yapımcıları ve sürüm haberleri bir arada. Bu sürüm numarası Arcade menüsüne aittir. Oyun sürümleri ayrı takip edilir.

## Menüyü açma

- Bilgisayar paketi kullanıyorsan ZIP'in tamamını bir klasöre çıkar ve Arcade-Ac.html dosyasını tarayıcıda aç. Vitrin, galeri ve Sisli Geçit ZIP'leri yereldir. Tarayıcı oyunları, GitHub ve diğer kurulum bağlantıları internet kullanır.
- Web sunucusunda başlangıç sayfası index.html dosyasıdır. Sisli Geçit için #ralli, İZ için #iz, Garaj Kafe için #garaj, Snowpeak için #snow, Kasa Arkası için #kasa, Zoro Hotel için #hotel adresini kullan. Site ağacında iz/ ve kasa-arkasi/ klasörleri arcade/ ile yan yana bulunur.
- Vitrindeki oklarla oyun değiştir. Modeli sürükle veya modele odaklanıp ok tuşlarıyla döndür. Galeride sağa sola kaydırabilir, klavyeyle gezebilir ve Esc ile çıkabilirsin. 3B desteklenmediğinde kapaklar görünür.

## Oyun durumları

İZ ve Kasa Arkası tarayıcıda açılır. Garaj Kafe ve Sisli Geçit Windows indirmesidir. Snowpeak ve Zoro Hotel için önizleme vardır. Sisli Geçit Windows paketleri ve v1.1.0 Unity kaynakları için [ayrıntılar](sisli-gecit/README.md).

## Bakım

Oyun kayıtları, yapımcılar ve haberler veri.js dosyasında. Kartlar, filtreler, ayrıntılar ve galeri galeri.js içinde. Yerel Three.js paketi ve yazı tipi lisansları vendor/ klasöründedir. sahneler.js, her oyun için ayrı bir sahne üretir. Yeni 3B sahnesi olmayan oyunların kapakları kullanılır. CSS dosyası galeri.css.

Yayın dosyalarını güncelledikten sonra index.html içindeki sürüm parametrelerini ve galeri.js içindeki sahne modülü sürümünü birlikte güncelle. Çift tıklanan Arcade-Ac.html web paketinin ayrı bir taşınabilir kopyasıdır.

## Aynı Patika, Üç Zemin

[Atmosphere Engine 3.1 önizlemesi](https://zoro2kk.github.io/oyunlar/arcade/#ralli-onizleme) Sisli Geçit vitrininden veya Yenilikler bölümünden açılır. 44 saniyelik sessiz video postere dokununca başlar. Biniş, Üç zemin, Patika ve İniş düğmeleri ilgili sahneden oynatır. MP4 bağlantısı ayrı sekmede açılır.

Sürücü kapıyı açar, kontağı çevirir ve birinci vitese geçer. Aynı yol çizgisi, hız ve kamera ile alınan üç bağımsız çekim yan yana kar, su ve çamur tepkilerini gösterir. Ardından tek kadrajda patika, dere ve güneşli vadi görünür. Son sahnede sürücü vitesi boşa alır, kontağı kapatır, araçtan iner ve kapıyı kapatır. Çekim bağımsız motor sahnesinde, Sisli Geçit güzergâhının yatay hattı kullanılarak yapıldı. İndirilebilir oyun v2.3.0 olarak kaldı.

## Sisli Geçit karşılaştırması

[İlk hâlinden bugüne](https://zoro2kk.github.io/oyunlar/arcade/#ralli-karsilastir) bağlantısı önce v2.3.0'ın Düşük ile Max seviyesini ve v2.1.0 ile v2.3.0 arasında iki kare çiftini, sonra v2.0.0 ile v2.1.0 arasında üç kare çiftini, ardından Akış v1.1.0 ile Atmosfer v2.0.0 arasında üç kare çiftini, en sonda ilk sürümle Akış arasında üç sürüş noktasını ve başlangıç ekranını gösterir. Çizgiyi sürükleyebilir, odaklandığında ok tuşlarını kullanabilir veya alttaki düğmelerle tek görüntüye geçebilirsin.

33 m ve 76 m kayıtları ilk Windows derlemesinden. 140 m görüntüsü eski görünüm seçili yerel önizleme kaydıdır. Bu dört çiftin son kareleri Akış v1.1.0 sürümündendir. v1.1.0 ile v2.0.0 çiftleri aynı kameradan alındı. Kamera ve araçlar değiştiği için aynı kilometredeki görüş açıları farklıdır. Ana menüler ayrı bir çift olarak karşılaştırılır. Dosyalar, oyunun aldığı 1920 × 1080 JPEG karelerdir.
