# İZ 3.0.0-beta.5 • Oyun ve sunucu rehberi

## Hemen oyna

**dist/iz-3.0.0-beta.5.html** dosyasını aç. Tek cihazda oynamak, botlara karşı yarışmak veya Kariyer ekranını kullanmak için hesap gerekmez. Kodlu internet odaları PeerJS kullanır. Oyun dosyası iki oyuncuda da aynı sürüm olmalı.

- **Online** altında oda açıp kodu paylaş. HTTP veya HTTPS sayfasında Davet linki de var. Bağlantı kodu doldurur. Davet edilen oyuncu **Kodla katıl** düğmesine basar.
- Oyuncular sohbet edebilir, sohbete mod ve harita önerisi gönderebilir, karttan oy verebilir. En çok oy alan ikiliyi ev sahibi uygular. Beraberlikte önce ev sahibinin, sonra küçük koltuk numarasının oyu geçerlidir. Oy değişikliği uygulandığında yeniden hazır verilir.
- Boş koltuklara bot eklemek ve oyuncu çıkarmak ev sahibinin yetkisinde. Her tur ve rövanş öncesinde **Hazır mısınız?** ekranında tüm bağlı konuklar **Hazırım** düğmesine basar. Bağlantı kesilirse sekmeyi kapatma. Üç kez yeniden bağlanmayı dener, eski koltuk boşsa geri alır. Oda sahibinin bağlantısı kapanırsa oda sona erer.
- **Kariyer** ekranında her 100 XP bir seviyedir. Üç günlük görev, sekiz başarım ve altı gemi ile altı iz stili bulunur. İlerleme, hesapla girişte de o tarayıcıya ve site adresine özeldir. Tarayıcı verilerini silmek ilerlemeyi silebilir.

## Mod kapakları ve görünümler

Menüdeki oklarla mod seçince kapak çizimi de değişir. Oyuncu adının yanındaki **Görünüm** düğmesine basarak gemini ve izini birlikte önizle. Şahin ve Şerit ilk seviyede, Pulsar ve Yıldız beşinci seviyede açılır. Seçimler hız veya çarpışmayı değiştirmez. Özel odaya girmeden önce seçimini yap.

## Arena sunucusu

**Arena** düğmesi hesap, arkadaşlık, rastgele eşleşme ve dereceli düellolar içindir. Bu seçenekler için çalışan bir Python sunucusu gerekir. GitHub Pages tek başına bu hizmeti çalıştırmaz.

1. Python 3.11+ ve websockets 15–17 kurulu Windows bilgisayarda **Arena-Baslat.cmd** dosyasını aç. Başlatıcı Python 3.14'ün kullanıcı kurulumunu arar. Başka bir kurulumda o yorumlayıcıyla **server.py** dosyasını proje klasöründen çalıştır.
2. Aynı bilgisayarda iki tarayıcı sekmesinde http://127.0.0.1:8765/ adresini aç. **Arena** içinde iki farklı hesap oluştur. Oyuncu adında 3–14 harf, rakam veya alt çizgi, parolada 10–128 karakter kullan. Hesap kurtarma özelliği henüz yok.
3. İki hesapla da **Rastgele rakip** veya ikisiyle de **Dereceli maç** seç. Eşleşme için kuyrukta başka bir oyuncu gerekir. İki kuyruk birbirinden bağımsızdır. Her iki oyuncu da kendi birinci oyuncu kontrollerini kullanır.
4. **Arkadaşlar** sayfasında oyuncu adını yazarak istek gönder. Diğer oyuncu kabul edebilir, reddedebilir veya daha sonra bağlantıyı kaldırabilir. Belirli bir arkadaşla özel maç için **Online** bölümündeki oda davetini kullan.

Düello üç saniye geri sayımın ardından başlar. Sunucu 96 × 56 alanda hareketi, izleri, çarpışmayı, daralmayı ve 15 saniyelik atlama beklemesini yönetir. İlk elenen kaybeder. İki oyuncu aynı anda elenirse veya 90 saniye dolarsa sonuç beraberliktir. Düellodan çekilmek veya bağlantıyı kaybetmek yenilgidir. Özel odaların yeniden bağlanma özelliği dereceli düelloda uygulanmaz.

Dereceli puan 1000’den başlar ve Elo yöntemiyle değişir. Katsayı 32’dir. Sıralama aynı sunucudaki en az bir dereceli maç oynamış ilk 50 oyuncuyu gösterir. Rastgele maçlar puan değiştirmez.

## Ayrı bir sunucuda çalıştırma

Sunucu programı **server.py**, hesaplar ve oyun motoru **arena_service.py** içindedir. Bir sunucu süreci kullan. Kuyruklar, oturumlar ve devam eden karşılaşmalar bellektedir. Yeniden başlatma bu bilgileri temizler. Varsayılan port 8765, adres 127.0.0.1. Portu değiştirmek için --port seçeneğini kullan.

Hesaplar, tuzlanmış scrypt parola doğrulayıcıları, puanlar ve arkadaşlık kayıtları kullanıcının ana klasöründeki .iz-arena/oyuncular.sqlite3 dosyasına yazılır. IZ_ARENA_DB ortam değişkeniyle kalıcı disk üzerinde başka bir yol seçebilirsin. Bu dosyayı oyun klasörüne veya GitHub'a koyma. Sunucu sahibi saklama ve yedekleme politikasını belirler.

Farklı cihazlardan giriş için aynı sunucuyu HTTPS üzerinden sun. Bir TLS ters vekiliyle WebSocket yükseltmesini ve /arena yolunu Python sürecine ilet. /lobby ve /room da aynı sunucuda desteklenir. İstemcide Arena → Sunucu alanına güvenilen HTTPS adresini gir. Yerel bilgisayar dışındaki adreslerde Arena, şifresiz WebSocket bağlantısını kabul etmez. Bu pakete herkese açık bir barındırma adresi veya alan adı dahil değildir.

## Denetimler

- node pack.js bağımsız HTML ve dist/pages altında önbellekli web sürümünü oluşturur. Web sürümünde index.html, iz-sw.js ve son derlemenin yazdırdığı iz-…js dosyası birlikte sunulur. Çevrimdışı tekrar giriş için ilk açılışta tarayıcının kaydı tamamlaması gerekir.
- node tests/career29.cjs ve node tests/netplay.cjs ilerleme ve ağ davranışını denetler.
- node tests/offline-smoke.cjs Chrome’da 60 mod ve harita birleşimini, mobil düzeni ve botları dener.
- Python ile tests/room_check.py yerel odaları, --internet seçeneği PeerJS odalarını, --file seçeneği dosyadan oda açmayı sınar.
- Python ile tests/arena_check.py geçici veritabanıyla iki Chrome oturumunda kayıt, arkadaşlık, dereceli düello, sıralama, tekrar giriş ve puansız maçtan çekilmeyi dener.
