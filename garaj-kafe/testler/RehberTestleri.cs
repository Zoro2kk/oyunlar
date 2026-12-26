using System;
using System.Linq;
using Kafe.Motor;
using Xunit;
using Xunit.Abstractions;
using static IsletmeBot;

public class RehberTestleri
{
    readonly ITestOutputHelper cikti;
    public RehberTestleri(ITestOutputHelper cikti) => this.cikti=cikti;

    // Rehberdeki komutu gerçekten uygula. Tanınmayan bir cümle beklemeye dönüşemez.
    static void Uygula(Oyun o,string adim)
    {
        var d=o.D;
        bool Bas(string s) => adim.StartsWith(s,StringComparison.Ordinal);
        var pc=o.TezgahtakiPc;
        var ariza=pc ?? d.pcler.FirstOrDefault(p=>p.ariza!=ArizaTuru.Yok);
        var yazilim=d.isler.Find(t=>t.durum==IsDurumu.Teklif && t.gercekAriza==ArizaTuru.Yazilim);
        if (Bas("Sabah raporunu")) o.SabahRaporunuKapat();
        else if (adim.EndsWith("uyu.") || adim.Contains("uyuyup")) Yap(o.Uyu());
        else if (Bas("Kargon yolda"))
        {
            float kalan=d.siparisler.Where(s=>s.durum==SiparisDurumu.Yolda).Min(s=>s.varisDakika)-d.dakika;
            Assert.True(kalan>0);
            o.Ilerle(Math.Min(30,kalan));
        }
        else if (Bas("Kapıdaki kargoyu")) Yap(o.KargoAc(d.siparisler.First(s=>s.durum==SiparisDurumu.Kapida).id));
        else if (Bas("Kapıdaki müşteriyi")) Yap(o.MusteriOturt(d.musteriler.First(m=>m.durum==MusteriDurumu.Kapida).id,
            d.masalar.First(m=>m.musteriId==0 && o.Olc(m.pcId).calisir && !o.PcBul(m.pcId).gunduzEgitimde).id));
        else if (Bas("Mağazadan"))
        {
            var sepet=Sepet();
            if (!Bas("Mağazadan sekiz"))
            {
                var adlar=adim.Split(": ")[1].TrimEnd('.').Split(", ");
                sepet=adlar.Select(ad=>Katalog.Parcalar.First(m=>Metinler.ParcaAdi(m.tur)==ad || ad.EndsWith($"({m.ad})")).id).ToArray();
                Assert.Contains("eksik "+sepet.Length+" parçayı",adim);
            }
            Yap(o.SiparisVer(sepet,false));
        }
        else if (Bas("Depodaki")) Yap(o.YeniPcBaslat(o.Depo(ParcaTuru.Kasa).First(x=>
            Bas("Depodaki kasayı") || adim.Contains(Katalog.Bul(x.modelId).ad)).id));
        else if (Bas("Yetersiz güç")) Yap(o.ParcaCikar(pc.id,ParcaTuru.GucKaynagi));
        else if (adim.EndsWith("parçasını tak."))
        {
            var m=Katalog.Parcalar.Single(x=>adim==$"{Metinler.ParcaAdi(x.tur)}: {x.ad} parçasını tak.");
            Yap(o.ParcaTak(pc.id,o.TakilabilirParcalar(m.tur).First(x=>x.modelId==m.id &&
                (!x.kusurBiliniyor || x.kusur==KusurTuru.Yok)).id));
        }
        else if (Bas("Sekiz parça")) Yap(o.SistemKur(pc.id));
        else if (adim.EndsWith("test et.")) Yap(o.PcTestEt(pc.id));
        else if (Bas("Çalışan bilgisayarı")) Yap(o.PcTasi(pc.id,PcYeri.Masa,d.masalar.First(m=>m.pcId==0).id));
        else if (Bas("Raftaki")) Yap(o.PcTasi(d.pcler.First(p=>p.yer==PcYeri.Raf && adim.Contains(p.ad)).id,PcYeri.Tezgah,0));
        else if (adim.EndsWith("rafa taşı.")) Yap(o.PcTasi(pc.id,PcYeri.Raf,0));
        else if (Bas("Kişisel bilgisayardan")) Yap(o.EgitimBaslat("performans",EgitimAyari.Dengeli,10));
        else if (Bas("Haciz")) Yap(o.BorcOde(Math.Min(d.para,d.borc)));
        else if (Bas("Müşteri almak için kafeyi")) Yap(o.DukkanAcKapa(true));
        else if (Bas("Müşteri almak için bir")) Yap(o.GunduzEgitimAyarla(d.pcler.First(p=>p.yer==PcYeri.Masa && p.gunduzEgitimde).id,false));
        else if (Bas("Arızanın")) Yap(o.Teshis(ariza.id));
        else if (Bas("Arızalı kasayı")) Yap(o.PcTasi(ariza.id,PcYeri.Tezgah,0));
        else if (Bas("Teşhiste")) Yap(o.ParcaCikar(pc.id,pc.ariza==ArizaTuru.Isinma ? ParcaTuru.Sogutucu :
            Enum.Parse<ParcaTuru>(pc.ariza.ToString())));
        else if (Bas("Yazılım onarımını")) Yap(o.YazilimOnar(ariza.id));
        else if (Bas("Onardığın")) Yap(o.IsTeslim(pc.isId,pc.id));
        else if (Bas("Hazırladığın")) Yap(o.IsTeslim(d.isler.First(t=>t.durum==IsDurumu.Kabul && t.tur==IsTuru.Satis &&
            t.enAzFps<=o.Olc(pc.id).fps).id,pc.id));
        else if (adim.Contains("yazılım işini kabul"))
        {
            Assert.Contains(yazilim.musteriAd,adim);
            Assert.Contains(yazilim.ucret+" TL",adim);
            Yap(o.IsKabul(yazilim.id));
        }
        else if (Bas("Sermaye") || Bas("Kapıyı takip"))
        {
            if (Bas("Sermaye")) Assert.Equal(d.borc<o.BorcSiniri,adim.Contains("borç al"));
            if (adim.Contains("tekliflerine bak")) Assert.Contains(d.isler,t=>t.durum==IsDurumu.Teklif);
            o.Ilerle(30);
        }
        else throw new InvalidOperationException("Bilinmeyen öneri: "+adim);
    }

    static bool YanlisKarar(Oyun o,Oyun zar)
    {
        var d=o.D;
        var pc=o.TezgahtakiPc;
        var t=d.isler.FirstOrDefault(x=>x.durum==IsDurumu.Teklif);
        switch(zar.RastInt(0,9))
        {
            case 0 when t!=null: return o.IsReddet(t.id).ok;
            case 1 when t!=null: return o.IsKabul(t.id).ok;
            case 2 when pc!=null: return o.PcTasi(pc.id,PcYeri.Raf,0).ok;
            case 3 when pc!=null: return o.ParcaCikar(pc.id,(ParcaTuru)zar.RastInt(1,8)).ok;
            case 4 when o.Depo().Count>0: return o.ParcaSat(o.Depo().First().id).ok;
            case 5: return o.DukkanAcKapa(!d.dukkanAcik).ok;
            case 6: return o.SiparisVer(new[]{Sepet()[zar.RastInt(0,10)]},false).ok;
            case 7: return o.UcretAyarla(zar.RastInt(30,121)).ok;
            default: o.Ilerle(zar.RastInt(5,61)); return true;
        }
    }

    [Fact]
    public void YetersizKaynakYenidenTakilmaz()
    {
        var o=Oyun.Yeni(11);
        o.D.para=9000;
        Al(o,new[]{"Kasa3","Anakart1","Islemci1","EkranKarti3","GucKaynagi1"});
        Yap(o.YeniPcBaslat(o.Depo(ParcaTuru.Kasa).Single().id));
        var pc=o.TezgahtakiPc;
        foreach (var tur in new[]{ParcaTuru.Anakart,ParcaTuru.EkranKarti,ParcaTuru.GucKaynagi})
            Yap(o.ParcaTak(pc.id,o.Depo(tur).Single().id));
        Assert.StartsWith("Yetersiz güç",o.SiradakiAdim);
        Uygula(o,o.SiradakiAdim);
        Assert.StartsWith("İşlemci:",o.SiradakiAdim);
        Uygula(o,o.SiradakiAdim);
        Assert.Contains("Güç kaynağı (Voltacı Semaver)",o.SiradakiAdim);
        Uygula(o,o.SiradakiAdim);
    }

    [Fact]
    public void OtuzTohumBesGun()
    {
        int karar=0, adimSayisi=0;
        for (uint seed=1;seed<=30;seed++)
        {
            var o=Oyun.Yeni(seed);
            var d=o.D;
            var zar=Oyun.Yeni(seed+5000);
            if (seed%3==0) Al(o,Sepet().Where((_,i)=>i!=seed%10).ToArray());
            if (seed%3==1) Al(o,Sepet(8));
            string son="", onceki="";
            for (int i=0;d.gun<=5;i++)
            {
                Assert.True(!d.batti && i<1500,$"Tohum {seed}, gün {d.gun}, {son}");
                string adim=o.SiradakiAdim;
                int gun=d.gun;
                float dakika=d.dakika;
                Assert.True(onceki!=adim,$"Tohum {seed}, {gun}/{dakika}: {onceki} → {son} → {adim}");
                try { Uygula(o,adim); }
                catch(Exception e) { throw new InvalidOperationException($"Tohum {seed}, {gun}/{dakika}, {son} → {adim}",e); }
                adimSayisi++;
                onceki=son;
                son=adim;
                bool sapti=d.gun==gun && zar.Rast()<.35f && YanlisKarar(o,zar);
                if (sapti) karar++;
                if (sapti || d.gun!=gun || d.dakika!=dakika) onceki=son="";
                o.OlaylariAl();
            }
            Assert.Equal(6,d.gun);
            Assert.False(d.batti);
        }
        cikti.WriteLine($"Rehber {adimSayisi} doğrulanmış komut, {karar} yanlış karar.");
        Assert.True(karar>500);
    }

    [Fact]
    public void ParasizVeKrediSinirindaKurtulus()
    {
        for(uint seed=1;seed<=30;seed++)
        {
            var o=Oyun.Yeni(seed);
            o.D.para=0;
            o.D.borc=o.BorcSiniri;
            foreach (var t in o.D.isler) Yap(o.IsReddet(t.id));
            for(int i=0;i<10 && o.D.para==0;i++) Uygula(o,o.SiradakiAdim);
            Assert.Equal(Ayar.Tamir,o.D.para);
            Assert.Equal(o.BorcSiniri,o.D.borc);
        }
    }
}
