namespace Kafe.Motor
{
    internal static class Metinler
    {
        internal static string ParcaEtkisi(ParcaTuru tur, int kademe) => tur switch
        {
            ParcaTuru.Sogutucu => $" Arıza riskinde %{12*(kademe-1)} indirim.",
            ParcaTuru.Disk => $" Sistem kurulumu {20-4*(kademe-1)} dk, arıza riski %{3.5*(kademe-1)} daha düşük.",
            ParcaTuru.Ekran or ParcaTuru.KlavyeFare => $" Memnuniyete +{3*(kademe-1)}, bahşişe +{2*(kademe-1)} puan.",
            _ => ""
        };
        internal static string ParcaAdi(ParcaTuru tur) => tur switch
        {
            ParcaTuru.Islemci => "İşlemci", ParcaTuru.Sogutucu => "Soğutucu",
            ParcaTuru.EkranKarti => "Ekran kartı", ParcaTuru.GucKaynagi => "Güç kaynağı",
            ParcaTuru.KlavyeFare => "Klavye-fare",
            _ => tur.ToString()
        };
        internal static readonly string[] Kadin = "Selin|Ayşe|Zeynep|İpek|Leyla|Özge|Pelin|Dilek|Işıl|Nehir|Filiz|Şule|Suna".Split('|');
        internal static readonly string[] Genc = "Barış|Can|Efe|Kerem|Mert|Oğuz|Tuna|Cem|Ali|Ekin|Deniz|Uğur".Split('|');
        internal static readonly string[] Abi = "Rıza|Hasan|Nuri|Ümit|Metin|Cengiz|Salih|Murat".Split('|');
        internal static readonly string[] Emekli = "Kemal Amca|Kâzım Amca|Şükrü Amca|Rıza Amca|Hasan Amca|Nuri Amca".Split('|');
        internal static readonly string[] Isimler = "Ayşe|Barış|Can|Dilek|Efe|Filiz|Gökçe|Hasan|Işıl|İpek|Kerem|Leyla|Mert|Nehir|Oğuz|Özge|Pelin|Rıza|Selin|Şule|Tuna|Uğur|Ümit|Yağmur|Zeynep|Cem|Suna|Ali|Ekin|Deniz".Split('|');
        internal static readonly string[][] Replik = {
            "Ödevi kaydettim, şimdi maçı kurtarayım.|Zil çalmadan bir el sığar mı?|Sınav haftası, bugün sadece final oynuyorum.|Kantinde sıra vardı, ben de buraya geldim.|Defteri açtım, sıra haritada.|Servise kadar vaktim var.|Matematik iyi, skor tabelasında biraz eksiğim.|Bugün takım çalışması var, hoca da önerdi.".Split('|'),
            "Her zamanki köşe boş mu?|Çayı koydum, sıra sizde.|Koltuk beni özlemiştir.|Mahalle ligi benden sorulur.|Dün kaldığımız yerden devam edelim.|Bakkala uğradım, takıma selamı var.|Fareyi az sola çekince evimde gibiyim.|Bugün şanslı çorapları giydim.".Split('|'),
            "Bir kare bile kaçırmayalım.|Isınma turum maçtan uzun sürer.|Takım hazır, ben de hazırım.|Gecikme az olsun, bahanem kalmasın.|Skor tabelasına üstten bakmaya geldim.|Finale çıktık, nazar değmesin.|Refleksler sağlam, masa da sağlam mı?|Bugün rövanş günü.".Split('|'),
            "İki izleyicim hazır, biri annem.|Yayın başlıyor, sesim geliyor mu?|Bugün sohbeti kuzen yönetiyor.|Işık güzel, ekran da hızlı mı?|Kanalın ilk abonesi karşı komşu.|Mikrofonu açınca heyecan basıyor.|Selam mahalle, yine birlikteyiz!|Klip alacağım, güzel bir masa olsun.".Split('|'),
            "Tavlada zarlar yine benden yana mı?|Torunla çevrim içi randevum var.|Çayı demledim, sıra satrançta.|Gazeteyi okudum, şimdi bir turnuva.|Bahçeyi suladım, çiftliğe geçelim.|Eski takımla bu akşam buluşuyoruz.|Bugün veziri gözüm gibi koruyacağım.|Fotoğrafları düzenleyip bir el atarım.".Split('|')
        };
        internal static readonly string[][] Belirti = {
            new string[0],
            new[]{"Masaüstü açılınca oyun kapanıyor.","Güncellemeden sonra giriş ekranı dönüp duruyor.","Başlat tuşuna basınca hata pencereleri çoğalıyor."},
            new[]{"Kayıt dosyaları açılmıyor.","Harita yükleme çubuğu yarıda kalıyor.","Açılışta sürücü bulunamadı diyor."},
            new[]{"İkinci uygulama açılınca donuyor.","Kalabalık sahnede mavi ekran veriyor.","Açık sekmeler birer birer çöküyor."},
            new[]{"Ekranda pembe kareler geziyor.","Görüntü gidiyor ama ses devam ediyor.","Oyunda duvarlar çizgi çizgi oluyor."},
            new[]{"Oyuna girince kapanıyor.","Açılışta fan bir tur dönüp duruyor.","Yük binince aniden yeniden başlıyor."},
            new[]{"Fan bağırıyor, oyun ağırlaşıyor.","Biraz dinlenince yeniden açılıyor.","Kasanın arkası kalorifer gibi oluyor."}
        };
        internal static readonly string[] Tamir = {"Akşama takım beni bekliyor, bir bakar mısın?", "Kasayı getirdim, çay soğumadan derdini bulsak.", "Dün iyiydi, bugün nazlandı."};
        internal static readonly string[] Satis = {"Mahalle turnuvasına bir kasa toplar mısın?", "Ekranım hazır, yanına hızlı bir kasa arıyorum.", "Kardeşime mezuniyet hediyesi bir PC lazım."};
        internal static readonly string[] Ilan = {"Yeni sisteme geçtim, eskisi raf beklemesin.", "Kutusunu taşınırken kaybettim, elden teslim.", "Makul pazarlığa çay da dahil.", "Dolapta yer açılsın, mahallede kalsın."};
    }
}
