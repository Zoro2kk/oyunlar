using System;
using System.Collections.Generic;
using System.Linq;
using Kafe.Motor;
using Xunit;
using Xunit.Abstractions;

public class IsletmeBot
{
    readonly ITestOutputHelper cikti;
    public IsletmeBot(ITestOutputHelper cikti) { this.cikti = cikti; }

    internal static void Yap(Sonuc s) => Assert.True(s.ok,s.neden);
    internal static string[] Sepet(int adet = 10, int kademe = 1) =>
        Enumerable.Range(0,adet).Select(i => Katalog.Parcalar.First(m => (int)m.tur == i && m.kademe == (i < 8 ? kademe : 1)).id).ToArray();

    internal static void Al(Oyun o, string[] sepet)
    {
        Yap(o.SiparisVer(sepet,false));
        var s = o.D.siparisler.Last();
        o.Ilerle(s.varisDakika-o.D.dakika);
        Yap(o.KargoAc(s.id));
    }
    internal static Bilgisayar Topla(Oyun o)
    {
        var kalip = o.D.kaliplar.FirstOrDefault(k => k.Split('|').All(id => o.Depo().Any(p => p.modelId == id)));
        if (kalip != null) Yap(o.KalipliTopla(kalip));
        else
        {
            Yap(o.YeniPcBaslat(o.Depo(ParcaTuru.Kasa).First().id));
            for (int i = 1; i < 8; i++)
                Yap(o.ParcaTak(o.TezgahtakiPc.id,o.Depo((ParcaTuru)i).First().id));
        }
        var pc = o.TezgahtakiPc;
        Yap(o.SistemKur(pc.id));
        Yap(o.PcTestEt(pc.id));
        return pc;
    }
    internal static Bilgisayar Kur(Oyun o, int kademe = 1)
    {
        Al(o,Sepet(o.D.pcler.Count == 0 ? 10 : 11,kademe));
        if (o.Depo(ParcaTuru.MasaSeti).Count > 0) Yap(o.MasaEkle(o.Depo(ParcaTuru.MasaSeti)[0].id));
        var pc = Topla(o);
        Yap(o.PcTasi(pc.id,PcYeri.Masa,o.D.masalar.First(m => m.pcId == 0).id));
        return pc;
    }

    internal static void Servis(Oyun o, Bilgisayar pc)
    {
        if (!pc.arizaBiliniyor) Yap(o.Teshis(pc.id));
        if (pc.ariza == ArizaTuru.Yazilim) { Yap(o.YazilimOnar(pc.id)); return; }
        var tur = pc.ariza == ArizaTuru.Isinma ? ParcaTuru.Sogutucu : Enum.Parse<ParcaTuru>(pc.ariza.ToString());
        var eski = o.ParcaBul(pc.parcaIdler[(int)tur]);
        if (o.D.para < o.GuncelFiyat(eski.modelId)+o.KargoUcreti(false)) return;
        Al(o,new[]{eski.modelId});
        int masa = pc.masaId;
        Yap(o.PcTasi(pc.id,PcYeri.Tezgah,0));
        Yap(o.ParcaCikar(pc.id,tur));
        Yap(o.ParcaTak(pc.id,o.Depo(tur).Last().id));
        Yap(o.ParcaSat(eski.id));
        if (!pc.sistemKurulu) Yap(o.SistemKur(pc.id));
        Yap(o.PcTasi(pc.id,PcYeri.Masa,masa));
    }

    static double Medyan(IEnumerable<int> veri)
    {
        var a = veri.OrderBy(x => x).ToArray();
        return (a[5]+a[6])/2.0;
    }

    [Fact]
    public void YirmiGun()
    {
        var para = new int[20,12];
        var iki = new int[12];
        var uc = new int[12];
        int batis = 0;
        var dolu = new int[4];
        var toplam = new int[4];
        for (int i = 0; i < 12; i++)
        {
            var o = Oyun.Yeni((uint)i+1);
            var d = o.D;
            for (int g = 0; g < 20 && !d.batti; g++)
            {
                o.SabahRaporunuKapat();
                if (g == 0) Kur(o);
                else if (d.masalar.Count < 3 && d.para >= Sepet(11).Sum(o.GuncelFiyat)+o.KargoUcreti(false)+300)
                {
                    Kur(o);
                    if (d.masalar.Count == 2) iki[i] = d.gun;
                    else uc[i] = d.gun;
                }
                var t = d.isler.First(x => x.tur == IsTuru.Tamir && x.durum == IsDurumu.Teklif);
                Yap(o.IsKabul(t.id));
                Yap(o.Teshis(t.pcId));
                Yap(o.YazilimOnar(t.pcId));
                Yap(o.IsTeslim(t.id,t.pcId));
                while (d.dakika < 1320)
                {
                    var pc = d.pcler.FirstOrDefault(x => x.ariza != ArizaTuru.Yok);
                    if (pc != null) Servis(o,pc);
                    var m = d.musteriler.FirstOrDefault(x => x.durum == MusteriDurumu.Kapida);
                    var masa = d.masalar.FirstOrDefault(x => x.musteriId == 0 && o.PcBul(x.pcId).ariza == ArizaTuru.Yok);
                    if (m != null && masa != null) Yap(o.MusteriOturt(m.id,masa.id));
                    dolu[d.masalar.Count] += d.masalar.Count(x => x.musteriId != 0);
                    toplam[d.masalar.Count] += d.masalar.Count;
                    o.Ilerle(5);
                }
                Yap(o.Uyu());
                para[g,i] = d.para;
                o.OlaylariAl();
            }
            if (d.batti) batis++;
        }
        int hedef = 0;
        for (int g = 0; g < 20; g++)
        {
            double nakit = Medyan(Enumerable.Range(0,12).Select(i => para[g,i]));
            cikti.WriteLine($"Gün {g+1} medyan {nakit} TL");
            if (hedef == 0 && nakit >= 10000) hedef = g+1;
        }
        cikti.WriteLine($"2. PC {Medyan(iki)}, 3. PC {Medyan(uc)}, hedef {hedef}, batış {batis}");
        for (int k = 1; k <= 3; k++) cikti.WriteLine($"{k} PC doluluk %{100.0*dolu[k]/toplam[k]:F1}");
        Assert.Equal(0,batis);
        Assert.InRange(Medyan(iki),3,6);
        Assert.InRange(Medyan(uc),4,20);
        Assert.InRange(hedef,11,18);
        Assert.InRange((double)dolu[1]/toplam[1],.60,.80);
        Assert.True(dolu[3] > toplam[3]*.45);
    }
}
