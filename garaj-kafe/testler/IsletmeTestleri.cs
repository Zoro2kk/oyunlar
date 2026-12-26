using System;
using System.Linq;
using System.Text.Json;
using Kafe.Motor;
using Xunit;
using static IsletmeBot;

public class IsletmeTestleri
{
    static readonly JsonSerializerOptions Json = new JsonSerializerOptions { IncludeFields = true };
    static string Kayit(Oyun o) => JsonSerializer.Serialize(o.D,Json);
    static void Degismedi(Oyun o, Func<Sonuc> komut)
    {
        string once = Kayit(o);
        o.OlaylariAl();
        var s = komut();
        Assert.False(s.ok);
        Assert.False(string.IsNullOrWhiteSpace(s.neden));
        Assert.Equal(once,Kayit(o));
        Assert.Empty(o.OlaylariAl());
    }
    static void Gece(Oyun o)
    {
        o.Ilerle(Oyun.UykuBasi-o.D.dakika);
        Yap(o.Uyu());
    }

    [Fact]
    public void KatalogTamVeUcuzSetUyumlu()
    {
        var liste = Katalog.Parcalar;
        Assert.Equal(liste.Count,liste.Select(x => x.id).Distinct().Count());
        foreach (ParcaTuru tur in Enum.GetValues(typeof(ParcaTuru)))
        {
            int n = tur == ParcaTuru.MasaSeti ? 1 : (int)tur >= 8 ? 3 :
                tur == ParcaTuru.Islemci || tur == ParcaTuru.EkranKarti ? 6 : 4;
            var modeller = liste.Where(x => x.tur == tur).OrderBy(x => x.fiyat).ToArray();
            Assert.True(modeller.Length >= n);
            for (int i = 0; i < modeller.Length; i++)
            {
                var m = modeller[i];
                Assert.Same(m,Katalog.Bul(m.id));
                Assert.Equal(i+1,m.kademe);
                Assert.True(m.ad.Length > 0 && m.aciklama.Length > 0 && m.fiyat > 0);
            }
        }
        Assert.Equal(2400,Sepet().Sum(id => Katalog.Bul(id).fiyat));
        var kartlar = liste.Where(m => m.tur == ParcaTuru.EkranKarti);
        Assert.Equal((4,24,1f,4.5f),(kartlar.Min(x => x.kartBellegiGB),kartlar.Max(x => x.kartBellegiGB),
            kartlar.Min(x => x.yzGucu),kartlar.Max(x => x.yzGucu)));
        var o = Oyun.Yeni(1);
        var pc = Kur(o);
        Assert.Equal(60,o.Olc(pc.id).fps);
        Assert.Single(o.D.kaliplar);
        Degismedi(o,() => o.KalipliTopla(o.D.kaliplar[0]));
    }

    [Fact]
    public void SiralamaSoketBellekBoyVeWatt()
    {
        var o = Oyun.Yeni(2);
        Yap(o.BorcAl(4000));
        Al(o,new[]{"Kasa1","Anakart1","Islemci4","Islemci3","Bellek3","EkranKarti3","EkranKarti2","GucKaynagi1","Sogutucu1","Disk1"});
        int Id(string id) => o.Depo().First(p => p.modelId == id).id;
        Yap(o.YeniPcBaslat(Id("Kasa1")));
        int pc = o.TezgahtakiPc.id;
        Sonuc Tak(string s) => o.ParcaTak(pc,Id(s));
        Degismedi(o,() => Tak("Islemci3"));
        Yap(Tak("Anakart1"));
        Degismedi(o,() => Tak("Sogutucu1"));
        Degismedi(o,() => Tak("Islemci4"));
        Degismedi(o,() => Tak("Bellek3"));
        Degismedi(o,() => Tak("EkranKarti3"));
        Yap(Tak("Islemci3"));
        Yap(Tak("EkranKarti2"));
        Yap(Tak("Disk1"));
        Yap(Tak("Sogutucu1"));
        Degismedi(o,() => Tak("GucKaynagi1"));
        Degismedi(o,() => o.ParcaCikar(pc,ParcaTuru.Islemci));
        Degismedi(o,() => o.SistemKur(pc));
    }

    [Fact]
    public void KargoParaVeGecersizKomutlar()
    {
        var o = Oyun.Yeni(3);
        var d = o.D;
        Degismedi(o,() => o.SiparisVer(new[]{"Kasa1","yok"},true));
        Degismedi(o,() => o.SiparisVer(Sepet(10,4),false));
        Degismedi(o,() => o.UcretAyarla(121));
        Degismedi(o,() => o.BorcAl(int.MaxValue));
        Degismedi(o,() => o.Uyu());
        Yap(o.SiparisVer(Sepet(),true));
        var s = d.siparisler.Single();
        Assert.Equal(800,d.para);
        o.Ilerle(9);
        Degismedi(o,() => o.KargoAc(s.id));
        o.Ilerle(1);
        Assert.All(d.parcalar,x => Assert.Equal(ParcaYeri.Kutuda,x.yer));
        Yap(o.KargoAc(s.id));
        Degismedi(o,() => o.KargoAc(s.id));
        Assert.Equal(10,o.Depo().Count);
        var p = o.Depo().First();
        int deger = o.ParcaSatisDegeri(p.id);
        Yap(o.ParcaSat(p.id));
        Assert.Equal(800+deger,d.para);
        Yap(o.BorcAl(900));
        Yap(o.BorcOde(400));
        Yap(o.SiparisVer(new[]{"Kasa1"},false));
        Assert.Equal(180+Ayar.Kargo,d.siparisler.Last().tutar);
        Gece(o);
        Assert.Equal(10,d.sabah.dun.faiz);
        Assert.Equal(3200+d.sabah.dun.Net,d.para-d.borc);
    }

    [Theory]
    [InlineData(1u)]
    [InlineData(33u)]
    [InlineData(628u)]
    public void IlkMusteriVeGececi(uint tohum)
    {
        var o = Oyun.Yeni(tohum);
        var pc = Kur(o);
        for (int i = 0; i < 20 && o.D.musteriler.Count == 0; i++) o.Ilerle(1);
        var m = Assert.Single(o.D.musteriler);
        Yap(o.MusteriOturt(m.id,pc.masaId));
        Degismedi(o,() => o.PcTasi(pc.id,PcYeri.Raf,0));
        Degismedi(o,() => o.GunduzEgitimAyarla(pc.id,true));
        o.Ilerle(m.istenenDakika);
        Assert.Equal((int)m.istenenDakika,o.D.bugun.kafeGeliri);
        Gece(o);
        Assert.Equal(280,o.D.sabah.dun.geceGeliri);
        Assert.Equal(0,o.MasaBul(pc.masaId).musteriId);
        Assert.Equal(2,o.D.gun);
        Assert.Equal(Oyun.GunBasi,o.D.dakika);
        Assert.True(o.D.sabah.var);
    }

    [Theory]
    [InlineData(true,25)]
    [InlineData(false,35)]
    public void ParasizServis(bool teshis, int sure)
    {
        var o = Oyun.Yeni(7);
        o.D.para = 0;
        o.D.borc = o.BorcSiniri;
        var t = o.D.isler.First(x => x.gercekAriza == ArizaTuru.Yazilim);
        Yap(o.IsKabul(t.id));
        Degismedi(o,() => o.IsTeslim(t.id,t.pcId));
        if (teshis) Yap(o.Teshis(t.pcId));
        Yap(o.YazilimOnar(t.pcId));
        Yap(o.IsTeslim(t.id,t.pcId));
        Assert.Equal(480+sure,o.D.dakika);
        Assert.Equal(Ayar.Tamir,o.D.para);
        Assert.Empty(o.D.parcalar);
        Degismedi(o,() => o.IsTeslim(t.id,t.pcId));
    }

    [Theory]
    [InlineData(ArizaTuru.Isinma,ParcaTuru.Sogutucu)]
    [InlineData(ArizaTuru.Bellek,ParcaTuru.Bellek)]
    [InlineData(ArizaTuru.GucKaynagi,ParcaTuru.GucKaynagi)]
    [InlineData(ArizaTuru.EkranKarti,ParcaTuru.EkranKarti)]
    [InlineData(ArizaTuru.Disk,ParcaTuru.Disk)]
    public void DonanimTamiri(ArizaTuru a, ParcaTuru tur)
    {
        var o = Oyun.Yeni(8);
        var t = o.D.isler.First(x => x.tur == IsTuru.Tamir);
        t.gercekAriza = a;
        Yap(o.IsKabul(t.id));
        var p = o.ParcaBul(o.TezgahtakiPc.parcaIdler[(int)tur]);
        Assert.False(o.Olc(t.pcId).calisir);
        Al(o,new[]{p.modelId});
        Yap(o.ParcaCikar(t.pcId,tur));
        Degismedi(o,() => o.ParcaSat(p.id));
        Yap(o.ParcaTak(t.pcId,o.Depo(tur).Single().id));
        Yap(o.IsTeslim(t.id,t.pcId));
        Assert.Empty(o.D.parcalar);
        Assert.Empty(o.D.pcler);
    }

    [Fact]
    public void SatisButcesiGercekSistemiKarsilar()
    {
        for (uint i = 1; i <= 24; i++)
        {
            var o = Oyun.Yeni(i);
            var t = o.D.isler.Single(x => x.tur == IsTuru.Satis);
            Yap(o.IsKabul(t.id));
            o.D.para = t.ucret;
            int k = Enumerable.Range(1,3).First(n => (int)(Katalog.Bul("EkranKarti"+n).guc*Katalog.Bul("Bellek"+n).guc) >= t.enAzFps);
            Al(o,Sepet(8,k));
            var pc = Topla(o);
            Assert.True(o.D.para >= Ayar.Satis);
            Yap(o.IsTeslim(t.id,pc.id));
            Assert.Equal(t.ucret,o.D.bugun.satisGeliri);
            Assert.Empty(o.D.parcalar);
        }
    }

    [Fact]
    public void PazarlikVeGizliKusur()
    {
        var o = Oyun.Yeni(10);
        var i = o.D.ilanlar.OrderBy(x => x.istenen).First();
        i.kusur = KusurTuru.Kararsiz;
        Degismedi(o,() => o.PazarlikYap(i.id,-1));
        Yap(o.PazarlikYap(i.id,1));
        Assert.Equal(2,i.pazarlikHakki);
        Yap(o.PazarlikYap(i.id,i.enDusuk));
        Yap(o.IlanSatinAl(i.id));
        var p = Assert.Single(o.Depo());
        Assert.True(p.ikinciEl && !p.kusurBiliniyor);
        Assert.Equal(i.kusur,p.kusur);
        Assert.Equal(3200-i.enDusuk,o.D.para);
        Degismedi(o,() => o.IlanSatinAl(i.id));
    }

    [Fact]
    public void SigortaVeBayilma()
    {
        var o = Oyun.Yeni(12);
        var pc = Kur(o);
        o.D.hatWatt = o.ToplamWatt-1;
        o.Ilerle(1);
        Assert.True(o.D.sigortaAtik);
        Assert.Equal(0,o.ToplamWatt);
        Degismedi(o,o.SigortaKaldir);
        Yap(o.PcTasi(pc.id,PcYeri.Raf,0));
        Yap(o.SigortaKaldir());
        o.Ilerle(1650-o.D.dakika);
        Assert.InRange(o.HizCarpani,.55f,.65f);
        o.Ilerle(30);
        Assert.True(o.D.sabah.bayildi);
        Assert.True(o.D.yorgunluk > 0);
        Assert.Equal(2,o.D.gun);
    }

    [Fact]
    public void HacizdeSonPcKalirVeUcuncuGunBatar()
    {
        var o = Oyun.Yeni(17);
        var pc = Kur(o);
        Al(o,new[]{"Kasa1","Disk1"});
        o.D.borc = 6000;
        Gece(o);
        Assert.Equal(1,o.D.sinirAsimGunu);
        Gece(o);
        Assert.Same(pc,o.PcBul(pc.id));
        Assert.Equal("Disk1",Assert.Single(o.Depo()).modelId);
        Assert.Contains(o.OlaylariAl(),x => x.tur == OlayTuru.Haciz);
        Gece(o);
        Assert.True(o.D.batti);
        Degismedi(o,() => o.BorcAl(1));
        Degismedi(o,o.Uyu);
    }

    [Fact]
    public void RehberVeGeceGelenKargo()
    {
        var o = Oyun.Yeni(74);
        Assert.Contains("sipariş",o.SiradakiAdim);
        o.Ilerle(720);
        Yap(o.SiparisVer(Sepet(),false));
        Assert.Contains("yolda",o.SiradakiAdim);
        Yap(o.Uyu());
        o.SabahRaporunuKapat();
        Assert.Contains("kargoyu aç",o.SiradakiAdim);
        Yap(o.KargoAc(o.D.siparisler.Single().id));
        Assert.Contains("tezgâha",o.SiradakiAdim);
        Yap(o.YeniPcBaslat(o.Depo(ParcaTuru.Kasa).First().id));
        Assert.Contains("tak",o.SiradakiAdim);
    }

    [Fact]
    public void SonTeklifiReddetseDeMasrafsizIsYenilenir()
    {
        var o = Oyun.Yeni(55);
        o.D.para = 0;
        o.D.borc = Ayar.Limit;
        foreach (var t in o.D.isler) Yap(o.IsReddet(t.id));
        o.Ilerle(30);
        var yeni = o.D.isler.Single(x => x.durum == IsDurumu.Teklif);
        Yap(o.IsKabul(yeni.id));
        Yap(o.YazilimOnar(yeni.pcId));
        Yap(o.IsTeslim(yeni.id,yeni.pcId));
        Assert.True(o.D.para > 0);
    }

    [Fact]
    public void EksikNakitBorcaEklenir()
    {
        var o = Oyun.Yeni(87);
        o.D.para = 1;
        Gece(o);
        Assert.Equal(0,o.D.para);
        Assert.Equal(1+o.D.sabah.dun.Net,-o.D.borc);
        Assert.True(o.D.sabah.dun.faiz > 0);
    }

    [Fact]
    public void HacizFazlaPcSatarVeSiniriSifirlar()
    {
        var o = Oyun.Yeni(53);
        Kur(o);
        o.D.para = 4000;
        Kur(o);
        o.D.para = 0;
        Yap(o.DukkanAcKapa(false));
        o.D.borc = 4300;
        Gece(o);
        Gece(o);
        var pc = Assert.Single(o.D.pcler);
        Assert.True(o.Olc(pc.id).calisir);
        Assert.Equal(0,o.D.sinirAsimGunu);
        Assert.True(o.D.borc < Ayar.Limit);
        Assert.Single(o.D.masalar,x => x.pcId == 0);
        Assert.Equal(8,o.D.parcalar.Count(p => p.yer == ParcaYeri.Bilgisayar));
    }

    [Fact]
    public void AyniTohumVeFarkliAdimAyniKayit()
    {
        var a = Oyun.Yeni(19);
        var b = Oyun.Yeni(19);
        Kur(a);
        Kur(b);
        a.Ilerle(800);
        for (int i = 0; i < 1600; i++) b.Ilerle(.5f);
        Gece(a);
        Gece(b);
        Assert.Equal(Kayit(a),Kayit(b));
    }
}
