using System;
using System.Linq;
using Kafe.Motor;
using Xunit;
using Xunit.Abstractions;
using static IsletmeBot;

public class DengeTestleri
{
    readonly ITestOutputHelper cikti;
    public DengeTestleri(ITestOutputHelper cikti) => this.cikti = cikti;

    [Theory]
    [InlineData(1)]
    [InlineData(3)]
    public void FiyatVeDonanim(int adet)
    {
        double Olc(int kademe,bool fiyat,bool net)
        {
            int toplam = 0, dogru = 0, alarm = 0;
            for (uint i=1;i<=8;i++)
            {
                var o = Oyun.Yeni(i);
                var d = o.D;
                d.para = 50000;
                for (int j=0;j<adet;j++) Kur(o,kademe);
                var a = o.ArastirmaDurumuBul("ariza");
                a.bitti = true;
                a.gercekIsabet = .74f;
                Yap(o.YetkiAyarla(a.id,Yetki.Oner));
                if (fiyat)
                {
                    var f = o.ArastirmaDurumuBul("fiyat");
                    f.bitti = true;
                    f.gercekIsabet = .80f;
                    Yap(o.YetkiAyarla(f.id,Yetki.KendinYap));
                }
                int sermaye = d.bugun.parcaGideri;
                for (int gun=0;gun<20;gun++)
                {
                    while (d.dakika < 1320)
                    {
                        var p = d.pcler.FirstOrDefault(x=>x.ariza!=ArizaTuru.Yok);
                        if (p != null && d.dakika < 1150) Servis(o,p);
                        var m = d.musteriler.FirstOrDefault(x=>x.durum==MusteriDurumu.Kapida);
                        var masa = d.masalar.FirstOrDefault(t=>t.musteriId==0 && o.PcBul(t.pcId).ariza==ArizaTuru.Yok);
                        if (m != null && masa != null) Yap(o.MusteriOturt(m.id,masa.id));
                        o.Ilerle(5);
                    }
                    Yap(o.Uyu());
                    var g = d.sabah.dun;
                    toplam += net ? g.Net + (gun == 0 ? sermaye : 0) : g.kafeGeliri;
                    o.OlaylariAl();
                }
                dogru += a.dogru;
                alarm += a.toplam;
            }
            cikti.WriteLine($"ölçüm {adet} masa, kademe {kademe}, fiyat {fiyat}, net {net}: {toplam/160.0:F1} TL, alarm {dogru}/{alarm}");
            Assert.True(alarm > 0 && dogru*2 >= alarm);
            return toplam/160.0;
        }
        double fark = Olc(1,true,false)/Olc(1,false,false)-1;
        cikti.WriteLine($"ölçüm {adet} masa fiyat kazancı {fark:P2}");
        if (adet == 1)
        {
            double taban = Olc(1,false,true);
            foreach (int k in new[] {2,3})
            {
                int Maliyet(int n) => Sepet(10,n).Sum(x=>Katalog.Bul(x).fiyat);
                double gun = (Maliyet(k)-Maliyet(1))/(Olc(k,false,true)-taban);
                cikti.WriteLine($"ölçüm kademe {k} amortisman {gun:F2} gün");
                Assert.InRange(gun,8,14);
            }
        }
        Assert.InRange(fark,.06,.15);
    }
}
