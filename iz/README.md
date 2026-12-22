# İZ • Neon Arena

Yerel oyun için index.html dosyasını güncel bir tarayıcıda aç. Profiller'den ikinci ve üçüncü oyuncuyu bot yapabilirsin. Modlar'da maç hedefini ve kuralları seç. Haritalar'da sürükleyerek çiz, tekrar üzerinden geçerek sil. Profiller, ayarlar, liderlik ve iki harita boyutu için ayrı çizimler tarayıcıda saklanır.

| Oyuncu | Yön | İz üzerinden atlama |
|---|---|---|
| 1 | WASD | E |
| 2 | Oklar | Sağ Shift |
| 3 | IJKL | O |

Boşluk başlatır ve duraklatır. İz üzerinden atlamak için çarpmadan hemen önce yetenek tuşuna bas. Yetenek başarılı olursa 15 saniye bekle. İzler 30 saniyede kaybolur. Sonsuz modda elenene kadar kalır. Karanlık modda ortak görüş alanı kullanılır.

## Online

Ev sahibi oyuncu sayısını, profilleri ve modları seçer. Her konuk için ayrı davet oluşturur. Konuk Online kısmına kodu yapıştırıp yanıt oluşturur. Ev sahibi bu yanıtı yapıştırıp bağlantıyı tamamlar. Konuklar WASD ve E ile oynar. Maçı ev sahibi yönetir ve sonuçlar onun tarayıcısına kaydedilir.

Davetleri yalnız güvenilir arkadaşlarla paylaş. WebRTC, Google STUN kullanır. Ağ adresleri karşı tarafa görünebilir. TURN hizmeti dahil değildir. Bazı ağlarda doğrudan bağlantı kurulamayabilir.

## İsteğe bağlı oda sunucusu

Python 3.11 veya daha yeni bir sürümle bu dizinde çalıştır.

```
python -m pip install "aiohttp>=3.10,<4"
python server.py
```

Aynı bilgisayarda http://127.0.0.1:8765 aç. Online menüsünde Alternatif bağlantı bölümünden oda oluştur. Her konuk için ayrı kod kullan. Uzak erişim için kendi HTTPS sunucunda / ve /room yollarını bu yerel servise yönlendir ve WebSocket yükseltmesini etkinleştir. Tüm oyuncular aynı HTTPS adresini özel oda alanına girer. Oda kodunu gizli tut. Sunucu oyun verilerini aktarır ve dosyaya kaydetmez. Oturum sınırı 4 saattir. GitHub Pages yalnızca HTML sürümünü sunar, Python çalıştırmaz.
