using System;
using System.Linq;
using Kafe.Motor;
using Xunit;
using static IsletmeBot;

public class DenetimTestleri
{
    readonly Oyun o = Oyun.Yeni(1);
    Durum D => o.D;
    Bilgisayar ServiseAl()
    {
        var t = D.isler.First(x => x.tur == IsTuru.Tamir);
        t.gercekAriza = ArizaTuru.Disk;
        Yap(o.IsKabul(t.id));
        return o.PcBul(t.pcId);
    }

    [Fact] public void K1()
    {
        var pc = ServiseAl();
        Yap(o.Teshis(pc.id));
        int id = pc.parcaIdler[4];
        Yap(o.ParcaCikar(pc.id,ParcaTuru.Bellek));
        Assert.Empty(o.Depo());
        Assert.Equal(id,Assert.Single(o.TakilabilirParcalar(ParcaTuru.Bellek)).id);
        Yap(o.ParcaTak(pc.id,id));
    }

    [Theory]
    [InlineData(480,false)]
    [InlineData(1440,false)]
    [InlineData(480,true)]
    public void K2P1K9(int bas, bool park)
    {
        if (park) Yap(o.BotButcesi(3000));
        else D.para = 0;
        D.dakika = bas;
        for (int i=0;i<5;i++)
        {
            foreach (var t in D.isler.Where(x=>x.durum==IsDurumu.Teklif)) Yap(o.IsReddet(t.id));
            o.Ilerle(30);
        }
        Assert.Equal(park || bas == 1440 ? 1 : 3,D.isler.Count(t=>t.gercekAriza==ArizaTuru.Yazilim));
    }

    [Fact] public void K3()
    {
        Al(o,new[]{"Kasa1"});
        Yap(o.YeniPcBaslat(o.Depo().Single().id));
        Yap(o.PcTasi(o.TezgahtakiPc.id,PcYeri.Raf,0));
        D.para = 510;
        Assert.Contains("yazılım",o.SiradakiAdim);
    }

    [Fact] public void K4P10()
    {
        var pc = Kur(o);
        for (int i=0;i<24;i++) Yap(o.PcTestEt(pc.id));
        Assert.Equal(1,o.Vaka(VakaTuru.PcTesti));
        D.gun++;
        Yap(o.PcTestEt(pc.id));
        Assert.Equal(2,o.Vaka(VakaTuru.PcTesti));
    }

    [Fact] public void ArayuzK7() => Assert.Equal("Önce teşhis yap.",o.PcTestEt(ServiseAl().id).neden);

    [Fact] public void K7()
    {
        var pc = Kur(o);
        pc.ariza = ArizaTuru.Yazilim;
        o.ArastirmaDurumuBul("uzaktan").bitti = true;
        Yap(o.ModulTak(pc.id,"uzaktan"));
        Yap(o.YetkiAyarla("uzaktan",Yetki.KendinYap));
        float once = D.dakika;
        o.Ilerle(5);
        Assert.Equal(once+5,D.dakika);
        Assert.Equal(ArizaTuru.Yok,pc.ariza);
    }

    [Fact] public void K8()
    {
        D.para = 9000;
        Kur(o);
        Al(o,Sepet(8).Concat(new[]{"Disk1"}).ToArray());
        var p = o.Depo(ParcaTuru.Disk).First();
        p.kusur = KusurTuru.Bozuk;
        p.kusurBiliniyor = true;
        Yap(o.KalipliTopla(D.kaliplar[0]));
        Assert.NotEqual(p.id,o.TezgahtakiPc.parcaIdler[6]);
    }

    [Fact] public void K10()
    {
        Al(o,new[]{"Disk1"});
        var p = o.Depo().Single();
        p.kusur = KusurTuru.Bozuk;
        Assert.Equal(97,o.ParcaSatisDegeri(p.id));
        int para = D.para;
        Yap(o.ParcaSat(p.id));
        Assert.Equal(22,D.para-para);
    }

    [Fact] public void K11()
    {
        var pc = ServiseAl();
        Yap(o.Teshis(pc.id));
        Yap(o.ParcaCikar(pc.id,ParcaTuru.Disk));
        Al(o,new[]{"Disk1"});
        var p = o.Depo().Single();
        p.kusur = KusurTuru.Kararsiz;
        Yap(o.ParcaTak(pc.id,p.id));
        Assert.True(o.Olc(pc.id).calisir);
        Assert.False(p.kusurBiliniyor);
    }

    [Fact] public void P2()
    {
        var pc = Kur(o);
        Yap(o.UcretAyarla(30));
        o.Ilerle(15);
        var m = D.musteriler.First();
        Yap(o.UcretAyarla(120));
        Yap(o.MusteriOturt(m.id,pc.masaId));
        o.Ilerle(m.istenenDakika);
        Assert.Equal((int)(m.istenenDakika/2),D.bugun.kafeGeliri);
    }

    [Fact] public void P5()
    {
        float Egit(EgitimAyari ayar)
        {
            var oyun = Oyun.Yeni(1);
            oyun.VakaEkle(VakaTuru.PcTesti,3);
            Yap(oyun.EgitimBaslat("performans",ayar,25));
            var e = oyun.D.yz.egitim;
            e.yapilanKS = e.gerekenKS * .88f;
            Yap(oyun.ErkenBitir());
            return oyun.ArastirmaDurumuBul("performans").gercekIsabet;
        }
        Assert.True(Egit(EgitimAyari.Temkinli) > Egit(EgitimAyari.Dengeli));
        Assert.True(Egit(EgitimAyari.Cesur) < Egit(EgitimAyari.Dengeli));
    }

    [Fact] public void P7()
    {
        var a = o.ArastirmaDurumuBul("talep");
        a.bitti = true;
        a.gercekIsabet = .8f;
        Yap(o.YetkiAyarla(a.id,Yetki.Oner));
        o.Ilerle(720);
        Yap(o.YetkiAyarla(a.id,Yetki.Kapali));
        Yap(o.Uyu());
        Assert.Equal(.794f,a.gercekIsabet,4);
        o.Ilerle(720);
        Yap(o.Uyu());
        Assert.Equal(.794f,a.gercekIsabet,4);
    }

    [Fact] public void ArayuzK3()
    {
        Al(o,Sepet(8));
        var pc = Topla(o);
        var p = o.ParcaBul(pc.parcaIdler[6]);
        p.kusur = KusurTuru.Bozuk;
        Assert.Contains("sök",o.SiradakiAdim);
        Yap(o.ParcaCikar(pc.id,ParcaTuru.Disk));
        Assert.Contains("sipariş",o.SiradakiAdim);
    }

    [Fact] public void ArayuzK12()
    {
        Al(o,new[]{"EkranKarti2"});
        Yap(o.KisiselKartTak(o.Depo().Single().id));
        var a = o.ArastirmaDurumuBul("borsa");
        a.bitti = true;
        a.gercekIsabet = .58f;
        Yap(o.YetkiAyarla(a.id,Yetki.KendinYap));
        Yap(o.BotButcesi(2000));
        o.OlaylariAl();
        o.Ilerle(580);
        var olaylar = o.OlaylariAl();
        Assert.DoesNotContain(olaylar,x=>x.tur==OlayTuru.Para);
        Assert.Contains(olaylar,x=>x.tur==OlayTuru.Bilgi && x.metin.Contains("Bot") && x.metin.Contains("TL"));
    }

    [Fact] public void E7()
    {
        var h = o.HisseBul("KRTL");
        h.kapanislar.AddRange(Enumerable.Repeat(200f,25));
        h.fiyat = 210;
        Assert.Equal(1.05f,o.DonanimFiyatCarpani,4);
    }

    [Fact] public void E8()
    {
        Al(o,new[]{"EkranKarti2"});
        var id = o.Depo().Single().id;
        Yap(o.KisiselKartTak(id));
        Yap(o.KisiselKartCikar());
        Assert.Equal(id,o.Depo().Single().id);
        Assert.Equal(.6f,o.Kapasite(false).toplam);
        Yap(o.KisiselKartTak(id));
        D.para = 0;
        D.borc = 6000;
        D.sinirAsimGunu = 1;
        D.dakika = 1200;
        Yap(o.Uyu());
        Assert.Null(o.ParcaBul(id));
        Assert.Equal(0,D.yz.kisiselKartParcaId);
    }
}
