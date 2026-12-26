using System;

namespace Kafe.Motor
{
    public sealed partial class Oyun
    {
        public float TahminiKartSaat(string id, EgitimAyari ayar, int kayitYuzde) =>
            (Arastirmalar.Bul(id)?.kartSaat ?? 0) * YzAyar.Sure(ayar) * YzAyar.Kayit(kayitYuzde)
            * (Y.mirasId == id ? .75f : 1);

        // 12 GB ve üstünde veri kümesinin ilk geçişi ortak veri yoluna
        // sığmaz. Saatte 1,8 temel KS okunur. Ayar hesap işini değiştirir,
        // aynı veri kümesini daha hızlı okuyamaz. Tazelemede önbellek hazırdır.
        float OkumaSiniri(ArastirmaTanimi t, float gereken) =>
            t.bellekGB < Ayar.BuyukModelGB ? float.PositiveInfinity : Ayar.BuyukModelOkuma * gereken / (t.kartSaat * (Y.mirasId == t.id ? .75f : 1));

        public float TahminiGun(string id, EgitimAyari ayar, int kayitYuzde)
        {
            int gb = Arastirmalar.Bul(id)?.bellekGB ?? 0;
            float Guc(YzKapasitesi k) => k.enBuyukBellekGB >= gb ? k.egitim : 0;
            float g = Guc(Kapasite(false)), n = Guc(Kapasite(true));
            if (g+n <= .00001f) return float.PositiveInfinity;
            float ks = TahminiKartSaat(id,ayar,kayitYuzde);
            if (ks <= 0) return 0;
            float sinir = OkumaSiniri(Arastirmalar.Bul(id),ks);
            return Ayar.ErkenBitirmeEsigi*ks / (16*Math.Min(g,sinir)+8*Math.Min(n,sinir)) + (1-Ayar.ErkenBitirmeEsigi)*ks / (16*g+8*n);
        }

        Sonuc Uygun(string id, bool bitti)
        {
            var t = Arastirmalar.Bul(id);
            if (Y.egitim.aktif) return Sonuc.Hata("Önce mevcut eğitimi bitir.");
            if (t == null || ArastirmaDurumuBul(id)?.bitti != bitti) return Sonuc.Hata("Araştırma bu işleme uygun değil.");
            if (!bitti && t.evre > AcikEvre) return Sonuc.Hata(AcikEvre == 3
                ? "Üçüncü evrede üç araştırma bitir." : "Açık evrede iki araştırma bitir.");
            if (!bitti && !ArastirmaSarti(id,out _,out _)) return Sonuc.Hata("Gereken veri: " + t.sartMetni);
            if (D.sigortaAtik) return Sonuc.Hata("Önce sigortayı kaldır.");
            if (float.IsInfinity(TahminiGun(id, EgitimAyari.Dengeli, 0)))
                return Sonuc.Hata($"Boş kart gücü ve tek kartta {t.bellekGB} GB bellek gerekli.");
            return Sonuc.Tamam;
        }

        public Sonuc EgitimBaslatilabilir(string id) => Uygun(id, false);
        public Sonuc EgitimBaslat(string id, EgitimAyari ayar, int kayitYuzde) => Basla(id, ayar, kayitYuzde, false, false);
        public Sonuc Tazele(string id, EgitimAyari ayar, int kayitYuzde) => Basla(id, ayar, kayitYuzde, true, false);
        public Sonuc SinavYap(string id) => Basla(id, EgitimAyari.Dengeli, 0, false, true);

        Sonuc Basla(string id, EgitimAyari ayar, int k, bool tazele, bool sinav)
        {
            if ((uint)ayar > 2 || (k != 0 && k != 10 && k != 25)) return Sonuc.Hata("Eğitim ayarı geçersiz.");
            var uygun = Uygun(id, tazele || sinav);
            if (!uygun.ok) return uygun;
            float ks = sinav ? Ayar.SinavKS : TahminiKartSaat(id, ayar, k) * (tazele ? Ayar.TazelemeOrani : 1);
            Y.egitim = new Egitim
            {
                aktif = true, arastirmaId = id, ayar = ayar, kayitYuzde = k, tazeleme = tazele,
                gerekenKS = ks, patlamaKS = !sinav && Rast() < YzAyar.Risk(ayar) ? ks * Rast() : -1,
                sonMesaj = sinav ? "Sınav sürüyor." : "Eğitim sürüyor."
            };
            return Sonuc.Tamam;
        }

        public Sonuc EgitimDurdur(bool durdur)
        {
            if (!Y.egitim.aktif) return Sonuc.Hata("Etkin eğitim yok.");
            Y.egitim.durduruldu = durdur;
            return Sonuc.Tamam;
        }
        public Sonuc EgitimIptal()
        {
            if (!Y.egitim.aktif) return Sonuc.Hata("Etkin eğitim yok.");
            Y.egitim = new Egitim();
            return Sonuc.Tamam;
        }

        static bool Sinav(Egitim e, ArastirmaDurumu a) => a.bitti && !e.tazeleme;
        public Sonuc ErkenBitir()
        {
            var e = Y.egitim;
            if (!e.aktif || Sinav(e, ArastirmaDurumuBul(e.arastirmaId)) || e.yapilanKS < Ayar.ErkenBitirmeEsigi * e.gerekenKS)
                return Sonuc.Hata($"Eğitimin en az %{Ayar.ErkenBitirmeEsigi*100:0} kadarını tamamla.");
            Bitir(e, false);
            return Sonuc.Tamam;
        }

        internal void YzElektrikKesildi()
        {
            var e = Y.egitim;
            if (!e.aktif) return;
            e.yapilanKS = e.kayitliKS;
            int n = (int)(60 * e.yapilanKS / e.gerekenKS + .0001f);
            while (e.egitimEgrisi.Count > n)
            {
                e.egitimEgrisi.RemoveAt(n);
                e.sinavEgrisi.RemoveAt(n);
            }
            e.sonMesaj = "Son kayıt noktasına dönüldü.";
        }

        float Veri(ArastirmaTanimi t)
        {
            ArastirmaSarti(t.id,out int eldeki,out int gereken);
            return Math.Clamp(((float)eldeki / gereken - 1) / 2, 0, 1);
        }

        void YzAdim(float saat, bool gece)
        {

            if (D.sigortaAtik) return;
            if (!gece && D.dakika % 5 == 0) OnerileriTara();
            var e = Y.egitim;
            if (!e.aktif || e.durduruldu) return;
            var k = Kapasite(gece);
            var t = Arastirmalar.Bul(e.arastirmaId);
            if (k.egitim <= .00001f || k.enBuyukBellekGB < t.bellekGB) return;
            float guc = k.egitim;
            if (!e.tazeleme && e.yapilanKS < Ayar.ErkenBitirmeEsigi*e.gerekenKS && !Sinav(e,ArastirmaDurumuBul(t.id)))
                guc = Math.Min(guc,OkumaSiniri(t,e.gerekenKS));
            float yeni = e.yapilanKS + saat * guc;
            if (yeni >= e.gerekenKS * .99999f) yeni = e.gerekenKS;
            bool patla = e.patlamaKS >= 0 && yeni >= e.patlamaKS;
            e.yapilanKS = patla ? e.patlamaKS : yeni;
            float x = e.yapilanKS / e.gerekenKS;
            if (e.kayitYuzde > 0)
            {
                int adet = 100 / e.kayitYuzde;
                e.kayitliKS = (int)(x * adet) * e.gerekenKS / adet;
            }
            if (patla)
            {
                e.patlamaKS = -1;
                e.patlamaSayisi++;
                YzElektrikKesildi();
                Olay(OlayTuru.EgitimPatladi, "Eğitim patladı. " + e.sonMesaj);
                return;
            }
            if (!Sinav(e, ArastirmaDurumuBul(t.id)))
            {
                while (e.egitimEgrisi.Count < (int)(60 * x))
                {
                    float p = (e.egitimEgrisi.Count + 1) / 60f;
                    e.egitimEgrisi.Add(YzAyar.Puan(p));
                    e.sinavEgrisi.Add(Math.Clamp(YzAyar.Isabet(p, Veri(t), t.id == "borsa", true) + .04f * (Rast() - .5f), 0, 1));
                }
            }
            if (x >= 1) Bitir(e, gece);
        }

        void Bitir(Egitim e, bool gece)
        {
            var a = ArastirmaDurumuBul(e.arastirmaId);
            var t = Arastirmalar.Bul(a.id);
            e.aktif = false;
            if (Sinav(e, a))
            {
                float s = a.id == "borsa" ? a.egitimPuani : a.gercekIsabet;
                a.tahminAlt = Math.Max(0, (float)Math.Floor(s * 20) / 20 - .025f);
                a.tahminUst = Math.Min(1, a.tahminAlt + .1f);
                e.sonMesaj = $"{t.ad} sınavı: %{a.tahminAlt * 100:0}–{a.tahminUst * 100:0}.";
            }
            else
            {
                float x = e.yapilanKS / e.gerekenKS;
                float v = Veri(t);
                // Tazelemede eski durma noktasını eğitim puanından geri bul.
                if (e.tazeleme && a.id != "borsa" && a.egitimPuani >= .3f)
                    x = 1 - (float)Math.Sqrt(Math.Max(0, (.99f - a.egitimPuani) / .69f));
                if (e.tazeleme && a.id == "borsa" && a.egitimPuani < .69f)
                    x = .71f + .17f * v;
                bool bot = a.id == "borsa";
                float fark = e.ayar == EgitimAyari.Cesur ? (bot ? -.015f : -.05f) :
                    e.ayar == EgitimAyari.Temkinli ? (bot ? .003f : .015f) : 0;
                a.gercekIsabet = Math.Clamp(YzAyar.Isabet(x,v,bot,false)+fark,0,bot ? .58f : 1);
                a.egitimPuani = a.id == "borsa" ? YzAyar.Isabet(x, v, true, true) : YzAyar.Puan(x);
                a.tahminAlt = a.tahminUst = 0;
                a.bitti = true;
                a.bittigiGun = D.gun;
                a.surum++;
                e.sonMesaj = t.ad + " hazır.";
            }
            Olay(OlayTuru.EgitimBitti, e.sonMesaj);
            if (gece) D.sabah.satirlar.Add(e.sonMesaj);
        }
    }
}
