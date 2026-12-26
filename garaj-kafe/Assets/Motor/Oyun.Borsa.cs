using System;

namespace Kafe.Motor
{
    public sealed partial class Oyun
    {
        BorsaDurumu B => D.borsa;
        public bool BorsaAcik => !D.batti && D.dakika >= 600 && D.dakika < 1080;
        public Hisse HisseBul(string kod) => B.hisseler.Find(h => h.kod == kod);
        float Endeks(string kod)
        {
            var h = HisseBul(kod);
            if (h == null) return 1;
            int n = Math.Min(25,h.kapanislar.Count);
            double toplam = 0;
            for (int i = 1; i <= n; i++) toplam += h.kapanislar[h.kapanislar.Count-i];
            float ort = n == 0 ? 100 : (float)(toplam/n);
            return Math.Clamp(h.fiyat / ort,.8f,1.2f);
        }
        public float DonanimFiyatCarpani => Endeks("KRTL");
        public float ElektrikFiyatCarpani => Endeks("VOLT");

        // Tek yuvarlama, daima emrin aleyhine. Küçük emirle kuruş arbitrajı yapılamaz.
        static int Tutar(Hisse h, int adet, bool alis)
        {
            if (h == null || adet <= 0) return 0;
            double brut = (double)h.fiyat * adet;
            double gider = .0015 + .002 + Math.Min(.15, brut / 50000000 + Math.Pow(brut / 2000000,2));
            double net = alis ? Math.Ceiling(brut * (1 + gider)) : Math.Floor(brut * (1 - gider));
            return net > 0 && net <= int.MaxValue ? (int)net : 0;
        }
        public int EmirTutari(string kod, int adet, bool alis) => Tutar(HisseBul(kod), adet, alis);
        public Sonuc HisseAl(string kod, int adet) => Emir(HisseBul(kod), adet, true, false);
        public Sonuc HisseSat(string kod, int adet) => Emir(HisseBul(kod), adet, false, false);

        // Float alanlarda her tam TL'nin temsil edilebildiği aralık.
        const int BotTavan = 16777216;
        Sonuc Emir(Hisse h, int adet, bool alis, bool bot)
        {
            if (!BorsaAcik) return Sonuc.Hata("Borsa kapalı.");
            int tutar = Tutar(h, adet, alis);
            if (tutar <= 0) return Sonuc.Hata("Emir tutarı geçersiz.");
            int mevcut = bot ? h.botAdet : h.adet;
            int nakit = bot ? (int)B.botNakit : D.para;
            if (alis && nakit < tutar) return Sonuc.Hata("Nakit yetersiz.");
            if (!alis && mevcut < adet) return Sonuc.Hata("Yeterli hisse yok.");
            if (!alis && nakit > (bot ? BotTavan : int.MaxValue) - tutar) return Sonuc.Hata("Nakit sınırı aşılıyor.");
            int kalan = alis ? mevcut + adet : mevcut - adet;
            long maliyet = (long)Math.Round((double)(bot ? h.botMaliyet : h.ortalamaMaliyet) * mevcut);
            long pay = alis ? 0 : (long)Math.Round((double)maliyet * adet / mevcut);
            long yeni = alis ? maliyet + tutar : maliyet - pay;
            float ort = kalan == 0 ? 0 : (float)((double)yeni / kalan);
            if (kalan < 0 || Math.Round((double)ort * kalan) != yeni)
                return Sonuc.Hata("Maliyet kayıt sınırı aşılıyor.");
            nakit += alis ? -tutar : tutar;
            int kar = alis ? 0 : tutar - (int)pay;
            if (bot)
            {
                h.botAdet = kalan;
                h.botMaliyet = ort;
                B.botNakit = nakit;
                B.botToplamKar += kar;
            }
            else
            {
                h.adet = kalan;
                h.ortalamaMaliyet = ort;
                D.para = nakit;
            }
            D.bugun.borsaKari += kar;
            string metin = $"{h.kod} × {adet} {(alis ? "alındı" : "satıldı")}";
            if (bot) Olay(OlayTuru.Bilgi,$"Bot {metin}, {tutar} TL.");
            else Olay(OlayTuru.Para,metin+".",0,alis ? -tutar : tutar);
            return Sonuc.Tamam;
        }

        int Deger(bool bot)
        {
            double toplam = bot ? B.botNakit : 0;
            foreach (var h in B.hisseler) toplam += (double)h.fiyat * (bot ? h.botAdet : h.adet);
            return (int)Math.Min(int.MaxValue, Math.Round(toplam));
        }
        public int PortfoyDegeri => Deger(false);
        public int BotDegeri => Deger(true);

        public Sonuc BotButcesi(int tutar)
        {
            if (tutar < 0 || tutar > BotTavan) return Sonuc.Hata("Bütçe geçersiz.");
            if (tutar == 0)
            {
                // Önce bütün emirleri doğrula. Tek bir geçersiz satış bile
                // kısmi tasfiye veya bekleyen önerilerde değişiklik yaratmaz.
                long toplam = (int)B.botNakit;
                foreach (var h in B.hisseler)
                {
                    if (h.botAdet == 0) continue;
                    if (!BorsaAcik) return Sonuc.Hata("Borsa kapalı. Saat 10.00’da açılınca tekrar satış yapabilirsin.");
                    int bedel = Tutar(h,h.botAdet,false);
                    if (bedel <= 0) return Sonuc.Hata("Hisse satış tutarı geçersiz.");
                    toplam += bedel;
                }
                if (toplam + D.para > int.MaxValue) return Sonuc.Hata("Kasa sınırı aşılıyor.");
                D.para += (int)B.botNakit;
                B.botNakit = 0;
                foreach (var h in B.hisseler)
                {
                    if (h.botAdet == 0) continue;
                    int bedel = Tutar(h,h.botAdet,false);
                    int kar = bedel - (int)Math.Round((double)h.botMaliyet * h.botAdet);
                    D.para += bedel;
                    D.bugun.borsaKari += kar;
                    B.botToplamKar += kar;
                    Olay(OlayTuru.Para,$"{h.kod} × {h.botAdet} satıldı.",0,bedel);
                    h.botAdet = 0;
                    h.botMaliyet = 0;
                }
                foreach (var o in Y.oneriler)
                    if (o.arastirmaId == "borsa" && o.durum == OneriDurumu.Bekliyor) o.durum = OneriDurumu.SuresiDoldu;
                B.botButce = 0;
                B.botGunBasi = 0;
                return Sonuc.Tamam;
            }
            int fark = tutar - B.botButce;
            if (fark > D.para || B.botNakit + (double)fark > BotTavan || (long)D.para - fark > int.MaxValue)
                return Sonuc.Hata("Kasa veya bütçe sınırı aşılıyor.");

            if (B.botNakit + fark < 0 || (long)D.para - fark > int.MaxValue) return Sonuc.Hata("Botta yeterli boş nakit yok.");
            D.para -= fark;
            B.botButce = tutar;
            B.botNakit += fark;
            B.botGunBasi += fark;
            return Sonuc.Tamam;
        }
        public Sonuc BotZararSiniri(float oran)
        {
            if (!(oran > 0 && oran <= 1)) return Sonuc.Hata("Zarar sınırı %0 üzerinde ve en fazla %100 olmalı.");
            B.botZararSiniri = oran;
            return Sonuc.Tamam;
        }
    }
}
