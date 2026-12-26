using System;
using System.Collections.Generic;
using System.Linq;
using Kafe.Motor;
using Xunit;
using Xunit.Abstractions;
using static IsletmeBot;

public class BirlesikBot
{
    readonly ITestOutputHelper cikti;
    public BirlesikBot(ITestOutputHelper cikti) => this.cikti = cikti;
    readonly int[,] para = new int[60,8], kasa = new int[60,8], gelir = new int[60,6];
    int ariza, lisans, lisansDonemi;
    double saat;
    readonly List<Dictionary<string,int>> bitis = new List<Dictionary<string,int>>();
    static readonly string[] Sira = { "performans","talep","oturum","fiyat","borsa","hiz","kararlilik","sikistirma","lisans","ariza","uzaktan","dagitik","rakip" };

    static int TamirleriYap(Oyun o)
    {
        var d = o.D;
        int once = d.bugun.parcaGideri;
        foreach (var t in d.isler.Where(t => t.tur == IsTuru.Tamir && t.durum == IsDurumu.Teklif).ToArray())
        {
            if (t.ucret > d.para + Ayar.Tamir) continue;
            Yap(o.IsKabul(t.id));
            Yap(o.Teshis(t.pcId));
            var pc = o.PcBul(t.pcId);
            if (pc.ariza == ArizaTuru.Yazilim) Yap(o.YazilimOnar(pc.id));
            else
            {
                var tur = pc.ariza == ArizaTuru.Isinma ? ParcaTuru.Sogutucu : Enum.Parse<ParcaTuru>(pc.ariza.ToString());
                Al(o,new[]{o.ParcaBul(pc.parcaIdler[(int)tur]).modelId});
                Yap(o.ParcaCikar(pc.id,tur));
                Yap(o.ParcaTak(pc.id,o.Depo(tur).Last().id));
            }
            Yap(o.IsTeslim(t.id,pc.id));
        }
        return d.bugun.parcaGideri - once;
    }

    static void Atolye(Oyun o, out int tamir, out int satis)
    {
        var d = o.D;
        tamir = TamirleriYap(o);
        int once = d.bugun.parcaGideri;
        var s = d.isler.Single(t => t.tur == IsTuru.Satis);
        int k = Enumerable.Range(1,3).First(n => (int)(Katalog.Bul("EkranKarti"+n).guc*Katalog.Bul("Bellek"+n).guc) >= s.enAzFps);
        var sepet = Sepet(8,k);
        if (d.para >= sepet.Sum(o.GuncelFiyat) + Ayar.Kargo)
        {
            Yap(o.IsKabul(s.id));
            Al(o,sepet);
            Yap(o.IsTeslim(s.id,Topla(o).id));
        }
        satis = d.bugun.parcaGideri - once;
    }

    bool akilli, atla;
    // En ucuz erişilebilir yolu seç. İşletme için yararlı ama şart
    // olmayan modelleri ve tazelemeyi atla.
    void HizliArastir(Oyun o, Dictionary<string,int> biten)
    {
        var e = o.D.yz.egitim;
        if (e.aktif && e.yapilanKS >= Ayar.ErkenBitirmeEsigi * e.gerekenKS) Yap(o.ErkenBitir());
        if (e.aktif) return;
        foreach (var a in o.D.yz.arastirmalar)
            if (a.bitti && !biten.ContainsKey(a.id)) biten[a.id] = o.D.gun;
        int evre = o.AcikEvre;
        if (biten.Keys.Count(id => Arastirmalar.Bul(id).evre == 4) >= 2) return;
        var aday = Arastirmalar.Hepsi.Where(t => t.evre == evre && (!atla || t.id != "borsa")
            && o.EgitimBaslatilabilir(t.id).ok).OrderBy(t => t.id == "borsa" ? 0 : t.kartSaat).FirstOrDefault();
        if (aday != null) Yap(o.EgitimBaslat(aday.id,EgitimAyari.Cesur,25));
    }

    void Arastir(Oyun o, Dictionary<string,int> biten, bool kartci)
    {
        if (akilli) { HizliArastir(o,biten); return; }
        var d = o.D;
        var e = d.yz.egitim;
        if (e.aktif && e.yapilanKS >= .87f * e.gerekenKS) Yap(o.ErkenBitir());
        if (e.aktif) return;
        foreach (string id in Sira)
        {
            var a = o.ArastirmaDurumuBul(id);
            if (!a.bitti || biten.ContainsKey(id)) continue;
            biten[id] = d.gun;
            if (id == "oturum" || id == "lisans" || id == "borsa") Yap(o.YetkiAyarla(id,Yetki.KendinYap));
        }
        var b = o.ArastirmaDurumuBul("borsa");
        if (b.bitti && d.gun - b.bittigiGun >= 2 && (!biten.ContainsKey("sikistirma") || d.gun < 46))
        {
            Yap(o.Tazele("borsa",kartci ? EgitimAyari.Temkinli : EgitimAyari.Dengeli,10));
            return;
        }
        foreach (string id in Sira)
            if (o.EgitimBaslatilabilir(id).ok)
            {
                Yap(o.EgitimBaslat(id,EgitimAyari.Dengeli,10));
                break;
            }
    }

    // En büyük kartı taşıyan ayrı bir eğitim kasası. Müşteri masası harcamaz.
    static void RafKur(Oyun o)
    {
        var sepet = Sepet(8);
        sepet[0] = "Kasa4";
        sepet[5] = "EkranKarti6";
        sepet[7] = "GucKaynagi3";
        Al(o,sepet);
        var pc = Topla(o);
        Yap(o.PcTasi(pc.id,PcYeri.Raf,0));
        Yap(o.GunduzEgitimAyarla(pc.id,true));
        Yap(o.GeceGoreviAyarla(pc.id,KartGorevi.Egitim));
    }

    void Oyna(int seed, bool kartci)
    {
        var o = Oyun.Yeni((uint)seed);
        var d = o.D;
        var biten = new Dictionary<string,int>();
        bitis.Add(biten);
        // Ekonomi örneklemi 60 gün. Daha uzun araştırmaların bitişini
        // aynı kayıt ve davranışla takip et, ek günleri paylara katma.
        for (int gun = 1; gun <= 110 && (gun <= 60 || biten.Count < Sira.Length); gun++)
        {
            Assert.Equal(gun,d.gun);
            o.SabahRaporunuKapat();
            // Onarım ve kargo işlemleri açılış zilini geçebilir. Yetkiyi
            // işlemlerden önce değiştir ki açık pozisyon yarıda kalmasın.
            if (akilli && biten.Keys.Count(id => Arastirmalar.Bul(id).evre == 4) >= 2) break;
            if (!akilli && biten.ContainsKey("borsa"))
            {
                var model = o.ArastirmaDurumuBul("borsa");
                var yetki = gun - model.bittigiGun <= 4 ? Yetki.KendinYap : Yetki.Kapali;
                if (model.yetki != yetki) Yap(o.YetkiAyarla("borsa",yetki));
            }
            if ((kartci || akilli) && gun == 2) Yap(o.BorcAl(3200));
            if (gun == 1 || ((!akilli || d.yz.kisiselKartParcaId != 0) && d.masalar.Count < 3 && d.para >= Sepet(11).Sum(o.GuncelFiyat) + 700 &&
                (!kartci || d.pcler.Any(p => p.yer == PcYeri.Raf)))) Kur(o);
            // Kartçı 24 GB raf kasasını erken kuruyor. Kişisel PC'de 12 GB
            // aynı güç sınırına ulaşır, aradaki parayı raf kartına ayırır.
            string kart = kartci ? "EkranKarti4" : "EkranKarti5";
            if (d.yz.kisiselKartParcaId == 0 && ((kartci || akilli) ? d.para >= o.GuncelFiyat(kart) + Ayar.Kargo :
                d.masalar.Count == 3 && d.para > 5200))
            {
                Al(o,new[]{kart});
                Yap(o.KisiselKartTak(o.Depo(ParcaTuru.EkranKarti).Single().id));
            }
            if ((akilli || kartci || gun >= 46) && !d.pcler.Any(p => p.yer == PcYeri.Raf) &&
                d.para >= o.GuncelFiyat("EkranKarti6") + 2300) RafKur(o);
            if (d.borc > 0 && d.para >= d.borc + 3000) Yap(o.BorcOde(d.borc));
            int yatirim = d.bugun.parcaGideri;
            foreach (var pc in d.pcler.ToArray())
            {
                if (pc.yer == PcYeri.Raf) continue;
                if (pc.ariza != ArizaTuru.Yok) Servis(o,pc);
                if (!akilli && o.ArastirmaDurumuBul("oturum").bitti && !pc.moduller.Contains("oturum"))
                    Yap(o.ModulTak(pc.id,"oturum"));
                // Ayrı eğitim kasası devredeyken ilk kartın marjinal katkısı
                // düşüktür. Gececi geliri yeni kartlar için kaynak sağlar.
                bool gececi = pc == d.pcler[0];
                Yap(o.GeceGoreviAyarla(pc.id,gececi ? KartGorevi.Musteri : KartGorevi.Egitim));
            }
            Arastir(o,biten,kartci);
            if (!akilli && biten.ContainsKey("borsa") && d.para > 7000 && gun <= 45)
                Yap(o.BotButcesi(d.borsa.botButce + d.para - 7000));
            int hurda = d.bugun.satisGeliri;
            Atolye(o,out int tamir,out int satis);
            int siparisGeliri = d.bugun.satisGeliri - hurda;
            while (d.dakika < 1320)
            {
                if (d.dakika < 1150 && d.isler.Any(t => t.tur == IsTuru.Tamir && t.durum == IsDurumu.Teklif))
                    tamir += TamirleriYap(o);
                var pc = d.pcler.FirstOrDefault(x => x.ariza != ArizaTuru.Yok);
                if (pc != null && d.dakika < 1150) Servis(o,pc);
                var m = d.musteriler.FirstOrDefault(x => x.durum == MusteriDurumu.Kapida);
                var masa = d.masalar.FirstOrDefault(x => x.musteriId == 0 && o.PcBul(x.pcId).ariza == ArizaTuru.Yok);
                if (m != null && masa != null) Yap(o.MusteriOturt(m.id,masa.id));
                Arastir(o,biten,kartci);
                o.Ilerle(5);
            }
            Yap(o.Uyu());
            Assert.False(d.batti,$"{seed}. tohum {gun}. gün battı.");
            if (gun > 60) o.OlaylariAl();
            if (gun == 60) saat += d.pcler.Sum(pc => pc.calismaSaati);
            var g = d.sabah.dun;
            // İşlerin malzeme ve kargosu kendi kaynağından, sabit giderler
            // salondan düşülür. Donanım yatırımları nakit bakiyesine yansır.
            int servis = g.parcaGideri - yatirim - tamir - satis - (g.satisGeliri - siparisGeliri);
            int[] kaynak = { g.kafeGeliri - g.sabitGider - g.elektrikGideri - g.faiz - servis,
                g.tamirGeliri - tamir, siparisGeliri - satis, g.geceGeliri, g.yzGeliri, g.borsaKari };
            Assert.Equal(g.Net,kaynak.Sum() - yatirim);
            if (biten.TryGetValue("lisans",out int bas) && gun > bas)
            {
                lisans += g.yzGeliri;
                lisansDonemi += kaynak.Sum();
            }
            if (gun > 60) continue;
            kasa[gun-1,seed-1] = d.para;
            for (int i = 0; i < 6; i++) gelir[gun-1,i] += kaynak[i];
            para[gun-1,seed-1] = d.para - d.borc + o.BotDegeri;
            Assert.Equal(Ayar.Baslangic + d.gecmis.Sum(x => x.Net),para[gun-1,seed-1]);
            ariza += o.OlaylariAl().Count(x => x.tur == OlayTuru.PcArizalandi && o.PcBul(x.hedefId) != null);
        }
        if (!akilli) Assert.True(Sira.Length == biten.Count, "Eksik: "+string.Join(",",Sira.Except(biten.Keys)));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void Akilli(bool borsasiz)
    {
        akilli = true;
        atla = borsasiz;
        for (int i=1;i<=8;i++) Oyna(i,false);
        var son = bitis.Select(x=>x.Values.Max()).ToArray();
        cikti.WriteLine($"Akıllı borsasız {atla}, 4. evre {string.Join(",",son)}");
        foreach (var id in Sira)
        {
            var gunler = bitis.Where(x=>x.ContainsKey(id)).Select(x=>x[id]).ToArray();
            if (gunler.Length > 0) cikti.WriteLine($"Akıllı {id} {string.Join(",",gunler)}");
        }
        if (!atla) Assert.All(bitis,x=>Assert.True(x["borsa"]>=20));
        Assert.All(bitis,x=>Assert.Equal(2,x.Keys.Count(id=>Arastirmalar.Bul(id).evre==4)));
        Assert.All(son,g=>Assert.True(g>=42));
    }

    [Fact]
    public void ParaDonguleri()
    {
        int ilan = 0;
        for (uint seed = 1; seed <= 40; seed++)
        {
            var o = Oyun.Yeni(seed);
            var d = o.D;
            int bas = d.para;
            Yap(o.BorcAl(o.BorcSiniri));
            for (int i = 0; i < 10; i++)
            {
                Yap(o.BotButcesi(o.BorcSiniri));
                Yap(o.BotButcesi(0));
                Yap(o.BorcOde(o.BorcSiniri));
                Assert.Equal(bas,d.para);
                Yap(o.BorcAl(o.BorcSiniri));
            }
            foreach (var x in d.ilanlar.ToArray())
            {
                // En saldırgan pazarlık, satıcının izin verdiği taban fiyat.
                Yap(o.PazarlikYap(x.id,x.enDusuk));
                int once = d.para;
                Yap(o.IlanSatinAl(x.id));
                Yap(o.ParcaSat(o.Depo().Single().id));
                Assert.True(d.para <= once);
                ilan++;
            }
            o.Ilerle(120);
            foreach (var h in d.borsa.hisseler)
                foreach (int adet in new[] { 1,5,15 })
                {
                    int once = d.para;
                    Yap(o.HisseAl(h.kod,adet));
                    Yap(o.HisseSat(h.kod,adet));
                    Assert.True(d.para < once);
                }
            Assert.True(d.para-d.borc < bas);
        }
        foreach (var model in Katalog.Parcalar)
        {
            var o = Oyun.Yeni(7);
            Yap(o.BorcAl(o.BorcSiniri));
            int once = o.D.para;
            Al(o,new[]{model.id});
            Yap(o.ParcaSat(o.Depo().Single().id));
            Assert.True(o.D.para < once);
        }
        cikti.WriteLine($"Kârlı anlık döngü yok. {ilan} ilan, {Katalog.Parcalar.Count} model, 600 emir çifti ve 400 kredi aktarımı.");
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void GunIciYazilimIsleri(bool park)
    {
        var o = Oyun.Yeni(7);
        if (park) Yap(o.BotButcesi(3000));
        else Kur(o);
        int adet = 0;
        while (o.D.dakika < Oyun.GunSonu)
        {
            var istek = o.D.isler.FirstOrDefault(t=>t.gercekAriza == ArizaTuru.Yazilim && t.durum == IsDurumu.Teklif);
            if (istek == null) { o.Ilerle(15); continue; }
            Yap(o.IsKabul(istek.id));
            Yap(o.Teshis(istek.pcId));
            Yap(o.YazilimOnar(istek.pcId));
            Yap(o.IsTeslim(istek.id,istek.pcId));
            adet++;
        }
        Assert.Equal(park ? 1 : 3,adet);
        Assert.Equal(adet*Ayar.Tamir,o.D.bugun.tamirGeliri);
    }

    static double Medyan(IEnumerable<int> veri)
    {
        var a = veri.OrderBy(x => x).ToArray();
        return (a[(a.Length-1)/2] + a[a.Length/2]) / 2.0;
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void AltmisGun(bool kartci)
    {
        for (int i = 1; i <= 8; i++) Oyna(i,kartci);
        cikti.WriteLine(kartci ? "KARTÇI" : "DENGELİ");
        int hedef = 0;
        double max = 0;
        var toplam = new int[6];
        cikti.WriteLine($"Masa arızası {ariza} / {saat:F0} saat = {ariza/saat:P3}");
        cikti.WriteLine("Gün | medyan kasa | medyan birikim | 5 günlük ortalama toplam TL ve paylar: kafe, tamir, satış, gece, YZ, borsa");
        for (int gun = 1; gun <= 60; gun++)
        {
            double nakit = Medyan(Enumerable.Range(0,8).Select(i => para[gun-1,i]));
            if (nakit >= 10000 && hedef == 0) hedef = gun;
            if (gun % 5 != 0) continue;
            var hafta = Enumerable.Range(0,6).Select(i => Enumerable.Range(gun-5,5).Sum(g => gelir[g,i])).ToArray();
            for (int i = 0; i < 6; i++) toplam[i] += hafta[i];
            if (gun > 5) max = Math.Max(max,hafta.Max() / (double)hafta.Sum());
            double elde = Medyan(Enumerable.Range(0,8).Select(i => kasa[gun-1,i]));
            cikti.WriteLine($"{gun} | {elde:F0} | {nakit:F0} | " + string.Join(" ",hafta.Select(x => $"{x/8.0:F0} ({x/(double)hafta.Sum():P1})")));
        }
        foreach (string id in Sira)
        {
            var gunler = bitis.Where(x => x.ContainsKey(id)).Select(x => x[id]).ToArray();
            if (gunler.Length > 0) cikti.WriteLine($"{id} {Medyan(gunler)}. gün ({gunler.Length}/8)");
        }
        cikti.WriteLine($"Hedef {hedef}. gün, paylar " + string.Join(" ",toplam.Select(x => $"{x/(double)toplam.Sum():P2}")));
        var donem = Enumerable.Range(0,6).Select(i => Enumerable.Range(29,16).Sum(g => gelir[g,i])).ToArray();
        double pay = donem[5] / (double)donem.Sum();
        cikti.WriteLine($"30–45 borsa {pay:P2}, en yüksek pay {max:P2}");
        for (int evre = 1; evre <= 4; evre++)
        {
            var gunler = bitis.Select(x => x.Where(t => Arastirmalar.Bul(t.Key).evre == evre)
                .Select(t => t.Value).OrderBy(g => g).Skip(evre == 3 ? 2 : 1).DefaultIfEmpty(96).First()).ToArray();
            cikti.WriteLine($"Evre {evre} medyan {Medyan(gunler)} ({string.Join(",",gunler)})");
            if (kartci)
            {
                if (evre == 4) Assert.All(gunler,g => Assert.True(g >= 45));
            }
            else
            {
                var aralik = evre switch { 1 => (6,9), 2 => (15,20), 3 => (38,50), _ => (55,70) };
                Assert.InRange(Medyan(gunler),aralik.Item1,aralik.Item2);
            }
        }
        Assert.Equal(2,Medyan(bitis.Select(x => x["performans"])));
        if (kartci) Assert.All(bitis,x => Assert.True(x["borsa"] >= 20));
        if (!kartci)
        {
            Assert.InRange(Medyan(bitis.Select(x => x["borsa"])),24,32);
            Assert.InRange(hedef,12,16);
        }
        cikti.WriteLine($"ölçüm lisans payı {lisans/(double)lisansDonemi:P2}");
        Assert.InRange(lisans/(double)lisansDonemi,.05,.12);
        Assert.True(max <= .60);
        Assert.InRange(pay,.05,.15);
    }
}
