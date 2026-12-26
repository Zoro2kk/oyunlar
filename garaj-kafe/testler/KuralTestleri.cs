using Kafe.Motor;
using System.Linq;
using Xunit;
using static IsletmeBot;

public class KuralTestleri
{
    [Fact] public void EldekiNakitHacizdenOnceGelir()
    {
        var o = Oyun.Yeni(13);
        Yap(o.BorcAl(4000));
        for (int i=0;i<4;i++)
        {
            o.Ilerle(720);
            Yap(o.Uyu());
            Assert.False(o.D.batti);
            Assert.Equal(4000,o.D.borc);
            Assert.Equal(0,o.D.sinirAsimGunu);
            Assert.Equal(3200+o.D.gecmis.Sum(g=>g.Net),o.D.para-o.D.borc);
        }
    }

    [Theory]
    [InlineData(1200,0,480)]
    [InlineData(1440,0,480)]
    [InlineData(1560,20,360)]
    [InlineData(1679,39.83333f,241)]
    public void Gece(int dakika,float yorgunluk,int kalan)
    {
        var o = Oyun.Yeni(1);
        o.D.dakika = dakika;
        o.VakaEkle(VakaTuru.PcTesti);
        Yap(o.EgitimBaslat("performans",EgitimAyari.Dengeli,0));
        o.D.yz.egitim.patlamaKS = -1;
        Yap(o.Uyu());
        Assert.Equal(yorgunluk,o.D.yorgunluk,3);
        Assert.Equal(kalan*.01f,o.D.yz.egitim.yapilanKS,3);
    }

    [Fact] public void GececiVeRafSigortasi()
    {
        var o = Oyun.Yeni(1);
        var d = o.D;
        d.para = 12000;
        Kur(o);
        Al(o,Sepet(8,2));
        var raf = Topla(o);
        Yap(o.PcTasi(raf.id,PcYeri.Raf,0));
        Yap(o.GeceGoreviAyarla(raf.id,KartGorevi.Egitim));
        int gece = o.GeceYuku();
        Assert.Equal(o.ToplamWatt+o.Olc(raf.id).watt,gece);
        d.hatWatt = gece-1;
        Yap(o.EgitimBaslat("performans",EgitimAyari.Temkinli,0));
        o.Ilerle(1200-d.dakika);
        Assert.True(d.yz.egitim.yapilanKS>0);
        Yap(o.Uyu());
        Assert.True(d.sigortaAtik);
        Assert.Equal(0,d.yz.egitim.yapilanKS);
        Assert.Contains(d.sabah.satirlar,x=>x.Contains(gece+" W") && x.Contains("KS"));
    }

    [Fact] public void GercekDonanimEtkisi()
    {
        var o = Oyun.Yeni(3);
        o.D.para = 9000;
        var pc = Kur(o);
        double risk = o.GunlukArizaRiski(pc,600);
        var masa = o.MasaBul(pc.masaId);
        int eski = masa.ekranId;
        Al(o,new[]{"Ekran3","KlavyeFare3","Disk4","Sogutucu4"});
        Yap(o.MasaEkipmanDegistir(masa.id,o.Depo(ParcaTuru.Ekran).Single().id));
        Assert.Equal(ParcaYeri.Depo,o.ParcaBul(eski).yer);
        Yap(o.MasaEkipmanDegistir(masa.id,o.Depo(ParcaTuru.KlavyeFare).Single().id));
        Yap(o.PcTasi(pc.id,PcYeri.Tezgah,0));
        foreach (var tur in new[]{ParcaTuru.Disk,ParcaTuru.Sogutucu})
        {
            var p = o.Depo(tur).Single();
            Yap(o.ParcaCikar(pc.id,tur));
            Yap(o.ParcaTak(pc.id,p.id));
            double yeni = o.GunlukArizaRiski(pc,600);
            Assert.True(yeni < risk);
            risk = yeni;
        }
        float bas = o.D.dakika;
        Yap(o.SistemKur(pc.id));
        Assert.Equal(bas+8,o.D.dakika);
        Yap(o.PcTasi(pc.id,PcYeri.Masa,masa.id));
        var m = new Musteri { id=o.YeniId(), istenenDakika=120, enAzFps=100, sabir=30 };
        o.D.musteriler.Add(m);
        Yap(o.MusteriOturt(m.id,masa.id));
        Assert.False(o.MasaEkipmanDegistir(masa.id,eski).ok);
        o.Ilerle(25);
        Assert.Equal(25,o.D.bugun.kafeGeliri);
        Assert.Equal(0,masa.musteriId);
    }

    [Theory]
    [InlineData("borsa")]
    [InlineData("dagitik")]
    public void DorduncuEvreVeMiras(string ucuncu)
    {
        var o = Oyun.Yeni(6);
        foreach (string id in new[]{"performans","ariza","oturum","fiyat","hiz","kararlilik"})
            o.ArastirmaDurumuBul(id).bitti = true;
        Assert.Equal(3,o.AcikEvre);
        Assert.Contains("üç araştırma",o.EgitimBaslatilabilir("sikistirma").neden);
        o.ArastirmaDurumuBul(ucuncu).bitti = true;
        Assert.Equal(4,o.AcikEvre);
        Yap(o.BorcAl(2000));
        Al(o,new[]{"EkranKarti5"});
        Yap(o.KisiselKartTak(o.Depo().Single().id));
        float Sure() => o.TahminiGun("sikistirma",EgitimAyari.Cesur,25);
        float tam = Sure();
        Assert.True(tam > 0 && float.IsFinite(tam));
        o.D.yz.mirasId = "sikistirma";
        Assert.Equal(.75f*tam,Sure(),4);
    }

    [Fact] public void RakipSaatVeUcret()
    {
        var o = Oyun.Yeni(6);
        var a = o.ArastirmaDurumuBul("rakip");
        a.bitti = true;
        a.gercekIsabet = 1;
        a.bittigiGun = 1;
        Yap(o.YetkiAyarla(a.id,Yetki.Oner));
        o.Ilerle(720);
        Yap(o.Uyu());
        var mesaj = Assert.Single(o.D.yz.oneriler);
        Assert.Contains("TL",mesaj.metin);
        Assert.Contains(".00",mesaj.metin);
        for(int i=0;i<2;i++){ o.Ilerle(720); Yap(o.Uyu()); }
        Assert.Equal(1,a.dogru);
    }
}
