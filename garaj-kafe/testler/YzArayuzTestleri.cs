using System.Linq;
using Kafe.Motor;
using Xunit;
using static IsletmeBot;

public class YzArayuzTestleri
{
    readonly Oyun o = Oyun.Yeni(1);

    [Fact]
    public void GizliKusur()
    {
        Al(o,new[]{"Disk1","Disk1"});
        var p = o.Depo().Last();
        int fiyat = o.ParcaSatisDegeri(p.id);
        p.kusur = KusurTuru.Kararsiz;
        Assert.Equal(fiyat,o.ParcaSatisDegeri(p.id));
        p.kusurBiliniyor = true;
        Assert.True(o.ParcaSatisDegeri(p.id) < fiyat);
    }

    [Fact]
    public void BotTasfiye()
    {
        var h = o.HisseBul("KRTL");
        Yap(o.BotButcesi(1000));
        o.D.borsa.botNakit = 100;
        h.botAdet = 9;
        h.botMaliyet = 100;
        int once = o.D.para;
        Assert.Contains("10.00",o.BotButcesi(0).neden);
        Assert.Equal(9,h.botAdet);
        o.Ilerle(120);
        int tutar = o.EmirTutari(h.kod,9,false);
        Yap(o.BotButcesi(0));
        Assert.Equal(once+100+tutar,o.D.para);
        Assert.Equal(tutar-900,o.D.bugun.borsaKari);
        Assert.Equal(0,o.BotDegeri);
        Assert.Equal(0,h.botAdet);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void OturumMetinVeSure(bool metin)
    {
        var pc = Kur(o);
        var m = o.D.masalar.Single();
        pc.masaId = m.id = o.YeniId();
        o.ArastirmaDurumuBul("oturum").bitti = true;
        Yap(o.ModulTak(pc.id,"oturum"));
        Yap(o.YetkiAyarla("oturum",Yetki.BanaSor));
        o.D.musteriler.Add(new Musteri { id = o.YeniId(), sabir = 40, istenenDakika = 60 });
        o.Ilerle(5);
        var oner = Assert.Single(o.D.yz.oneriler);
        if (metin) Assert.Contains("1 numaralı",oner.metin);
        else Assert.Equal(o.D.dakika + o.MusteriBul(oner.hedefId).sabir,oner.sonDakika);
        o.Ilerle(20);
        Yap(o.OneriCevapla(oner.id,true));
        Assert.Equal(oner.hedefId,m.musteriId);
    }

    [Fact]
    public void EmirOmru()
    {
        using var veri = new BorsaOlcum.PiyasaVerisi();
        o.D.parcalar.Add(new Parca { id = 51 });
        o.D.yz.kisiselKartParcaId = 51;
        var a = o.ArastirmaDurumuBul("borsa");
        a.bitti = true;
        a.gercekIsabet = .58f;
        Yap(o.YetkiAyarla(a.id,Yetki.BanaSor));
        Yap(o.BotButcesi(3000));
        o.Ilerle(120);
        var emir = Assert.Single(o.D.yz.oneriler);
        Assert.Equal(660,emir.sonDakika);
        o.Ilerle(45);
        int tutar = o.EmirTutari(emir.ek,(int)emir.deger,true);
        Yap(o.OneriCevapla(emir.id,true));
        Assert.Equal(3000-tutar,o.D.borsa.botNakit);
        o.Ilerle(195);
        var sat = o.D.yz.oneriler.Single(x => x.deger < 0);
        Assert.Equal(900,sat.sonDakika);
        Yap(o.OneriCevapla(sat.id,false));
        Yap(o.YetkiAyarla(a.id,Yetki.Kapali));
        Yap(o.BotButcesi(0));
        Assert.Equal(0,o.BotDegeri);
    }

    [Fact]
    public void ArastirmaKosullari()
    {
        foreach (var t in Arastirmalar.Hepsi)
        {
            Assert.False(o.ArastirmaSarti(t.id,out int varOlan,out int gereken));
            Assert.Equal(t.enAzVaka,gereken);
            Assert.Equal(t.id == "dagitik" ? 1 : 0,varOlan);
        }
        Assert.False(o.ArastirmaSarti("yok",out _,out _));
        o.VakaEkle(VakaTuru.FiyatKaydi,60);
        Assert.False(o.ArastirmaSarti("borsa",out int n,out int hedef));
        Assert.Equal((0,10),(n,hedef));
        o.VakaEkle(VakaTuru.Haber,10);
        Assert.True(o.ArastirmaSarti("borsa",out _,out _));
        foreach (var a in o.D.yz.arastirmalar.Take(4)) a.bitti = true;
        Assert.True(o.ArastirmaSarti("sikistirma",out n,out hedef));
        Assert.Equal((4,4),(n,hedef));
        o.D.para = 20000;
        Kur(o); Kur(o); var pc = Kur(o);
        Assert.True(o.ArastirmaSarti("dagitik",out n,out hedef));
        Assert.Equal((4,4),(n,hedef));
        pc.ariza = ArizaTuru.Disk;
        Assert.False(o.ArastirmaSarti("dagitik",out _,out _));
    }

    [Fact]
    public void AyarVeKartSinirlari()
    {
        Assert.Equal((1.3f,.02f),Oyun.AyarEtkisi(EgitimAyari.Temkinli));
        Assert.Equal((1f,.08f),Oyun.AyarEtkisi(EgitimAyari.Dengeli));
        Assert.Equal((.7f,.22f),Oyun.AyarEtkisi(EgitimAyari.Cesur));
        Assert.Equal(1f,Oyun.KayitSureCarpani(0));
        Assert.Equal(1.08f,Oyun.KayitSureCarpani(10));
        Assert.Equal(1.03f,Oyun.KayitSureCarpani(25));
        o.D.para = 10000;
        Al(o,new[]{"EkranKarti5","EkranKarti6"});
        Yap(o.KisiselKartTak(o.Depo().First().id));
        Assert.Contains("16 GB",o.KisiselKartTak(o.Depo().Single().id).neden);
        Assert.Equal(2.4f,o.Kapasite(false).egitim);
    }
}
