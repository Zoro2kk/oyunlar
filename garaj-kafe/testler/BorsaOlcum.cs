using System;
using Kafe.Motor;
using Xunit;
using Xunit.Abstractions;

public class BorsaOlcum
{
    readonly ITestOutputHelper cikti;
    public BorsaOlcum(ITestOutputHelper cikti) => this.cikti = cikti;

    [Fact]
    public void AltmisGun()
    {
        using var veri = new PiyasaVerisi();
        foreach (string strateji in new[] { "Rastgele", "Al-tut", "Ezber", "İyi" })
        {
            double toplam = 0, kotu = 0;
            int zarar = 0, dogru = 0, islem = 0;
            for (uint seed = 1; seed <= 200; seed++)
            {
                var o = Oyun.Yeni(seed);
                var d = o.D;
                d.para = 10000;
                var a = o.ArastirmaDurumuBul("borsa");
                bool bot = strateji == "Ezber" || strateji == "İyi";
                if (bot)
                {
                    a.bitti = true;
                    a.yetki = Yetki.KendinYap;
                    a.gercekIsabet = YzAyar.Isabet(strateji == "İyi" ? .88f : 1, strateji == "İyi" ? 1 : 0,true,false);
                    d.parcalar.Add(new Parca { id = 1, modelId = "kart" });
                    d.yz.kisiselKartParcaId = 1;
                    Assert.True(o.BotButcesi(10000).ok);
                }
                int deger = 10000, bas = deger;
                for (int gun = 1; gun <= 60; gun++)
                {
                    d.gun = gun;
                    if (gun > 1) o.BorsaGunBasi();
                    Hisse h = null;
                    for (d.dakika = 600; d.dakika <= 1080; d.dakika += 15)
                    {
                        o.BorsaAdim(false);
                        if (d.dakika == 600 && strateji == "Al-tut" && gun == 1)
                            foreach (var hisse in d.borsa.hisseler) Assert.True(o.HisseAl(hisse.kod,(int)(1980/hisse.fiyat)).ok);
                        if (strateji == "Rastgele")
                        {
                            if (d.dakika == 600)
                            {
                                h = d.borsa.hisseler[o.RastInt(0,5)];
                                Assert.True(o.HisseAl(h.kod,(int)(d.para * .35 / h.fiyat)).ok);
                            }
                            if (d.dakika == 1065) Assert.True(o.HisseSat(h.kod,h.adet).ok);
                        }
                    }
                    o.BorsaGunSonu();
                    o.OlaylariAl();
                    d.yz.oneriler.Clear();
                    int son = d.para + o.PortfoyDegeri + o.BotDegeri;
                    // İşletme gün kapaması yok, gerçekleşen kâr burada birikimli.
                    if (bot)
                    {
                        Assert.Equal(10000 + d.bugun.borsaKari,son);
                        Assert.Equal(d.bugun.borsaKari,d.borsa.botToplamKar);
                    }
                    double r = (son - deger) / 10000.0;
                    toplam += r;
                    kotu = Math.Min(kotu,r);
                    deger = son;
                    if (gun % 20 == 0) { if (son < bas) zarar++; bas = son; }
                }
                dogru += a.dogru;
                islem += a.toplam;
            }
            double ort = toplam / 12000;
            cikti.WriteLine($"{strateji}: günlük {ort:P3}, en kötü {kotu:P2}, 20 gün zarar {zarar/600.0:P2}, isabet {dogru/(double)Math.Max(1,islem):P2}");
            if (strateji == "İyi")
            {
                Assert.InRange(ort,.005,.007);
                Assert.InRange(zarar / 600.0,.10,.18);
                Assert.InRange(dogru / (double)islem,.53,.58);
                Assert.InRange(kotu,-.041,-.025);
            }
            if (strateji == "Ezber") Assert.InRange(dogru / (double)islem,.48,.51);
            if (strateji == "Rastgele") Assert.InRange(ort,-.005,0);
        }
    }

    public class PiyasaVerisi : IDisposable
    {
        public PiyasaVerisi() => Oyun.KartOku = _ => new ParcaModeli { tur = ParcaTuru.EkranKarti, yzGucu = 2, kartBellegiGB = 12 };
        public void Dispose() => Oyun.KartOku = null;
    }
}
