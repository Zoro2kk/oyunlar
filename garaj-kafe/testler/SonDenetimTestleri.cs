using System;
using System.Linq;
using System.Text.Json;
using Kafe.Motor;
using Xunit;
using static IsletmeBot;

public class SonDenetimTestleri
{
    static Oyun Yukle(Oyun o)
    {
        var ayar = new JsonSerializerOptions { IncludeFields = true };
        return new Oyun(JsonSerializer.Deserialize<Durum>(JsonSerializer.Serialize(o.D,ayar),ayar));
    }

    [Fact]
    public void Motor0DoluMasaGeceyeAyrilir()
    {
        var o = Oyun.Yeni(18);
        o.D.para = 10000;
        var pc = Kur(o,3);
        Yap(o.GeceGoreviAyarla(pc.id,KartGorevi.Egitim));
        o.Ilerle(15);
        Yap(o.MusteriOturt(o.D.musteriler.Single().id,pc.masaId));
        foreach (var id in new[]{"performans","ariza"}) o.ArastirmaDurumuBul(id).bitti=true;
        o.VakaEkle(VakaTuru.YazilimArizasi,6);
        Assert.Equal(6,o.Kapasite(false).enBuyukBellekGB);
        Assert.Equal(8,o.Kapasite(true).enBuyukBellekGB);
        Yap(o.EgitimBaslat("uzaktan",EgitimAyari.Dengeli,10));
        o.Ilerle(1200-o.D.dakika);
        Assert.Equal(0,o.D.yz.egitim.yapilanKS);
        Yap(o.Uyu());
        Assert.True(o.D.yz.egitim.yapilanKS>0);
    }

    [Fact]
    public void Motor1TeshisVeBasarisizTest()
    {
        var o=Oyun.Yeni(7);
        var p=Kur(o);
        p.ariza=ArizaTuru.Disk;
        var disk=o.ParcaBul(p.parcaIdler[6]);
        disk.kusur=KusurTuru.Bozuk;
        disk.kusurBiliniyor=false;
        Assert.Equal("Önce teşhis yap.",o.PcTestEt(p.id).neden);
        Assert.False(disk.kusurBiliniyor);
        Yap(o.Teshis(p.id));
        o.OlaylariAl();
        Yap(o.PcTestEt(p.id));
        Assert.StartsWith("Test başarısız",Assert.Single(o.OlaylariAl()).metin);
        p.ariza=ArizaTuru.Yok;
        disk.kusurBiliniyor=false;
        Yap(o.PcTestEt(p.id));
        Assert.True(disk.kusurBiliniyor);
        Assert.DoesNotContain("FPS",Assert.Single(o.OlaylariAl()).metin);
    }

    [Fact]
    public void Motor2Ve3DagitikYukVeSigorta()
    {
        var o=Oyun.Yeni(8);
        var p=Kur(o);
        Yap(o.PcTasi(p.id,PcYeri.Raf,0));
        int bos=o.ToplamWatt;
        o.ArastirmaDurumuBul("dagitik").bitti=true;
        Yap(o.ModulTak(p.id,"dagitik"));
        Yap(o.YetkiAyarla("dagitik",Yetki.KendinYap));
        Assert.Equal(bos+o.Olc(p.id).watt,o.ToplamWatt);
        o.D.hatWatt=bos;
        o.Ilerle(1);
        Assert.True(o.D.sigortaAtik);
        Assert.Contains("dağıtık",o.SiradakiAdim);
        Assert.Equal("Önce sigortayı kaldır.",o.EgitimBaslatilabilir("performans").neden);
        Yap(o.YetkiAyarla("dagitik",Yetki.Kapali));
        Assert.Equal("Önce sigortayı kaldır.",o.YetkiAyarla("dagitik",Yetki.Oner).neden);
        Yap(o.SigortaKaldir());
        Assert.Equal(bos,o.ToplamWatt);
    }

    [Fact]
    public void Ilk0EksikTurlerVeKargo()
    {
        var o=Oyun.Yeni(1);
        Al(o,Sepet().Skip(1).ToArray());
        o.D.para=210;
        Assert.Contains("1 parçayı sipariş et: Kasa.",o.SiradakiAdim);
        o.D.para--;
        Assert.Contains("yazılım",o.SiradakiAdim);
        o.D.para=900;
        Yap(o.ParcaSat(o.Depo(ParcaTuru.KlavyeFare).Single().id));
        Assert.Contains("2 parçayı sipariş et: Kasa, Klavye-fare.",o.SiradakiAdim);
    }

    [Fact]
    public void Ilk1ArizaliRafVeIlk5Yazilim()
    {
        var o=Oyun.Yeni(5);
        Kur(o);
        Yap(o.DukkanAcKapa(false));
        o.Ilerle(900-o.D.dakika);
        var t=o.D.isler.Single(x=>x.tur==IsTuru.Tamir && x.gercekAriza!=ArizaTuru.Yazilim);
        t.gercekAriza=ArizaTuru.EkranKarti;
        Yap(o.IsKabul(t.id));
        Yap(o.Teshis(t.pcId));
        Yap(o.ParcaCikar(t.pcId,ParcaTuru.EkranKarti));
        o.D.para=0;
        Assert.Contains("rafa taşı",o.SiradakiAdim);
        Yap(o.PcTasi(t.pcId,PcYeri.Raf,0));
        var y=o.D.isler.First(x=>x.gercekAriza==ArizaTuru.Yazilim);
        Assert.Contains(y.musteriAd,o.SiradakiAdim);
        Assert.Contains(y.ucret+" TL",o.SiradakiAdim);
        Yap(o.IsKabul(y.id));
        Assert.Contains("teşhis",o.SiradakiAdim);
    }

    [Fact]
    public void Ilk2EkipmanVeKrediSiniri()
    {
        var o=Oyun.Yeni(2);
        Al(o,Sepet(8));
        var pc=Topla(o);
        o.D.para=329;
        o.D.borc=Ayar.Limit;
        Assert.Contains("rafa taşı",o.SiradakiAdim);
        Yap(o.PcTasi(pc.id,PcYeri.Raf,0));
        Assert.Contains("yazılım",o.SiradakiAdim);
        Yap(o.IsReddet(o.D.isler.First().id));
        Assert.DoesNotContain("borç",o.SiradakiAdim);
        Assert.DoesNotContain("tezgâh",o.SiradakiAdim);
        o.D.para++;
        Assert.Contains("tezgâha",o.SiradakiAdim);
    }

    [Fact]
    public void Ilk4SokulenKartYazilimdanOnce()
    {
        var o=Oyun.Yeni(3);
        var t=o.D.isler.First();
        Yap(o.IsKabul(t.id));
        int kart=o.PcBul(t.pcId).parcaIdler[5];
        Yap(o.ParcaCikar(t.pcId,ParcaTuru.EkranKarti));
        Yap(o.Teshis(t.pcId));
        Assert.Equal("Önce sökülen parçayı geri tak.",o.YazilimOnar(t.pcId).neden);
        Assert.StartsWith("Ekran kartı:",o.SiradakiAdim);
        Yap(o.ParcaTak(t.pcId,kart));
        Assert.Contains("Yazılım onarımını",o.SiradakiAdim);
        Yap(o.YazilimOnar(t.pcId));
        Yap(o.IsTeslim(t.id,t.pcId));
    }

    [Fact]
    public void Ilk6SuresiDolanIsler()
    {
        var o=Oyun.Yeni(8);
        foreach (var t in o.D.isler) Yap(o.IsKabul(t.id));
        var tamir=o.D.isler.First();
        var satis=o.D.isler.Last();
        for(int i=0;i<2;i++) { o.Ilerle(720); Yap(o.Uyu()); }
        Assert.Null(o.PcBul(tamir.pcId));
        Assert.Contains(o.D.sabah.satirlar,x=>x.Contains(tamir.musteriAd) && x.Contains("geri aldı"));
        Assert.Contains(o.D.sabah.satirlar,x=>x.Contains(satis.musteriAd) && x.Contains("iptal"));
    }

    [Fact]
    public void Ilk7TeklifYok()
    {
        var o=Oyun.Yeni(9);
        Kur(o);
        Yap(o.EgitimBaslat("performans",EgitimAyari.Dengeli,10));
        foreach(var t in o.D.isler) Yap(o.IsReddet(t.id));
        Assert.Equal("Kapıyı takip et.",o.SiradakiAdim);
    }

    [Theory]
    [InlineData(1210,false)]
    [InlineData(1330,true)]
    [InlineData(1330,false)]
    public void Ilk8YoldakiKargo(int dakika,bool uyu)
    {
        var o=Oyun.Yeni(8);
        Al(o,new[]{"Kasa1"});
        Yap(o.YeniPcBaslat(o.Depo().Single().id));
        o.Ilerle(dakika-o.D.dakika);
        Yap(o.SiparisVer(new[]{"Disk1"},false));
        if (dakika==1330 && !uyu) Yap(o.SiparisVer(new[]{"Anakart1"},true));
        Assert.Equal(uyu,o.SiradakiAdim.Contains("uyu"));
    }

    [Fact]
    public void GunIciTeklifKayitVeKademe()
    {
        var kademeler=new System.Collections.Generic.HashSet<int>();
        var saatler=new System.Collections.Generic.HashSet<int>();
        for(uint seed=1;seed<=12;seed++)
        {
            var o=Oyun.Yeni(seed);
            for(int gun=1;gun<=5;gun++)
            {
                Assert.Equal(2,o.D.isler.Count);
                var s=o.D.isler.Single(t=>t.tur==IsTuru.Satis);
                Assert.Equal(ArizaTuru.Yazilim,o.D.isler.Single(t=>t.tur==IsTuru.Tamir).gercekAriza);
                if(gun<=3) Assert.Equal(60,s.enAzFps);
                else kademeler.Add(s.enAzFps);
                int dk=o.D.bugun.donanimTeklifDakika;
                Assert.InRange(dk,690,900);
                saatler.Add(dk);
                var kopya=Yukle(o);
                o.Ilerle(dk-481);
                Assert.Equal(2,o.D.isler.Count);
                o.Ilerle(1);
                Assert.Equal(3,o.D.isler.Count);
                kopya.Ilerle(720);
                o.Ilerle(1200-dk);
                Assert.Equal(3,kopya.D.isler.Count);
                Assert.Equal(o.D.tohum,kopya.D.tohum);
                Assert.Equal(o.D.isler.Last().metin,kopya.D.isler.Last().metin);
                Assert.True((int)o.D.isler.Last().gercekAriza>=2);
                o=Yukle(o);
                o.Ilerle(30);
                Assert.Equal(3,o.D.isler.Count);
                Yap(o.Uyu());
            }
        }
        Assert.Equal(3,kademeler.Count);
        Assert.True(saatler.Count>10);
    }
}
