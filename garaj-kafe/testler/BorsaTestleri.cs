using System;
using Kafe.Motor;
using Xunit;

public class BorsaTestleri
{
    readonly Oyun o = Oyun.Yeni(1);
    [Fact]
    public void EmirVeKayma()
    {
        var d = o.D;
        d.para = 2000000;
        Assert.False(o.HisseAl("KRTL",1).ok);
        d.dakika = 600;
        Assert.False(o.HisseAl("KRTL",int.MaxValue).ok);
        Assert.False(o.HisseSat("KRTL",1).ok);
        Assert.Equal(2000000,d.para);
        Assert.Equal(1004,o.EmirTutari("KRTL",10,true));
        Assert.Equal(996,o.EmirTutari("KRTL",10,false));
        Assert.True(o.EmirTutari("KRTL",10000,true) > 1000 * o.EmirTutari("KRTL",10,true));
        Assert.True(o.EmirTutari("KRTL",10000,false) < 1000 * o.EmirTutari("KRTL",10,false));
        Assert.True(o.HisseAl("KRTL",10).ok);
        Assert.Equal(1000,o.PortfoyDegeri);
        Assert.True(o.HisseSat("KRTL",10).ok);
        Assert.Equal(-8,d.bugun.borsaKari);
        Assert.Equal(1999992,d.para);
        d.dakika = 1080;
        Assert.False(o.HisseAl("KRTL",1).ok);
    }

    [Fact]
    public void KismiSatisVeButce()
    {
        o.D.dakika = 700;
        o.D.para = 20000;
        var h = o.HisseBul("NETB");
        Assert.True(o.HisseAl(h.kod,17).ok);
        h.fiyat = 103.52f;
        Assert.True(o.HisseAl(h.kod,8).ok);
        Assert.True(o.HisseSat(h.kod,7).ok);
        h.fiyat = 92;
        Assert.True(o.HisseSat(h.kod,18).ok);
        Assert.Equal(0,h.ortalamaMaliyet);
        Assert.Equal(o.D.para - 20000,o.D.bugun.borsaKari);
        int once = o.D.para;
        Assert.True(o.BotButcesi(9000).ok);
        Assert.False(o.BotButcesi(-1).ok);
        Assert.False(o.BotZararSiniri(float.NaN).ok);
        Assert.True(o.BotButcesi(5000).ok);
        Assert.Equal(once,o.BotDegeri + o.D.para);
        Assert.True(o.BotButcesi(0).ok);
        Assert.Equal(once,o.D.para);
    }

    [Fact]
    public void AyniTohumSinirVeDonem()
    {
        var b = Oyun.Yeni(1);
        for (int i = 1; i <= 100; i++)
        {
            foreach (var oyun in new[] { o,b })
            {
                oyun.D.gun = i;
                if (i > 1) oyun.BorsaGunBasi();
                for (oyun.D.dakika = 600; oyun.D.dakika <= 1080; oyun.D.dakika += 15)
                    oyun.BorsaAdim(false);
                oyun.BorsaGunSonu();
            }
            foreach (var h in o.D.borsa.hisseler)
            {
                Assert.Equal(h.gunIci,b.HisseBul(h.kod).gunIci);
                Assert.Equal(33,h.gunIci.Count);
                Assert.InRange(h.donemSonu - i,1,8);
                Assert.All(h.gunIci,x => Assert.InRange(x,h.acilis * .9f,h.acilis * 1.1f));
                Assert.Equal(Math.Min(i,90),h.kapanislar.Count);
            }
        }
        Assert.Equal(100,o.Vaka(VakaTuru.Haber));
        Assert.Equal(16500,o.Vaka(VakaTuru.FiyatKaydi));
        o.HisseBul("KRTL").fiyat = 300;
        o.HisseBul("VOLT").fiyat = 10;
        Assert.Equal(1.2f,o.DonanimFiyatCarpani);
        Assert.Equal(.8f,o.ElektrikFiyatCarpani);
    }

    [Fact]
    public void BotEmriVeZararSiniri()
    {
        using var veri = new BorsaOlcum.PiyasaVerisi();
        var d = o.D;
        d.parcalar.Add(new Parca { id = 1 });
        d.yz.kisiselKartParcaId = 1;
        d.para = 10000;
        var a = o.ArastirmaDurumuBul("borsa");
        a.bitti = true;
        a.gercekIsabet = .58f;
        Assert.True(o.YetkiAyarla(a.id,Yetki.BanaSor).ok);
        Assert.True(o.BotButcesi(10000).ok);
        o.Ilerle(120);
        var emir = Assert.Single(d.yz.oneriler);
        Assert.Equal(10000,o.BotDegeri);
        Assert.True(o.OneriCevapla(emir.id,true).ok);
        var h = o.HisseBul(emir.ek);
        Assert.Equal(10000 - o.EmirTutari(h.kod,h.botAdet,true),d.borsa.botNakit);
        o.YetkiAyarla(a.id,Yetki.KendinYap);
        Assert.True(o.BotZararSiniri(.02f).ok);
        h.fiyat = h.acilis * .9f;
        o.Ilerle(15);
        Assert.True(d.borsa.botDurdu);
        Assert.Equal(0,h.botAdet);
        Assert.Equal(o.BotDegeri - 10000,d.bugun.borsaKari);
        Assert.Equal(d.bugun.borsaKari,d.borsa.botToplamKar);
        Assert.True(o.BotButcesi(0).ok);
        Assert.Equal(10000 + d.bugun.borsaKari,d.para);
    }
}
