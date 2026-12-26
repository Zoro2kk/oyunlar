using System;

namespace Kafe.Motor
{
    public sealed partial class Oyun
    {
        void BorsaKur()
        {
            void Ekle(string kod, string ad) => B.hisseler.Add(new Hisse { kod = kod, ad = ad, fiyat = 100 });
            Ekle("KRTL", "Kartal Çip");
            Ekle("VOLT", "Volta Enerji");
            Ekle("NETB", "NetBaba Telekom");
            Ekle("PIKS", "Piksel Oyun");
            Ekle("SMIT", "Simitçioğlu Gıda");
            BorsaGunBasi();
        }

        internal void BorsaGunBasi()
        {
            B.botGunBasi = BotDegeri;
            B.botDurdu = false;
            B.sonTik = 0;
            foreach (var h in B.hisseler)
            {
                h.acilis = h.fiyat;
                h.gunIci.Clear();
                h.haberEtkisi = 0;
                if (D.gun < h.donemSonu) continue;
                h.donem = (HisseDonemi)(((int)h.donem + RastInt(1,4)) % 4);
                h.donemSonu = D.gun + RastInt(3,9);
            }
        }

        internal void BorsaGunSonu()
        {
            foreach (var h in B.hisseler)
            {
                h.kapanislar.Add(h.fiyat);
                if (h.kapanislar.Count > 90) h.kapanislar.RemoveAt(0);
            }
        }

        void HaberYayinla()
        {
            int i = RastInt(0, B.hisseler.Count);
            var h = B.hisseler[i];
            bool iyi = Rast() < .5f, dogru = Rast() < .75f;
            string metin = (Rast() < .3f ? "Söylenti • " : "") + h.kod + " — " +
                BorsaMetinleri.Satirlar[i][RastInt(0,5) + (iyi ? 0 : 5)];
            B.haberler.Add(new Haber { kod = h.kod, gun = D.gun, dakika = D.dakika, metin = metin, olumlu = iyi, dogru = dogru });
            if (B.haberler.Count > 90) B.haberler.RemoveAt(0);
            h.haberEtkisi = iyi == dogru ? .002f : -.002f;
            VakaEkle(VakaTuru.Haber);
            Olay(OlayTuru.HaberGeldi, metin);
        }

        // Açılışın ardından her hissenin yolu bağımsız. Botun sinyal örneklemesi
        // piyasa gürültüsünü tüketmez, kayıttan dönünce aynı yol üretilir.
        float FiyatAdimi(Hisse h, float fiyat, int tik)
        {
            float egim = h.donem == HisseDonemi.Yukselen ? .0006f : h.donem == HisseDonemi.Dusen ? -.0006f : 0;
            float sigma = h.donem == HisseDonemi.Dalgali ? .016f : .010f;
            float gurultu;
            if (tik == 0) gurultu = RastNormal();
            else
            {
                uint sakla = D.tohum;
                D.tohum = unchecked((uint)BitConverter.SingleToInt32Bits(h.gunIci[0]) * 2654435761u
                    + (uint)(D.gun * 131 + tik * 31 + h.kod[0]));
                gurultu = RastNormal();
                D.tohum = sakla;
            }
            float fiyat2 = fiyat * (1 + Math.Clamp(egim + sigma * gurultu + (tik < 8 ? h.haberEtkisi : 0), -.017f, .017f));
            return Math.Clamp(fiyat2, h.acilis * .9f, h.acilis * 1.1f);
        }

        internal void BorsaAdim(bool gece)
        {
            if (gece || D.dakika < 600 || D.dakika > 1080 || D.dakika % 15 != 0 || B.sonTik == D.dakika) return;
            B.sonTik = D.dakika;
            if (D.dakika == 600) HaberYayinla();
            foreach (var h in B.hisseler)
            {
                h.fiyat = FiyatAdimi(h, h.fiyat, h.gunIci.Count);
                h.gunIci.Add(h.fiyat);
                VakaEkle(VakaTuru.FiyatKaydi);
            }
            if (BorsaAcik && B.botButce > 0 && !B.botDurdu && !D.sigortaAtik && Calisiyor("borsa")) BotAdimi();
        }

        // Benzer büyüklükteki iki zıt hareketten birini seçen yön sinyali.
        // Uygulama ve başarı sayımı yalnız gerçek emir ve satış sonucuna bağlı.
        void BotAdimi()
        {
            float risk = Math.Min(B.botGunBasi, B.botButce) * B.botZararSiniri;
            bool sinir = BotDegeri <= B.botGunBasi - risk;
            int kapanisEmri = Otomatik("borsa") ? 1065 : 1020;
            if (sinir || D.dakika == 840 || D.dakika == kapanisEmri || D.dakika == 600)
            {
                foreach (var h in B.hisseler)
                    if (h.botAdet > 0) BotOner(h, -h.botAdet);
                if (sinir) { B.botDurdu = true; Olay(OlayTuru.Uyari,"Bot günlük zarar sınırına ulaştı."); }
            }
            if (B.botDurdu || (D.dakika != 600 && D.dakika != 840) || B.hisseler.Exists(h => h.botAdet > 0)) return;
            float isabet = ArastirmaDurumuBul("borsa").gercekIsabet;
            int bitis = D.dakika == 600 ? 16 : (kapanisEmri - 600) / 15;
            Hisse yukari = null, asagi = null;
            float enIyi = 0, enKotu = 0;
            foreach (var h in B.hisseler)
            {
                float son = h.fiyat;
                for (int i = h.gunIci.Count; i <= bitis; i++) son = FiyatAdimi(h, son, i);
                float oran = son / h.fiyat - 1;
                if (oran > Math.Max(enIyi,.009f)) { enIyi = oran; yukari = h; }
                // İyi model, hatalı yön sinyalinde de daha küçük düşüşleri seçer.
                float hedef = .08f - .051f * (float)Math.Pow(Math.Max(0,(isabet - .50f) / .08f),.2);
                if (oran < 0 && (asagi == null || Math.Abs(oran + hedef) < Math.Abs(enKotu + hedef))) { enKotu = oran; asagi = h; }
            }
            if (yukari == null || asagi == null) return;
            var secim = Rast() < isabet ? yukari : asagi;
            if (secim == null) return;
            // Yaklaşan durdurma eşiğinde yeni pozisyon için masraf payı ayır.
            int limit = (int)(Math.Min(B.botNakit, B.botButce) * .43f);
            if (BotDegeri - B.botGunBasi + risk < limit * .01f) return;
            int adet = (int)(limit / secim.fiyat);
            int alt = 0;
            while (alt < adet)
            {
                int orta = alt + (adet - alt + 1) / 2;
                if (Tutar(secim, orta, true) > limit) adet = orta - 1;
                else alt = orta;
            }
            if (adet > 0) BotOner(secim, adet);
        }

        void BotOner(Hisse h, int adet) => Oner("borsa", $"{h.kod} için {Math.Abs(adet)} adet {(adet > 0 ? "al" : "sat")}.",
            0, adet, h.kod, D.dakika + 60);
    }
}
