using System;
using System.Linq;
using System.Text.Json;
using Kafe.Motor;
using Xunit;
using static IsletmeBot;

public class IsletmeYzTestleri
{
    readonly Oyun o = Oyun.Yeni(48);
    Durum D => o.D;

    ArastirmaDurumu Ac(string id, Bilgisayar pc = null, float isabet = 1)
    {
        var a = o.ArastirmaDurumuBul(id);
        a.bitti = true;
        a.bittigiGun = D.gun;
        a.gercekIsabet = isabet;
        if (pc != null) Yap(o.ModulTak(pc.id,id));
        Yap(o.YetkiAyarla(id,Yetki.KendinYap));
        return a;
    }

    void Uyu()
    {
        o.Ilerle(Oyun.UykuBasi - D.dakika);
        Yap(o.Uyu());
    }

    static void Plan(Bilgisayar pc, ArizaTuru tur, int gun)
    {
        pc.planAriza = tur;
        pc.planArizaGunu = gun;
        pc.planArizaDakika = 510;
    }

    [Fact]
    public void GercekOturumVeFiyat()
    {
        var pc = Kur(o);
        Ac("oturum",pc);
        Ac("fiyat");
        Yap(o.UcretAyarla(75));
        o.Ilerle(20);
        var masa = o.MasaBul(pc.masaId);
        Assert.NotEqual(0,masa.musteriId);
        Assert.Equal(MusteriDurumu.Oturuyor,o.MusteriBul(masa.musteriId).durum);
        Assert.NotEqual(75,D.saatUcreti);
        Assert.Equal(D.saatUcreti,D.yz.oneriler.Single(x => x.arastirmaId == "fiyat").deger);
    }

    [Fact]
    public void UzaktanGercekOnarim()
    {
        var pc = Kur(o);
        var a = Ac("uzaktan",pc);
        Plan(pc,ArizaTuru.Yazilim,2);
        Uyu();
        o.Ilerle(15);
        Yap(o.MusteriOturt(D.musteriler.First(m => m.durum == MusteriDurumu.Kapida).id,pc.masaId));
        o.Ilerle(20);
        Assert.Equal(1,a.dogru);
        Assert.Equal(ArizaTuru.Yok,pc.ariza);
        Assert.Equal(1,o.Vaka(VakaTuru.YazilimArizasi));
        Assert.Equal(1,o.Vaka(VakaTuru.Tamir));
        Assert.True(o.Olc(pc.id).calisir);
    }

    [Fact]
    public void GercekSigortaVeGeceEgitimi()
    {
        var pc = Kur(o);
        Yap(o.EgitimBaslat("performans",EgitimAyari.Temkinli,10));
        var e = D.yz.egitim;
        o.Ilerle(245);
        Assert.True(e.kayitliKS > 0 && e.yapilanKS > e.kayitliKS);
        D.hatWatt = o.ToplamWatt - 1;
        o.Ilerle(1);
        Assert.True(D.sigortaAtik);
        Assert.Equal(e.kayitliKS,e.yapilanKS);
        D.hatWatt = Ayar.Hat;
        Yap(o.SigortaKaldir());
        Yap(o.GeceGoreviAyarla(pc.id,KartGorevi.Egitim));
        o.Ilerle(1440 - D.dakika);
        Uyu();
        Assert.Equal(0,D.sabah.dun.geceGeliri);
        Assert.True(o.ArastirmaDurumuBul("performans").bitti);
    }

    [Theory]
    [InlineData(ArizaTuru.Disk)]
    [InlineData(ArizaTuru.Yazilim)]
    public void OnleyiciBakim(ArizaTuru tur)
    {
        var pc = Kur(o);
        var a = Ac("ariza");
        Plan(pc,tur,3);
        Uyu();
        var tahmin = Assert.Single(D.yz.oneriler);
        Assert.Contains(tur == ArizaTuru.Disk ? "diski" : "yazılımı",tahmin.metin);
        Assert.Contains("Belirti",tahmin.metin);
        if (tur == ArizaTuru.Yazilim) Yap(o.YazilimOnar(pc.id));
        else
        {
            int masa = pc.masaId, eski = pc.parcaIdler[6];
            Al(o,new[]{"Disk1"});
            Yap(o.PcTasi(pc.id,PcYeri.Tezgah,0));
            Yap(o.ParcaCikar(pc.id,ParcaTuru.Disk));
            Yap(o.ParcaTak(pc.id,eski));
            Assert.Equal(tur,pc.planAriza);
            Yap(o.ParcaCikar(pc.id,ParcaTuru.Disk));
            Yap(o.ParcaTak(pc.id,o.Depo(ParcaTuru.Disk).Single(p => p.id != eski).id));
            Yap(o.SistemKur(pc.id));
            Yap(o.PcTasi(pc.id,PcYeri.Masa,masa));
        }
        Assert.Equal(ArizaTuru.Yok,pc.planAriza);
        Assert.Equal(0,o.Vaka(VakaTuru.Tamir));
        Uyu();
        Uyu();
        Assert.True(tahmin.dogruMu);
        Assert.Equal(1,a.dogru);
        Assert.Equal(ArizaTuru.Yok,pc.ariza);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void KacirmaVeYanlisAlarm(bool risk)
    {
        var pc = Kur(o);
        var a = Ac("ariza",null,0);
        if (risk) Plan(pc,ArizaTuru.Bellek,3);
        Yap(o.DukkanAcKapa(false));
        Uyu();
        var tahmin = Assert.Single(D.yz.oneriler);
        if (risk) Assert.Equal(0,tahmin.deger);
        Uyu();
        Uyu();
        Assert.Equal(0,a.dogru);
        Assert.Equal(tahmin.deger > 0 ? 1 : 0,a.toplam);
        if (risk)
        {
            Assert.Equal(4,pc.planArizaGunu);
            Assert.Equal(ArizaTuru.Yok,pc.ariza);
            Yap(o.DukkanAcKapa(true));
            o.Ilerle(15);
            Yap(o.MusteriOturt(D.musteriler.First().id,pc.masaId));
            o.Ilerle(1);
            Assert.Equal(ArizaTuru.Bellek,pc.ariza);
        }
    }

    [Fact]
    public void DokuzTamirVeriyiTamamlar()
    {
        for (int i = 1; i <= 6; i++) o.VakaEkle(VakaTuru.FarkliTamir,cesit:i);
        o.VakaEkle(VakaTuru.Tamir,9);
        Yap(o.EgitimBaslat("ariza",EgitimAyari.Dengeli,0));
        D.yz.egitim.yapilanKS = D.yz.egitim.gerekenKS * .88f;
        Yap(o.ErkenBitir());
        Assert.Equal(.95f,o.ArastirmaDurumuBul("ariza").gercekIsabet,4);
    }

    [Fact]
    public void DogalPlanVeKayitSonrasiAyniAriza()
    {
        var json = new JsonSerializerOptions { IncludeFields = true };
        for (uint seed = 1; seed <= 80; seed++)
        {
            var oyun = Oyun.Yeni(seed);
            var pc = Kur(oyun);
            while (oyun.D.dakika < 1320)
            {
                var m = oyun.D.musteriler.FirstOrDefault(x => x.durum == MusteriDurumu.Kapida);
                if (m != null && oyun.MasaBul(pc.masaId).musteriId == 0) Yap(oyun.MusteriOturt(m.id,pc.masaId));
                oyun.Ilerle(5);
            }
            Yap(oyun.Uyu());
            if (pc.planAriza == ArizaTuru.Yok) continue;
            var tur = pc.planAriza;
            Assert.Equal(oyun.D.gun + 1,pc.planArizaGunu);
            Assert.InRange(pc.planArizaDakika,Oyun.GunBasi,Oyun.UykuBasi);
            var kopya = new Oyun(JsonSerializer.Deserialize<Durum>(JsonSerializer.Serialize(oyun.D,json),json));
            foreach (var g in new[]{oyun,kopya})
            {
                g.Ilerle(720);
                Yap(g.Uyu());
                Assert.Equal(ArizaTuru.Yok,g.PcBul(pc.id).ariza);
                g.Ilerle(720);
                Yap(g.Uyu()); // Gececi vadesi gelmiş planı tetikler.
                Assert.Equal(tur,g.PcBul(pc.id).ariza);
            }
            Assert.Equal(JsonSerializer.Serialize(oyun.D,json),JsonSerializer.Serialize(kopya.D,json));
            return;
        }
        Assert.Fail("80 tohumda plan üretilmedi.");
    }

    [Fact]
    public void RiskVeKayit()
    {
        var pc = Kur(o);
        double risk = o.GunlukArizaRiski(pc,600);
        Assert.InRange(risk,.08,.11);
        pc.calismaSaati = 240;
        Assert.True(o.GunlukArizaRiski(pc,600) > risk);
        var p = o.ParcaBul(pc.parcaIdler[6]);
        p.saglik = .5f;
        double yipranmis = o.GunlukArizaRiski(pc,600);
        Assert.True(yipranmis > risk);
        p.kusur = KusurTuru.Kararsiz;
        double kusurlu = o.GunlukArizaRiski(pc,600);
        Assert.True(kusurlu > 2 * yipranmis);
        var a = o.ArastirmaDurumuBul("kararlilik");
        a.bitti = true;
        a.gercekIsabet = 1;
        Yap(o.ModulTak(pc.id,a.id));
        Assert.True(o.GunlukArizaRiski(pc,600) < kusurlu);
        var json = new JsonSerializerOptions { IncludeFields = true };
        pc.planArizaDakika = 600;
        var kopya = new Oyun(JsonSerializer.Deserialize<Durum>(JsonSerializer.Serialize(D,json),json));
        foreach (var oyun in new[]{o,kopya})
        {
            oyun.Ilerle(750);
            Yap(oyun.Uyu());
        }
        Assert.Equal(JsonSerializer.Serialize(D,json),JsonSerializer.Serialize(kopya.D,json));
    }
}
