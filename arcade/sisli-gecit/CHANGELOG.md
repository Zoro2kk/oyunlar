# Değişiklikler

## v2.1.0 · 2026-12-29 · Araç

- İç ayna ile iki yan ayna artık gerçekten arkayı gösteriyor. Pikaplara iç ayna eklendi; üç aracın yan aynaları sürücü koltuğundan görülüyor.
- Vites kolu vitesle birlikte hareket ediyor. Kuzgun ve Doruk'ta H düzenli manuel kol ve körük, Amarok'ta ışıklı otomatik seçici var. 4H/4L kumandası, el freni ve pedallar da oynuyor.
- Göstergeye vites hanesi ve devir şeridi eklendi. Orta konsola termos, bardaklık ve düğmeler geldi.
- Üç araca egzoz buharı eklendi. Amarok ve Doruk egzoz borusu aldı, Kuzgun'un boruları yenilendi. Buhar gaza, vitese, rüzgâra ve hıza göre değişiyor.
- Her araca ayrı motor sesi eklendi. Sürerken ya da yayayken M ile açılıp kapanıyor.
- Geri vites lambaları yanıyor ve kara ışık düşürüyor.
- Halat bağlıyken S'ye basmak geri vites sayılmıyor; bitiş ekranında dişli sesi sürmüyor.
- Fizik, saplanma, vinç ve ağ kuralları değişmedi.
- Bilinen kusurlar: aynada gölge ve uçuşan kar yok, aynadaki koltuklar düz siluet, arkadaşının motor sesi duyulmuyor.

## v2.0.0 · 2026-12-29 · Atmosfer

- Oyun yerleşik çizim hattından URP'ye geçirildi ve Atmosfer Motoru'na bağlandı. Fizik, saplanma, vinç ve ağ kuralları değişmedi.
- Kar yolu lastiğin ve botun altında gerçekten çöküyor. Eskiden iz yüzeye boyanmış bir şeritti.
- Sis artık hacimli: far ve güneş huzmeleri siste görünüyor, tipi yerde sürünüyor, görüş rüzgâra göre değişiyor.
- Çamlar, kayalar, uzak dağlar, su, buz, şelale, kulübe ve araçların üstünde biriken kar yeniden çizildi.
- Üç aracın kabini kapatıldı: taban, kapı içi ve tavan eklendi. Sürücü koltuğundan arabanın altı artık görünmüyor. Doruk'un torpidosu yenilendi.
- Ağaçlar yaklaşınca kaybolmuyor. Uzakta sis perdesinin arkasında beliriyorlar.
- Yamaçtaki üçgen lekeler giderildi. Sürünen kar örtüsü artık yüzeyin yumuşak normalini kullanıyor.
- Hava tipiye dönerken uzaktaki orman bir anda silinmiyor; sis örtünce daralıyor.
- Kayalık bölümde yolun en dış kenarına basınca yol yüzeyi bozulmuyor.
- Duran arkadaş aracının altındaki iz, uzaklaşıp dönünce geri geliyor. Duraklatınca sis de duruyor.
- İki kişilik serbest sürüş testinde misafirin erken çıkıp oda sahibini düşürmesi giderildi.
- Kenar yumuşatma 2× MSAA'dan SMAA'ya geçti: Tam Detay'da orta, Akıcı'da düşük. Grafik ayarı testi buna göre güncellendi.
- 1080p ve RTX 3060'ta 12 açının ortalaması 316 FPS'ten 227 FPS'e indi. Ayrıntılar Performans.md dosyasında.
- Bilinen kusurlar: gece tampon dibi karanlık, Doruk'un iç aynası düz gri, yakın çam dalları yer yer kart gibi duruyor, şelalenin dibi zayıf.

## v1.1.0 · 2026-12-28 · Akış

- Tam Detay'da piksel sayısı, kar çözünürlüğü, parçacık yoğunluğu ve görüş mesafesi korunarak kar, çam ve far çizimi ile tam ekran filtrelerindeki gereksiz hesaplar azaltıldı.
- Lastik izlerinde uzak bölümlerin taranması azaltıldı. Kar ızgarasında her noktanın konumu bir kez hesaplanıyor. Değişmeyen hücrelerin ekran kartına tekrar gönderilmesi önlendi. Mesh üçgenleri aynı yüzey üzerinde 8×8 bloklar halinde işleniyor.
- Çevrim içi araç ve yaya hareketi son sekiz konum örneğinden zamanlanıyor. Geciken konumlar en fazla 43 ms ileri tahmin ediliyor. Çekiş onayı, fren ve yük verileri en yeni doğrulanmış paketten okunuyor. Paket hazırlama ve arayüz çiziminde geçici bellek kullanımı azaltıldı.
- F1 ile beş bağımsız grafik ayarı, F8 ile iki hazır profil, F9 ile FPS ve P95, F10 ile altı kare sınırı seçeneği eklendi. Tam Detay başlangıç profilidir.
- Otomatik grafik ayarı testi ve yerel gecikme denemesi eklendi. Sonuçlar Performans.md dosyasında.

## v1.0.0 · 2026-12-28 · Ortak

- Garaja O ile iki kişilik oturum eklendi. Ev sahibi serbest sürüşü ya da hangi aracın saplandığını seçiyor. İki taraf da kendi araç modelini seçiyor.
- Doğrudan TCP ve isteğe bağlı Aktarici.py desteği, yeni oda için rastgele özel davet, karşılıklı doğrulama ve şifreli sürüş verisi eklendi. Bağlantı kopunca vinç duruyor ve oturum kapanıyor.
- Aracın konumu, dönüşü, hızı, tekerlekleri, farları, frenleri, yaya konumu ve halat durumu iki tarafta gösteriliyor. Yakındaki lastikler karı eziyor ve ayak izlerinin üzerinden geçebiliyor. Hava ve ışık ayarlarını oda sahibi değiştiriyor.
- Ön veya arka halkada Q ile çekiş isteği, Y ile sürücü onayı, G ile sarma ve X ile ayırma eklendi. Kurtarıcı tamburu, çekilen araç ise kendi çekişini hesaplıyor. Ağırlık, eğim, halat yönü, gevşeklik, fren ve gerilim hesaba katılıyor.
- İki aracı birlikte gösteren vinç kamerasında görüşü kapatan yakın çamlar geçici olarak gizleniyor. Dalların ve gövdelerin fiziksel konumu korunuyor.
- Tek oyuncunun kayıtları ve K ile ağaca bağlama denemesi korunuyor. v1.1 için optimizasyon ayrı bir çalışma olarak planlandı.

## v0.9.0 · 2026-12-28 · Vinç

- K ile kurtarma denemesi eklendi. Normal etapta ve üç araçta E ile in, Q ile kancayı al ve çama bağla, ön kapıdan bin, G ile sar. Geri dönüp kayışı sök ve kancayı topla.
- Gerilme, kar direnci, yanal çekiş, açı ve yük koruması, eğimli çam gövdesinde sapan, kanca, karın üzerinde sarkan halat ve motor sesi eklendi.
- Tam detayda 2× MSAA ve yönlü kenar düzeltmesi, akıcı ayarında hafif kenar filtresi, yumuşak fare hareketi ve eğimli karda daha kararlı adım eklendi.
- 109 vinç kontrolü, 69 yaya kontrolü, 12 sürüş rotası geçti. 1080p RTX 3060 vinç tam detay 230,9, akıcı 270,8 FPS. Sesli kayıt 61,4 sn.

## v0.8.0 · 2026-12-28 · Adım

- Üç araçtan da güvenli iniş, iki ön kapıdan geri biniş, yürüme ve hızlı adım eklendi. Park konumu ve saplanma korunur.
- Kışlık dağcı, araziye eğilen botlar, eklem hareketleri, birinci şahıs, takip ve F5 iz kamerası, alın feneri eklendi.
- Karda sağ ve sol bot izleri, zeminin çökmesi, lastiğin önceki izi ezmesi, kar serpintisi, soğuk nefes, rüzgâr ve adım sesi eklendi.
- 69 yaya kontrolü ve 12/12 sürüş rotası geçti. 1080p RTX 3060 tam detay yürüyüş 276,1, akıcı 293,0, tam detay sürüş 275,3 FPS. 23 sn oyun kaydı yerelde.

## v0.7.0 · 2026-12-28 · Amarok

- Üçüncü araç olarak beyaz Volkswagen Amarok 4MOTION eklendi. Kuzgun ve Doruk korunuyor. 3 ile seçim, F2 ile altı inceleme açısı, F3 ile tavan LED’leri eklendi.
- Fotoğrafa göre yeni kasa, panjur, aydınlatma, vinç ve kayış, çamurluk, basamak, jant, lastik ve iç konsol oluşturuldu. Ekranda yol kolları ve bitişe kalan mesafe gösterilir.
- Dingil mesafesi, süspansiyon, lastik yarıçapı ve ezilen kar teması araca göre değişiyor. Otomatik rota kontrolü 12 koşuya çıktı.
- Amarok ile 1080p RTX 3060 üçer tekrar ortalaması Tam detay 275,9 ve Akıcı 311,0 FPS. Oyun içi karşılaştırmalar ve 26 saniyelik MP4 yerelde.

## v0.6.0 · 2026-12-28 · Boran

- F6 döngüsüne varsayılan Kör tipi eklendi. Dört sis katmanı, rüzgârla yön değiştiren taneler, zeminde kar savrulması ve sınırlı uzak çizim var.
- Dört teker karda oluk ve kenar sırtları bırakıyor. Araç geri döndüğünde zemin biçimini koruyor. Yükseklik ve gevşek kar miktarı sürüşe yansıyor.
- Lastik dişleri, ezilen karın ışığı, camda biriken kar, silecek sınırları ve teker püskürtmesi yenilendi.
- Kar derinliği, tekrarlı geçiş, duruş ve sıfırlama testleri eklendi. RTX 3060, 1080p sınırsız üç koşu ortalaması Tam detayda 286,8, Akıcı’da 323,6 FPS.

## v0.5.0 · 2026-12-28 · Detay

- Kuzgun’a çalışan gösterge paneli, dijital hız ve vites, yeni direksiyon, hıza ve havaya göre değişen kar ve ıslaklık eklendi.
- İki araçta tekerlek izleri, kar püskürtüsü, arka lastik ve kaput kameraları yenilendi.
- Kar yağışı ekran kartına taşındı. Çamların ayrıntıları, gölgeler ve yansımalar görünürlük ve kalite ayarına göre değişiyor.
- F8 kalite, F9 FPS ve F10 kare sınırını yönetiyor. Tam detay ve VSync başlangıçta açık.
- İki araçla sekiz otomatik 3 km sürüş ve oyuncu kontrolleri geçti. Işık ve Detay sürümlerinde aynı beş kesitin performansı karşılaştırıldı.

## v0.4.0 · 2026-12-28 · Işık

- F7 ve menü düğmesi ile gün batımı, alacakaranlık ve gündüz arasında yumuşak geçiş eklendi. Güneş ışığı, gökyüzü ve sis rüzgâra ve kar yoğunluğuna göre değişiyor.
- İki araçta gölgeli kısa farlar, yol kenarında yansıtıcılar, kulübelerde sıcak ışık ve çevrede daha ayrıntılı ağaçlar ile kayalar var. Kar, buz ve su farklı biçimlerde ışık yansıtıyor.
- Kuzgun’un gövdesi ve camları yakındaki çevreyi yansıtıyor. Kamera geçişi, yansıma ve ışık kontrolleriyle birlikte sekiz otomatik tam sürüş geçti.
- Yerel Windows oyunu, Unity projesi ve 24,8 saniyelik yeni sürüş videosu ayrı Işık klasöründe. Tipi v0.3.0 korundu.

## v0.3.0 · 2026-12-28 · Tipi

- Yoğun tipide üç uzaklık katmanı, değişken çapraz rüzgâr, zeminde savruntu, kar yığınları ve sis eklendi. F6 ile üç hava ayarı arasında geçilir.
- Çift kabinli Kuzgun pikabı, eski 4×4 Doruk ile birlikte ana menüden seçilir. Sürüş, fren, gövde hareketi ve rekorlar araçlara göre ayrıldı.
- Pikabın kokpitine hareketli silecekler ve buzlanan cam kenarları eklendi. H farları, C üç kamerayı yönetir.
- İki araçla sekiz tam etap sürüşü ve otomatik oyuncu testleri geçti. 24,8 saniyelik sürüş kaydı üretildi. Orijinal ve önceki kış sürümleri ayrı kaldı.

## v0.2.0 · 2026-12-28 · Kış

- Mevcut 3 km etap ayrı Kis projesine alındı. Kar yüklü çamlar, ışıklı kulübeler, kar yağışı, tekerlek izleri, şelale köpüğü ve F6 ile iki sis yoğunluğu eklendi.
- Takip ve kokpit kameraları, 4×4 gövdesi, göstergeler, zemin uyarıları ve erken yol ayrımı levhası güncellendi.
- Sıkışmış kar, buz ve derin kar farklı tutuş veriyor. Yanal kayma, fren, patinaj, ağırlık aktarımı ve süspansiyon düzenlendi. Derin kardan 4L geri vitesle çıkış sınandı.
- Dört tam sürüş, zemin ve dönüş kontrolleri geçti. 24,4 saniyelik sessiz otomatik sürüş kaydı ve tekrarlanabilir çekim kodu eklendi.

## v0.1.0 · 2026-12-28 · Yerel önizleme

- İlk yerel Windows derlemesi Unity 6000.7.1f1 ile üretildi. Kaynak paketinin aslı Kaynak klasöründe korundu.
- F6 ile değişen gösterge düzeni, su yüzeyi ve köpük, parlak alanları yumuşatan renk ayarı eklendi. GecitPreview.cs, Ralli.cs, Dag.shader ve Post.shader dosyaları kullanıldı.
- CheckRun.cs aynı konumlarda eski ve yeni görünümü kaydeder. Yol ayrımı için 140 m denetimi eklendi. Fizik ve parkur kodu değişmedi.
- Her iki yerel derleme de otomatik sürüşü ve dört rota testini tamamladı.
