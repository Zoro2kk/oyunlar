using System;

namespace Kafe.Motor
{
    public sealed partial class Oyun
    {
        [field: ThreadStatic] internal static Func<string, ParcaModeli> KartOku { get; set; }
        YzDurumu Y => D.yz;
        void YzKur()
        {
            foreach (var t in Arastirmalar.Hepsi) Y.arastirmalar.Add(new ArastirmaDurumu { id = t.id });
        }

        public ArastirmaDurumu ArastirmaDurumuBul(string id)
        {
            foreach (var a in Y.arastirmalar) if (a.id == id) return a;
            return null;
        }

        public int AcikEvre
        {
            get
            {
                for (int i = 1; i < 4; i++)
                {
                    int gereken = i switch { 1 => Ayar.Evre2Sarti, 2 => Ayar.Evre3Sarti, _ => Ayar.Evre4Sarti };
                    int biten = 0;
                    foreach (var a in Y.arastirmalar)
                        if (a.bitti && Arastirmalar.Bul(a.id).evre == i) biten++;
                    if (biten < gereken) return i;
                }
                return 4;
            }
        }

        internal void VakaEkle(VakaTuru tur, int adet = 1, int cesit = 0)
        {
            if (adet <= 0) return;
            if (tur == VakaTuru.FarkliTamir)
            {
                if (cesit <= 0 || Y.tamirCesitleri.Contains(cesit)) return;
                Y.tamirCesitleri.Add(cesit);
                adet = 1;
            }
            Y.vakalar[(int)tur] += adet;
        }
        public int Vaka(VakaTuru tur) => Y.vakalar[(int)tur];
        static bool BizimPc(Bilgisayar pc) => pc.isId == 0 && pc.sistemKurulu && pc.ariza == ArizaTuru.Yok;
        // Borsada iki koşuldan oransal olarak geride olanı kendi birimiyle bildir.
        public bool ArastirmaSarti(string id, out int eldeki, out int gereken)
        {
            var t = Arastirmalar.Bul(id);
            eldeki = gereken = 0;
            if (t == null) return false;
            gereken = t.enAzVaka;
            eldeki = Vaka(t.vaka);
            switch (id)
            {
                case "ariza":
                    if (eldeki >= 6) eldeki = Math.Max(eldeki,Vaka(VakaTuru.Tamir));
                    break;
                case "dagitik":
                    eldeki = 1;
                    foreach (var pc in D.pcler)
                        if (BizimPc(pc) && Olc(pc.id).calisir) eldeki++;
                    break;
                case "sikistirma":
                    eldeki = Y.arastirmalar.FindAll(a => a.bitti).Count;
                    break;
                case "borsa":
                    int haber = Vaka(VakaTuru.Haber);
                    if ((long)haber * gereken < (long)eldeki * 10)
                    {
                        eldeki = haber;
                        gereken = 10;
                    }
                    break;
            }
            return eldeki >= gereken;
        }

        public static (float sureCarpani, float patlamaOrani) AyarEtkisi(EgitimAyari ayar)
            => (YzAyar.Sure(ayar),YzAyar.Risk(ayar));
        public static float KayitSureCarpani(int kayitYuzde) => YzAyar.Kayit(kayitYuzde);

        ParcaModeli Kart(int id)
        {
            var p = ParcaBul(id);
            if (p == null || p.kusur == KusurTuru.Bozuk || p.saglik <= 0 || p.musterinin) return null;
            var m = (KartOku ?? Katalog.Bul)(p.modelId);
            return m?.tur == ParcaTuru.EkranKarti ? m : null;
        }

        public Sonuc KisiselKartCikar()
        {
            var p = ParcaBul(Y.kisiselKartParcaId);
            if (D.batti || p == null) return Red("Çıkarılacak kişisel ekran kartı yok.");
            Depoya(p);
            Y.kisiselKartParcaId = 0;
            return Sonuc.Tamam;
        }

        public Sonuc KisiselKartTak(int parcaId)
        {
            var p = ParcaBul(parcaId);
            var kart = Kart(parcaId);
            if (p?.yer != ParcaYeri.Depo || kart == null) return Sonuc.Hata("Depodan sağlam bir ekran kartı seç.");
            if (kart.kartBellegiGB > Ayar.KisiselBellek)
                return Red("Kişisel PC'nin küçük kasası en çok 16 GB kart alır. Bu kartı garaj PC'sine tak.");
            var eski = ParcaBul(Y.kisiselKartParcaId);
            if (eski != null) { eski.yer = ParcaYeri.Depo; eski.yerId = 0; }
            p.yer = ParcaYeri.Bilgisayar;
            p.yerId = 0;
            Y.kisiselKartParcaId = parcaId;
            if (kart.yzGucu > Ayar.KisiselGuc)
                Olay(OlayTuru.Bilgi,"Kişisel PC’nin 180 W kart sınırı nedeniyle YZ gücü 2,4 ile sınırlı.");
            return Sonuc.Tamam;
        }

        float YukCarpani => ArastirmaDurumuBul("sikistirma")?.bitti == true ? .65f : 1;
        bool Otomatik(string id) => ArastirmaDurumuBul(id)?.yetki == Yetki.KendinYap;

        bool DagitikAcik()
        {
            var a = ArastirmaDurumuBul("dagitik");
            if (a?.yetki == Yetki.KendinYap) return true;
            if (a?.yetki == Yetki.BanaSor)
                foreach (var o in Y.oneriler)
                    if (o.arastirmaId == "dagitik" && o.gun == D.gun && o.durum == OneriDurumu.Kabul) return true;
            return false;
        }

        bool GunduzKartAktif(Bilgisayar pc) =>
            pc.gunduzEgitimde || (pc.moduller.Contains("dagitik") && DagitikAcik());

        public YzKapasitesi Kapasite(bool gece)
        {
            var k = new YzKapasitesi();
            if (D.sigortaAtik) return k;
            var ana = Kart(Y.kisiselKartParcaId);
            k.toplam = Math.Min(Ayar.KisiselGuc,ana?.yzGucu ?? Ayar.FabrikaGucu);
            k.enBuyukBellekGB = Math.Min(Ayar.KisiselBellek,ana?.kartBellegiGB ?? Ayar.FabrikaBellekGB);
            float ek = 0, sadeceCalistirma = 0;
            foreach (var pc in D.pcler)
            {
                if (!BizimPc(pc) || (!gece && MasaBul(pc.masaId)?.musteriId > 0)) continue;
                if (gece ? pc.geceGorevi == KartGorevi.Musteri :
                    !GunduzKartAktif(pc)) continue;
                var m = Kart(pc.parcaIdler[(int)ParcaTuru.EkranKarti]);
                if (m == null) continue;
                if (gece && pc.geceGorevi == KartGorevi.Calistirma) sadeceCalistirma += m.yzGucu;
                else
                {
                    ek += m.yzGucu;
                    k.enBuyukBellekGB = Math.Max(k.enBuyukBellekGB, m.kartBellegiGB);
                }
            }
            // Tek bağlantı üzerinden ağırlık eşleştirme maliyeti kart sayısıyla büyür.
            k.toplam += sadeceCalistirma + 1.2f * ek / (1.2f + ek);
            foreach (var a in Y.arastirmalar)
                if (a.yetki != Yetki.Kapali) k.calistirma += Arastirmalar.Bul(a.id).yuk;
            k.calistirma *= YukCarpani;
            k.egitim = Math.Max(0, k.toplam - Math.Max(sadeceCalistirma, k.calistirma));
            return k;
        }

        float Etki(Bilgisayar pc, string id) => pc.moduller.Contains(id) ? ArastirmaDurumuBul(id).gercekIsabet : 0;
        internal float ModulFpsCarpani(Bilgisayar pc) => 1 + .1f * Etki(pc,"performans") + .25f * Etki(pc,"hiz");
        internal float ModulArizaCarpani(Bilgisayar pc) => 1 - .5f * Etki(pc,"kararlilik");

        public Sonuc ModulTak(int pcId, string arastirmaId)
        {
            var pc = PcBul(pcId);
            var t = Arastirmalar.Bul(arastirmaId);
            if (pc == null || pc.isId != 0 || t == null || t.yuva == 0 || ArastirmaDurumuBul(t.id)?.bitti != true)
                return Sonuc.Hata("Bu modül takılamıyor.");
            if (pc.moduller.Contains(t.id)) return Sonuc.Hata("Modül zaten takılı.");
            int yuva = t.yuva;
            foreach (var id in pc.moduller) yuva += Arastirmalar.Bul(id).yuva;
            if (yuva > 3) return Sonuc.Hata("Üç modül yuvası yetmiyor.");
            pc.moduller.Add(t.id);
            return Sonuc.Tamam;
        }
        public Sonuc ModulCikar(int pcId, string arastirmaId) =>
            PcBul(pcId)?.moduller.Remove(arastirmaId) == true ? Sonuc.Tamam : Sonuc.Hata("Modül takılı değil.");

        public Sonuc AdVer(string id, string ad)
        {
            var a = ArastirmaDurumuBul(id);
            if (a?.bitti != true || string.IsNullOrWhiteSpace(ad)) return Sonuc.Hata("Bitmiş bir modele ad ver.");
            a.takmaAd = ad.Trim();
            return Sonuc.Tamam;
        }

        public Sonuc YetkiAyarla(string id, Yetki yetki)
        {
            var a = ArastirmaDurumuBul(id);
            if (a?.bitti != true || !Arastirmalar.Bul(id).yetkiAlir || (uint)yetki > 3)
                return Sonuc.Hata("Bu yetki verilemiyor.");
            if (a.yetki == Yetki.Kapali && yetki != Yetki.Kapali)
            {
                if (D.sigortaAtik) return Sonuc.Hata("Önce sigortayı kaldır.");
                var k = Kapasite(false);
                if (k.calistirma + Arastirmalar.Bul(id).yuk * YukCarpani > k.toplam + .00001f)
                    return Sonuc.Hata("Çalıştırma için kart gücü yetersiz.");
            }
            if (a.yetki != yetki)
                foreach (var o in Y.oneriler)
                    if (o.arastirmaId == id && o.durum == OneriDurumu.Bekliyor) o.durum = OneriDurumu.SuresiDoldu;
            if (a.yetki != Yetki.Kapali && yetki == Yetki.Kapali) a.sonAcikGun = D.gun;
            a.yetki = yetki;
            return Sonuc.Tamam;
        }
    }
}
