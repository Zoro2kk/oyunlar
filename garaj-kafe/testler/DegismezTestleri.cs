using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using Kafe.Motor;
using Xunit;
using static IsletmeBot;

public class DegismezTestleri
{
    static readonly JsonSerializerOptions Alanlar = new JsonSerializerOptions { IncludeFields = true };

    static void Denetle(Oyun o)
    {
        var d = o.D;
        var kimlikler = d.parcalar.Select(x=>x.id).Concat(d.pcler.Select(x=>x.id))
            .Concat(d.masalar.Select(x=>x.id)).Concat(d.musteriler.Select(x=>x.id))
            .Concat(d.siparisler.Select(x=>x.id)).Concat(d.isler.Select(x=>x.id))
            .Concat(d.ilanlar.Select(x=>x.id)).Concat(d.yz.oneriler.Select(x=>x.id)).ToArray();
        Assert.Equal(kimlikler.Length,kimlikler.Distinct().Count());
        Assert.True(kimlikler.All(id=>id>0 && id<d.sonrakiId));

        var bagli = new HashSet<int>();
        void Bag(int id,ParcaYeri yer,int sahip,ParcaTuru tur)
        {
            if (id == 0) return;
            Assert.True(bagli.Add(id),$"Parça {id} iki yerde.");
            var p = o.ParcaBul(id);
            Assert.NotNull(p);
            Assert.Equal((yer,sahip,tur),(p.yer,p.yerId,Katalog.Bul(p.modelId).tur));
        }
        Bag(d.yz.kisiselKartParcaId,ParcaYeri.Bilgisayar,0,ParcaTuru.EkranKarti);
        foreach (var pc in d.pcler)
        {
            if (pc.masaId != 0) Assert.Equal(pc.id,o.MasaBul(pc.masaId).pcId);
            if (pc.isId != 0) Assert.Contains(d.isler,t=>t.id==pc.isId && t.pcId==pc.id && t.durum==IsDurumu.Kabul);
            for (int i=0;i<8;i++) Bag(pc.parcaIdler[i],ParcaYeri.Bilgisayar,pc.id,(ParcaTuru)i);
        }
        foreach (var masa in d.masalar)
        {
            Bag(masa.ekranId,ParcaYeri.Masa,masa.id,ParcaTuru.Ekran);
            Bag(masa.klavyeId,ParcaYeri.Masa,masa.id,ParcaTuru.KlavyeFare);
            if (masa.pcId!=0) Assert.Equal(masa.id,o.PcBul(masa.pcId).masaId);
            if (masa.musteriId!=0) Assert.Equal(masa.id,o.MusteriBul(masa.musteriId).masaId);
        }
        foreach (var m in d.musteriler.Where(x=>x.durum==MusteriDurumu.Oturuyor))
            Assert.Equal(m.id,o.MasaBul(m.masaId).musteriId);
        foreach (var p in d.parcalar)
        {
            if (p.yer==ParcaYeri.Depo)
            {
                if (p.musterinin || p.yerId!=0) Assert.NotNull(o.PcBul(p.yerId));
                Assert.True(bagli.Add(p.id));
            }
            if (p.yer==ParcaYeri.Masa && Katalog.Bul(p.modelId).tur==ParcaTuru.MasaSeti)
            {
                Assert.NotNull(o.MasaBul(p.yerId));
                Assert.True(bagli.Add(p.id));
            }
            if (p.yer==ParcaYeri.Yolda || p.yer==ParcaYeri.Kutuda)
            {
                Assert.Contains(d.siparisler,s=>s.id==p.yerId && s.durum==
                    (p.yer==ParcaYeri.Yolda ? SiparisDurumu.Yolda : SiparisDurumu.Kapida));
                Assert.True(bagli.Add(p.id));
            }
        }
        Assert.Equal(d.parcalar.Count,bagli.Count);
        // Açık pozisyonlar maliyetinden, ödenmemiş elektrik tahakkuku hariç.
        long varlik = d.para-d.borc+(int)d.borsa.botNakit;
        foreach (var h in d.borsa.hisseler)
        {
            Assert.True(h.adet>=0 && h.botAdet>=0);
            varlik += (long)Math.Round(h.adet*(double)h.ortalamaMaliyet)+(long)Math.Round(h.botAdet*(double)h.botMaliyet);
        }
        Assert.Equal(Ayar.Baslangic+d.gecmis.Sum(x=>x.Net)+d.bugun.Net+d.bugun.elektrikGideri,varlik);
    }

    [Fact]
    public void RiskliParcaninKasasiDagitilincaBagKalmaz()
    {
        var o = Oyun.Yeni(42);
        Al(o,Sepet(8));
        var pc = Topla(o);
        pc.planAriza = ArizaTuru.Disk;
        pc.planArizaGunu = 2;
        for (int i=7;i>=0;i--) Yap(o.ParcaCikar(pc.id,(ParcaTuru)i));
        Denetle(o);
    }

    [Fact]
    public void KomutDizileri()
    {
        int olumlu=0,olumsuz=0;
        for (uint seed=1;seed<=8;seed++)
        {
            var o=Oyun.Yeni(seed);
            var zar=Oyun.Yeni(seed+80);
            var d=o.D;
            Kur(o);
            for (int i=0;i<300 && !d.batti;i++)
            {
                if (d.dakika>=1320) Yap(o.Uyu());
                o.Ilerle(zar.RastInt(1,33));
                int Id(int? id) => zar.Rast()<.2f ? -1 : id ?? 0;
                int pc=Id(d.pcler.FirstOrDefault()?.id), masa=Id(d.masalar[0].id);
                int stok=Id(o.Depo().FirstOrDefault()?.id);
                var istek=d.isler.FirstOrDefault(t=>t.durum==IsDurumu.Teklif);
                int adet=zar.RastInt(-1,5);
                string kayit = i%10==0 ? JsonSerializer.Serialize(d,Alanlar) : "";
                var s=zar.RastInt(0,22) switch
                {
                    0=>o.BorcAl(zar.RastInt(-50,600)), 1=>o.BorcOde(zar.RastInt(-50,600)),
                    2=>o.HisseAl("KRTL",adet),3=>o.HisseSat("KRTL",adet),
                    4=>o.BotButcesi(zar.RastInt(-50,1000)),5=>o.ParcaSat(stok),
                    6=>o.SiparisVer(new[]{Katalog.Parcalar[zar.RastInt(0,Katalog.Parcalar.Count)].id},false),
                    7=>o.KargoAc(Id(d.siparisler.FirstOrDefault(x=>x.durum==SiparisDurumu.Kapida)?.id)),
                    8=>o.MusteriOturt(Id(d.musteriler.FirstOrDefault()?.id),masa),
                    9=>o.IlanSatinAl(Id(d.ilanlar.FirstOrDefault()?.id)),10=>o.PcTestEt(pc),
                    11=>o.GeceGoreviAyarla(pc,(KartGorevi)adet),12=>o.MasaEkipmanDegistir(masa,stok),
                    13=>o.KisiselKartTak(Id(o.Depo(ParcaTuru.EkranKarti).FirstOrDefault()?.id)),
                    14=>o.KisiselKartCikar(),15=>o.PcTasi(pc,PcYeri.Tezgah,0),
                    16=>o.PcTasi(pc,PcYeri.Masa,masa),17=>o.IsKabul(Id(istek?.id)),
                    18=>o.ParcaCikar(Id(o.TezgahtakiPc?.id),(ParcaTuru)zar.RastInt(0,9)),
                    19=>o.ParcaTak(Id(o.TezgahtakiPc?.id),stok),20=>o.UcretAyarla(zar.RastInt(10,130)),
                    _=>o.YazilimOnar(Id(o.TezgahtakiPc?.id))
                };
                if (s.ok) olumlu++;
                else
                {
                    olumsuz++;
                    if (kayit.Length>0) Assert.Equal(kayit,JsonSerializer.Serialize(d,Alanlar));
                }
                Denetle(o);
                o.OlaylariAl();
            }
        }
        Assert.True(olumlu>200 && olumsuz>200);
    }
}
