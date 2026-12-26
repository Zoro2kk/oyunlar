using System;
using System.Linq;

namespace Kafe.Motor
{
    public sealed partial class Oyun
    {
        void IsletmeKur()
        {
            D.para = Ayar.Baslangic;
            D.saatUcreti = Ayar.Saat;
            D.hatWatt = Ayar.Hat;
            D.masalar.Add(new Masa { id = YeniId() });
            IsletmeGunBasi();
        }

        void IsletmeGunBasi()
        {
            D.bugun = new GunKaydi { gun = D.gun };
            if (D.batti) return;
            D.siparisler.RemoveAll(s => s.durum == SiparisDurumu.Acildi);
            D.ilanlar.RemoveAll(x => x.sonGun < D.gun);
            foreach (var istek in D.isler)
            {
                if (istek.durum == IsDurumu.Teklif) istek.durum = IsDurumu.Kacti;
                if (istek.sonGun >= D.gun || istek.durum == IsDurumu.Bitti) continue;
                if (istek.durum == IsDurumu.Kabul)
                    D.sabah.satirlar.Add(istek.tur == IsTuru.Tamir
                        ? $"{istek.musteriAd} beklemekten vazgeçti, PC'sini geri aldı."
                        : $"{istek.musteriAd} beklemekten vazgeçti, siparişi iptal oldu.");
                if (istek.pcId != 0 && istek.tur == IsTuru.Tamir) MusteriPcGonder(istek.pcId,false);
                istek.durum = IsDurumu.Kacti;
            }
            D.isler.RemoveAll(x => x.durum == IsDurumu.Bitti || x.durum == IsDurumu.Kacti);
            ArizaPlanla();
            TeklifVer(IsTuru.Tamir,ArizaTuru.Yazilim);
            D.bugun.donanimTeklifDakika = RastInt(690,901);
            TeklifVer(IsTuru.Satis,ArizaTuru.Yok);
            for (int i = 0; i < 3; i++) IlanVer();
        }

        public int ToplamWatt => D.sigortaAtik ? 0 : YukWatt(false);
        public int GeceYuku()
        {
            int watt = YukWatt(true,true);
            if (!D.dukkanAcik) return watt;
            int hak = Math.Max(1,D.masalar.Count/3);
            foreach (var masa in D.masalar)
            {
                var pc = PcBul(masa.pcId);
                if (pc?.geceGorevi != KartGorevi.Musteri || !Olc(pc.id).calisir) continue;
                watt += Olc(pc.id).watt + Model(ParcaBul(masa.ekranId)).watt + Model(ParcaBul(masa.klavyeId)).watt;
                if (--hak == 0) break;
            }
            return watt;
        }

        int YukWatt(bool gece, bool tahmin = false)
        {
            int watt = 60 + Math.Min(Ayar.KisiselWatt,Model(ParcaBul(D.yz.kisiselKartParcaId))?.watt ?? 0);
            foreach (var pc in D.pcler)
            {
                if (pc.isId != 0 || pc.ariza != ArizaTuru.Yok || !pc.sistemKurulu) continue;
                var masa = MasaBul(pc.masaId);
                bool aktif = gece ? pc.geceGorevi != KartGorevi.Musteri : GunduzKartAktif(pc);
                if (masa != null && (!gece || (!tahmin && masa.musteriId != 0)))
                {
                    aktif = true;
                    watt += Model(ParcaBul(masa.ekranId)).watt + Model(ParcaBul(masa.klavyeId)).watt;
                }
                if (aktif)
                    foreach (int id in pc.parcaIdler) watt += Model(ParcaBul(id))?.watt ?? 0;
            }
            return watt;
        }
        int HattiKontrolEt(bool gece)
        {
            if (D.sigortaAtik) return 0;
            int w = YukWatt(gece);
            if (w <= D.hatWatt) return w;
            D.sigortaAtik = true;
            if (gece)
            {
                float kayip = Y.egitim.aktif ? Y.egitim.yapilanKS - Y.egitim.kayitliKS : 0;
                D.sabah.satirlar.Add($"Gece sigorta attı. {w} W yük, {D.hatWatt} W sınırını aştı. Eğitim kaybı {kayip:F2} KS. Gececi geliri {D.bugun.geceGeliri} TL.");
            }
            YzElektrikKesildi();
            Olay(OlayTuru.SigortaAtti,"Sigorta attı, yükü azaltıp panoyu kontrol et.");
            return 0;
        }
        public Sonuc SigortaKaldir()
        {
            if (D.batti || !D.sigortaAtik || YukWatt(false) > D.hatWatt) return Red("Sigorta açık veya hat hâlâ aşırı yüklü.");
            D.sigortaAtik = false;
            return Sonuc.Tamam;
        }

        void IsletmeAdim(bool gece)
        {
            int watt = HattiKontrolEt(gece);
            // Kesirli TL için olasılıklı yuvarlama, kayıtta ek sayaç gerektirmez.
            float gider = watt*Ayar.Kwh*ElektrikFiyatCarpani/60000f;
            if (gider > 0) D.bugun.elektrikGideri += (int)gider + (Rast() < gider-(int)gider ? 1 : 0);
            if (!gece)
            {
                D.yorgunluk = Math.Min(100,D.yorgunluk + 100f/1200);
                KargoGetir(false);
                foreach (var t in D.isler)
                    if (t.durum == IsDurumu.Teklif && --t.gecerliDakika <= 0) t.durum = IsDurumu.Kacti;
                if (D.bugun.donanimTeklifDakika > 0 && D.dakika >= D.bugun.donanimTeklifDakika)
                {
                    D.bugun.donanimTeklifDakika = 0;
                    TeklifVer(IsTuru.Tamir,(ArizaTuru)RastInt(2,7));
                }
                if (D.dakika < GunSonu && D.dakika % 30 == 0 && D.bugun.yardimIsleri < 2 &&
                    (long)D.para + PortfoyDegeri + BotDegeri < 2400 && !D.isler.Any(x => x.gercekAriza == ArizaTuru.Yazilim &&
                    (x.durum == IsDurumu.Teklif || x.durum == IsDurumu.Kabul)))
                {
                    D.bugun.yardimIsleri++;
                    TeklifVer(IsTuru.Tamir,ArizaTuru.Yazilim);
                }
            }
            MusteriAdimi(gece);
        }

        void IsletmeGeceBasi(bool bayildi)
        {
            KargoGetir(true);
            foreach (var m in D.musteriler)
                if (m.durum != MusteriDurumu.Cikiyor) Ugurla(m,false,m.durum == MusteriDurumu.Oturuyor);
            D.musteriler.Clear();
            if (bayildi) D.sabah.satirlar.Add("Sabaha karşı uyuyakaldın, bugün biraz yorgunsun.");
            if (!D.dukkanAcik || D.sigortaAtik) return;
            int hak = Math.Max(1,D.masalar.Count/3);
            foreach (var masa in D.masalar)
            {
                var pc = PcBul(masa.pcId);
                if (pc?.geceGorevi != KartGorevi.Musteri || !Olc(pc.id).calisir) continue;
                var m = new Musteri { id = YeniId(), tip = MusteriTipi.Mudavim, gorunus = 1, ad = SecMetin(Metinler.Abi), durum = MusteriDurumu.Oturuyor,
                    istenenDakika = Ayar.GeceSure, kalanDakika = Ayar.GeceSure, masaId = masa.id };
                D.musteriler.Add(m);
                masa.musteriId = m.id;
                if (--hak == 0) break;
            }
        }
        void IsletmeGunSonu(bool bayildi)
        {
            var g = D.bugun;
            g.saatUcreti = D.saatUcreti;
            g.sabitGider = Ayar.Kira;
            KasaDegistir(-g.sabitGider-g.elektrikGideri);
            g.faiz = (int)Math.Ceiling(D.borc*(decimal)Ayar.Faiz);
            D.borc += g.faiz;
            int tahsil = Math.Min(D.para,Math.Max(0,D.borc-BorcSiniri));
            if (tahsil > 0)
            {
                D.borc -= tahsil;
                KasaDegistir(-tahsil);
                D.sabah.satirlar.Add($"Borç sınırını aşan tutar için kasadan {tahsil} TL ödendi.");
            }
            D.sinirAsimGunu = D.borc > BorcSiniri ? D.sinirAsimGunu+1 : 0;
            if (D.sinirAsimGunu == 1) D.sabah.satirlar.Add("Borç sınırı aşıldı, yarına kadar ödeme yapmazsan haciz gelecek.");
            if (D.sinirAsimGunu == 2) HacizUygula();
            if (D.sinirAsimGunu >= 3)
            {
                D.batti = true;
                D.batisNedeni = "Borç sınırını üst üste üç gün aştın.";
                Olay(OlayTuru.Batis,D.batisNedeni);
                D.sabah.satirlar.Add(D.batisNedeni);
            }
            D.gecmis.Add(g);
            D.yorgunluk = Math.Max(0,D.dakika-GunSonu)/6f;
        }

        void HacizUygula()
        {
            var p = D.parcalar.Where(x => Stok(x) || x.id == Y.kisiselKartParcaId)
                .OrderByDescending(x => SatisDegeri(x.id,true)).FirstOrDefault();
            int tutar = p == null ? 0 : SatisDegeri(p.id,true);
            var calisan = D.pcler.Where(x => x.isId == 0 && Olc(x.id).calisir).ToList();
            var korunan = calisan.OrderByDescending(x => x.yer == PcYeri.Masa).ThenBy(x => x.parcaIdler.Sum(id => SatisDegeri(id,true))).FirstOrDefault();
            Bilgisayar secim = null;
            foreach (var pc in D.pcler)
            {
                if (pc.isId != 0 || pc == korunan) continue;
                int deger = pc.parcaIdler.Sum(id => SatisDegeri(id,true));
                if (deger > tutar) { secim = pc; tutar = deger; }
            }
            if (secim != null)
            {
                if (secim.masaId != 0) MasaBul(secim.masaId).pcId = 0;
                D.parcalar.RemoveAll(x => x.yer == ParcaYeri.Bilgisayar && x.yerId == secim.id);
                PcKaydiniSil(secim);
            }
            else if (p != null)
            {
                if (p.id == Y.kisiselKartParcaId) Y.kisiselKartParcaId = 0;
                D.parcalar.Remove(p);
            }
            D.bugun.satisGeliri += tutar;
            int odeme = Math.Min(tutar,D.borc);
            D.borc -= odeme;
            if (tutar > odeme) KasaDegistir(tutar-odeme);
            if (D.borc <= BorcSiniri) D.sinirAsimGunu = 0;
            string mesaj = tutar == 0 ? "Hacizde satılacak mal bulunamadı." : $"Hacizden {tutar} TL elde edildi.";
            D.sabah.satirlar.Add(mesaj);
            Olay(OlayTuru.Haciz,mesaj,secim?.id ?? p?.id ?? 0,tutar);
        }
    }
}
