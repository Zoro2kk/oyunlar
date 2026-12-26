using System;
using Kafe.Motor;
using Xunit;
using Xunit.Abstractions;

public class YzTestleri : IDisposable
{
    readonly ITestOutputHelper cikti;
    readonly Oyun o = Oyun.Yeni(19);
    Durum D => o.D;
    Egitim E => D.yz.egitim;
    const EgitimAyari Normal = EgitimAyari.Dengeli;
    public YzTestleri(ITestOutputHelper cikti)
    {
        this.cikti = cikti;
        Oyun.KartOku = id => new ParcaModeli { tur = ParcaTuru.EkranKarti, yzGucu = int.Parse(id), kartBellegiGB = id == "7" ? 12 : id == "4" ? 8 : 4 };
    }
    public void Dispose() => Oyun.KartOku = null;

    Bilgisayar Ekle(string guc = "1")
    {
        var pc = new Bilgisayar { id = o.YeniId(), sistemKurulu = true, geceGorevi = KartGorevi.Egitim };
        D.pcler.Add(pc);
        var p = new Parca { id = o.YeniId(), modelId = guc, yer = ParcaYeri.Bilgisayar, yerId = pc.id };
        D.parcalar.Add(p);
        pc.parcaIdler[5] = p.id;
        return pc;
    }
    ArastirmaDurumu Hazir(string id)
    {
        var a = o.ArastirmaDurumuBul(id);
        a.bitti = true;
        a.gercekIsabet = .9f;
        return a;
    }

    [Fact]
    public void SartVeAyar()
    {
        Assert.Equal(13,D.yz.arastirmalar.Count);
        Assert.False(o.EgitimBaslatilabilir("performans").ok);
        for (int i = 1; i <= 2; i++) o.VakaEkle(VakaTuru.FarkliTamir,cesit:i);
        o.VakaEkle(VakaTuru.FarkliTamir,cesit:2);
        Assert.False(o.EgitimBaslatilabilir("ariza").ok);
        o.VakaEkle(VakaTuru.FarkliTamir,cesit:3);
        Assert.True(o.EgitimBaslatilabilir("ariza").ok);
        Assert.Equal(64f,o.TahminiKartSaat("ariza",Normal,0));
        Assert.Equal(64 * 1.3f * 1.08f,o.TahminiKartSaat("ariza",EgitimAyari.Temkinli,10),4);
        Assert.Equal(64 * .7f * 1.03f,o.TahminiKartSaat("ariza",EgitimAyari.Cesur,25),4);
        Assert.Equal(48f,Oyun.Yeni(5,"ariza").TahminiKartSaat("ariza",Normal,0));
        Assert.False(o.EgitimBaslat("ariza",Normal,5).ok);
        Assert.False(E.aktif);
    }

    [Theory]
    [InlineData(10)]
    [InlineData(25)]
    [InlineData(0)]
    public void PatlamaVeKesinti(int k)
    {
        o.VakaEkle(VakaTuru.PcTesti);
        Assert.True(o.EgitimBaslat("performans",Normal,k).ok);
        E.patlamaKS = .36f * E.gerekenKS;
        o.Ilerle((int)Math.Ceiling(E.patlamaKS * 100) + 1);
        Assert.Equal(1,E.patlamaSayisi);
        Assert.Equal(E.gerekenKS * (k == 0 ? 0 : k == 10 ? .3f : .25f),E.kayitliKS,4);
        Assert.InRange(E.yapilanKS - E.kayitliKS,0,.03f);
        o.Ilerle(35);
        D.sigortaAtik = true;
        o.YzElektrikKesildi();
        o.Ilerle(60);
        Assert.Equal(E.kayitliKS,E.yapilanKS);
        D.sigortaAtik = false;
        Assert.True(o.EgitimDurdur(true).ok);
        o.Ilerle(25);
        Assert.Equal(E.kayitliKS,E.yapilanKS);
        Assert.True(o.EgitimIptal().ok);
    }

    [Fact]
    public void EzberVeSinav()
    {
        float Egit(int veri, bool erken)
        {
            var oyun = Oyun.Yeni(72);
            oyun.VakaEkle(VakaTuru.PcTesti,veri);
            Assert.True(oyun.EgitimBaslat("performans",Normal,0).ok);
            oyun.D.yz.egitim.patlamaKS = -1;
            Assert.False(oyun.ErkenBitir().ok);
            oyun.Ilerle(1056);
            if (erken) Assert.True(oyun.ErkenBitir().ok);
            else Assert.True(oyun.Uyu().ok);
            var a = oyun.ArastirmaDurumuBul("performans");
            Assert.True(a.bitti);
            Assert.Equal(0,a.tahminUst);
            Assert.Equal(oyun.D.yz.egitim.egitimEgrisi.Count,oyun.D.yz.egitim.sinavEgrisi.Count);
            Assert.True(oyun.SinavYap(a.id).ok);
            Assert.Equal(5,oyun.D.yz.egitim.gerekenKS);
            if (erken) oyun.Uyu();
            oyun.Ilerle(501);
            Assert.InRange(a.gercekIsabet,a.tahminAlt,a.tahminUst);
            return a.gercekIsabet;
        }
        Assert.True(Egit(1,false) < Egit(3,true));
        Assert.Equal(.7f,YzAyar.Isabet(1,0,true,true),4);
    }

    [Fact]
    public void EskiModelVeKapasite()
    {
        var a = Hazir("ariza");
        Hazir("lisans");
        Assert.True(o.YetkiAyarla("ariza",Yetki.Oner).ok);
        Assert.False(o.YetkiAyarla("lisans",Yetki.BanaSor).ok);
        Hazir("sikistirma");
        Assert.True(o.YetkiAyarla("lisans",Yetki.BanaSor).ok);
        Assert.Equal(.455f,o.Kapasite(false).calistirma,4);
        o.YetkiAyarla("lisans",Yetki.Kapali);
        D.dakika = 1200;
        o.Uyu();
        Assert.Equal(.894f,a.gercekIsabet,4);
        for (int i = 1; i <= 6; i++) o.VakaEkle(VakaTuru.FarkliTamir,cesit:i);
        // Altı farklı arıza tabanın iki katı. Tepe 0,71 + 0,17 × 0,5.
        a.egitimPuani = YzAyar.Puan(.795f);
        Assert.True(o.Tazele(a.id,Normal,0).ok);
        Assert.Equal(19.2f,E.gerekenKS,4);
        E.patlamaKS = -1;
        o.Ilerle(960);
        o.Uyu();
        o.Ilerle(960);
        o.Uyu();
        Assert.False(E.aktif);
        Assert.Equal(.845f,a.gercekIsabet,4);
        Assert.Equal(1,a.surum);
    }

    [Fact]
    public void EvreBellekVeYuva()
    {
        Hazir("performans");
        Assert.Equal(1,o.AcikEvre);
        Hazir("ariza");
        Assert.Equal(2,o.AcikEvre);
        Hazir("fiyat"); Hazir("oturum");
        Assert.Equal(3,o.AcikEvre);
        o.VakaEkle(VakaTuru.FiyatKaydi,60);
        Assert.False(o.EgitimBaslatilabilir("borsa").ok);
        o.VakaEkle(VakaTuru.Haber,10);
        Assert.False(o.EgitimBaslatilabilir("borsa").ok);
        var pc = Ekle("7");
        Assert.True(o.EgitimBaslatilabilir("borsa").ok);
        Hazir("borsa"); Hazir("hiz");
        Assert.Equal(3,o.AcikEvre);
        Hazir("kararlilik");
        Assert.Equal(4,o.AcikEvre);
        Assert.True(o.ModulTak(pc.id,"hiz").ok);
        Assert.False(o.ModulTak(pc.id,"hiz").ok);
        Assert.True(o.ModulTak(pc.id,"performans").ok);
        Assert.False(o.ModulTak(pc.id,"kararlilik").ok);
        Assert.True(o.ModulFpsCarpani(pc) > 1);
        o.ModulCikar(pc.id,"performans");
        Assert.True(o.ModulTak(pc.id,"kararlilik").ok);
        Assert.True(o.ModulArizaCarpani(pc) < 1);
    }

    [Theory]
    [InlineData(Yetki.Oner)]
    [InlineData(Yetki.BanaSor)]
    [InlineData(Yetki.KendinYap)]
    public void Yetkiler(Yetki yetki)
    {
        var a = Hazir("lisans");
        o.Ilerle(5);
        Assert.Empty(D.yz.oneriler);
        o.YetkiAyarla(a.id,yetki);
        int para = D.para;
        o.Ilerle(5);
        var oner = Assert.Single(D.yz.oneriler);
        if (yetki != Yetki.KendinYap) Assert.Equal(para,D.para);
        Assert.Equal(yetki == Yetki.BanaSor,o.OneriCevapla(oner.id,true).ok);
        Assert.False(o.OneriCevapla(oner.id,true).ok);
        Assert.Equal(yetki == Yetki.Oner ? 0 : 1,a.toplam);
        Assert.Equal(a.dogru,o.Vaka(VakaTuru.YzIslemi));
        Assert.Equal(D.bugun.yzGeliri,D.para - para);
    }

    [Fact]
    public void DagitikBosMasaVeKartDegisimi()
    {
        var pc = Ekle("4");
        pc.masaId = o.YeniId();
        var masa = new Masa { id = pc.masaId, pcId = pc.id };
        D.masalar.Add(masa);
        Hazir("dagitik");
        Assert.True(o.ModulTak(pc.id,"dagitik").ok);
        Assert.True(o.YetkiAyarla("dagitik",Yetki.KendinYap).ok);
        Assert.Equal(.3f+4.8f/5.2f,o.Kapasite(false).egitim,4);
        masa.musteriId = 30;
        Assert.Equal(.3f,o.Kapasite(false).egitim,4);
        D.parcalar.Add(new Parca { id = 40, modelId = "4" });
        D.parcalar.Add(new Parca { id = 41, modelId = "7" });
        Assert.True(o.KisiselKartTak(40).ok);
        Assert.True(o.KisiselKartTak(41).ok);
        Assert.Equal(ParcaYeri.Depo,o.ParcaBul(40).yer);
        Assert.Equal(12,o.Kapasite(false).enBuyukBellekGB);
    }

    [Fact]
    public void TahminYarinVeGercekSonuc()
    {
        var pc = Ekle();
        pc.calismaSaati = 180;
        pc.masaId = D.masalar[0].id;
        pc.planArizaGunu = 3;
        pc.planAriza = ArizaTuru.Disk;
        var a = Hazir("ariza");
        a.gercekIsabet = 1;
        o.YetkiAyarla(a.id,Yetki.Oner);
        D.dakika = 1200;
        o.Uyu();
        var oneri = Assert.Single(D.yz.oneriler);
        Assert.Equal(pc.id,oneri.hedefId);
        Assert.Equal(0,a.toplam);
        D.dakika = 1200;
        o.Uyu();
        pc.ariza = ArizaTuru.Disk;
        o.Ilerle(1);
        pc.ariza = ArizaTuru.Yok;
        D.dakika = 1200;
        o.Uyu();
        Assert.Equal(1,a.toplam);
        Assert.Equal(oneri.deger > 0,oneri.dogruMu);
    }

    [Fact]
    public void EvreOlcumu()
    {
        // Gece 8 saat, gündüz 16 saat. İlk gün 4 saat kurulum.
        // Müşteri kartları yalnız gece katılıyor. Veriyi işletmeden bağımsız besle.
        o.Ilerle(240);
        o.VakaEkle(VakaTuru.PcTesti);
        Bilgisayar kart = null;
        int Bitis(string id)
        {
            Assert.True(o.EgitimBaslat(id,Normal,0).ok,id);
            while (E.aktif && D.gun < 100)
            {
                if (D.dakika >= 1440)
                {
                    // Üç geceden biri müşteriye, ikisi eğitime.
                    if (kart != null) kart.geceGorevi = D.gun % 3 == 0 ? KartGorevi.Musteri : KartGorevi.Egitim;
                    o.Uyu();
                    if (kart != null) kart.geceGorevi = KartGorevi.Egitim;
                }
                else o.Ilerle(15);
                o.OlaylariAl();
            }
            Assert.False(E.aktif);
            cikti.WriteLine($"{id}: {D.gun}. gün {o.Saat}");
            return D.gun;
        }
        Assert.Equal(2,Bitis("performans"));
        // Günde sekiz oturumla ikinci akşam talep verisi tamamlanır.
        o.Ilerle(900);
        o.VakaEkle(VakaTuru.Oturum,15);
        int bir = Bitis("talep");
        D.parcalar.Add(new Parca { id = 51, modelId = "7" });
        Assert.True(o.KisiselKartTak(51).ok);
        kart = Ekle("4");
        o.VakaEkle(VakaTuru.Oturum,25);
        Bitis("oturum");
        o.VakaEkle(VakaTuru.Oturum,20);
        int iki = Bitis("fiyat");
        kart.geceGorevi = KartGorevi.Musteri;
        kart = Ekle("7");
        int bot = Bitis("borsa");
        o.VakaEkle(VakaTuru.Tamir,12);
        o.VakaEkle(VakaTuru.PcTesti,7);
        Bitis("hiz");
        Bitis("kararlilik");
        Assert.InRange(bir,6,9);
        Assert.InRange(iki,15,20);
        Assert.InRange(bot,22,32);
    }
}
