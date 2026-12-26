using System;
using System.Collections.Generic;
using System.Linq;
using Kafe.Motor;
using Xunit;
using Xunit.Abstractions;
using static IsletmeBot;

public class MusteriTestleri
{
    readonly ITestOutputHelper cikti;
    public MusteriTestleri(ITestOutputHelper cikti) => this.cikti = cikti;

    [Fact]
    public void AdGorunusVeSabir()
    {
        var tipler = new HashSet<(MusteriTipi,int)>();
        var sabirlar = new HashSet<float>();
        for (uint i=1;i<=32;i++)
        {
            var o = Oyun.Yeni(i);
            o.D.para = 12000;
            Yap(o.DukkanAcKapa(false));
            Kur(o); Kur(o); Kur(o);
            Yap(o.DukkanAcKapa(true));
            Yap(o.UcretAyarla(30));
            while (o.D.dakika < 1440)
            {
                o.Ilerle(1);
                var m = o.D.musteriler.FirstOrDefault(x=>x.durum==MusteriDurumu.Kapida);
                if (m==null) continue;
                Assert.InRange(m.sabir,30,60);
                sabirlar.Add(m.sabir);
                int n = m.gorunus;
                Assert.True(n==(int)m.tip || n==5 && m.tip!=MusteriTipi.Emekli);
                Assert.Contains(m.ad,n switch {5=>Metinler.Kadin,4=>Metinler.Emekli,1=>Metinler.Abi,_=>Metinler.Genc});
                tipler.Add((m.tip,n));
                bool Var(int no) => o.D.musteriler.Any(x=>x.durum==MusteriDurumu.Oturuyor && x.gorunus==no);
                if (n!=4 && Var(n)) Assert.True(Var(n==5 ? (int)m.tip : 5));
                var masa = o.D.masalar.FirstOrDefault(x=>x.musteriId==0);
                Yap(masa==null ? o.MusteriGeriCevir(m.id) : o.MusteriOturt(m.id,masa.id));
            }
        }
        Assert.Equal(9,tipler.Count);
        Assert.Equal(Ayar.EnAzSabir,sabirlar.Min());
        Assert.Equal(Ayar.EnCokSabir,sabirlar.Max());
    }

    [Fact]
    public void GarajSayaciRehberVeSabah()
    {
        var o = Oyun.Yeni(45);
        o.D.para = 10000;
        Al(o,Sepet(8));
        var kasa = o.Depo(ParcaTuru.Kasa).Single();
        Yap(o.YeniPcBaslat(kasa.id));
        Assert.Equal("Garaj 1",o.TezgahtakiPc.ad);
        Assert.StartsWith("Anakart: ",o.SiradakiAdim);
        Yap(o.ParcaCikar(o.TezgahtakiPc.id,ParcaTuru.Kasa));
        var alanlar = new System.Text.Json.JsonSerializerOptions {IncludeFields=true};
        string kayit = System.Text.Json.JsonSerializer.Serialize(o.D,alanlar);
        o = new Oyun(System.Text.Json.JsonSerializer.Deserialize<Durum>(kayit,alanlar));
        var pc = Topla(o);
        Assert.Equal("Garaj 2",pc.ad);
        Yap(o.ParcaCikar(pc.id,ParcaTuru.Bellek));
        Assert.Equal("Bellek: Akıldaş Cep parçasını tak.",o.SiradakiAdim);
        o.Ilerle(1200-o.D.dakika);
        Yap(o.Uyu());
        Assert.DoesNotContain(o.D.sabah.satirlar,x=>x.Contains("günlük net"));
    }

    [Fact]
    public void DoluykenBekleme()
    {
        var o = Oyun.Yeni(48);
        var pc = Kur(o);
        o.Ilerle(15);
        Yap(o.MusteriOturt(o.D.musteriler.First().id,pc.masaId));
        var m = new Musteri {id=o.YeniId(),sabir=1};
        o.D.musteriler.Add(m);
        float once = o.D.itibar;
        o.Ilerle(1);
        Assert.Equal(MusteriDurumu.Cikiyor,m.durum);
        Assert.InRange(once-o.D.itibar,.0001f,.001f);
    }

    [Fact]
    public void DoluSalonaYariTalep()
    {
        int Gelis(bool dolu)
        {
            var o=Oyun.Yeni(5);
            var d=o.D;
            var pc=Kur(o);
            if (dolu)
            {
                var m=new Musteri {id=o.YeniId(),istenenDakika=30000,enAzFps=40};
                d.musteriler.Add(m);
                Yap(o.MusteriOturt(m.id,pc.masaId));
            }
            int adet=0;
            // Aynı saat ve tohumda birer dakikalık bağımsız talep denemeleri.
            for (uint i=1;i<=20000;i++)
            {
                d.dakika=550;
                d.tohum=i;
                o.Ilerle(1);
                adet+=d.musteriler.RemoveAll(m=>m.durum==MusteriDurumu.Kapida);
            }
            return adet;
        }
        int bos=Gelis(false), dolu=Gelis(true);
        cikti.WriteLine($"Geliş sayısı boş {bos}, dolu {dolu}");
        Assert.InRange(dolu/(double)bos,.43,.57);
    }

    [Fact]
    public void TezgahtaOtomatikOturum()
    {
        int Kacan(bool otomatik)
        {
            int kayip=0;
            for (uint i=1;i<=8;i++)
            {
                var o=Oyun.Yeni(i);
                var d=o.D;
                d.para=15000;
                var a=o.ArastirmaDurumuBul("oturum");
                a.bitti=true;
                a.gercekIsabet=.8f;
                for (int j=0;j<3;j++) Yap(o.ModulTak(Kur(o).id,a.id));
                if (otomatik) Yap(o.YetkiAyarla(a.id,Yetki.KendinYap));
                for (int gun=0;gun<10;gun++)
                {
                    while (d.dakika<1320)
                    {
                        var pc=d.pcler.FirstOrDefault(x=>x.ariza!=ArizaTuru.Yok);
                        if (pc!=null && d.dakika<1150) Servis(o,pc);
                        var m=d.musteriler.FirstOrDefault(x=>x.durum==MusteriDurumu.Kapida);
                        var masa=d.masalar.FirstOrDefault(x=>x.musteriId==0 && o.PcBul(x.pcId).ariza==ArizaTuru.Yok);
                        if (m!=null && masa!=null) Yap(o.MusteriOturt(m.id,masa.id));
                        // Oyuncu tezgâhtan yaklaşık 34 gerçek saniyede bir başını kaldırıyor.
                        o.Ilerle(45);
                    }
                    Yap(o.Uyu());
                    kayip+=d.sabah.dun.kaybedilen;
                    o.OlaylariAl();
                }
            }
            return kayip;
        }
        int elle=Kacan(false), yz=Kacan(true);
        cikti.WriteLine($"Tezgâhta kaçan müşteri elle {elle}, otomatik {yz}, düşüş {1-yz/(double)elle:P2}");
        Assert.True(yz<elle*.75);
    }
}
