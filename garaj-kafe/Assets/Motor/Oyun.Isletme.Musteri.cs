using System;
using System.Linq;

namespace Kafe.Motor
{
    public sealed partial class Oyun
    {
        string SecMetin(string[] dizi) => dizi[RastInt(0,dizi.Length)];

        // Plan yokken dakika alanı son değerlendirmeden beri kullanılan dakika
        // sayısıdır. Plan varken arızanın gerçekleşebileceği ilk saat (08.00 tabanlı).
        internal double GunlukArizaRiski(Bilgisayar pc, float dakika)
        {
            double risk = Ayar.ArizaSaat / 60 * ModulArizaCarpani(pc);
            foreach (int id in pc.parcaIdler)
            {
                var p = ParcaBul(id);
                if (p == null) continue;
                if (p.kusur == KusurTuru.Isiniyor || p.kusur == KusurTuru.Kararsiz) risk *= 3;
                risk *= 1 + .5 * (1 - p.saglik);
            }
            int sogutma = Model(Bilesen(pc,ParcaTuru.Sogutucu))?.kademe ?? 1;
            int disk = Model(Bilesen(pc,ParcaTuru.Disk))?.kademe ?? 1;
            risk *= (1 - .12*(sogutma-1)) * (1 - .035*(disk-1));
            // Plan beklerken geçen kullanımı ve ilk günü yaklaşık telafi et.
            risk *= 1.08 + Math.Min(.18, pc.calismaSaati / 2400);
            return 1 - Math.Pow(1 - Math.Min(1, risk), dakika);
        }

        void ArizaPlanla()
        {
            foreach (var pc in D.pcler)
            {
                if (pc.isId != 0) continue;
                if (pc.planAriza != ArizaTuru.Yok)
                {
                    if (pc.planArizaGunu < D.gun)
                    {
                        pc.planArizaGunu = D.gun;
                        pc.planArizaDakika = GunBasi;
                    }
                    continue;
                }
                float dakika = pc.planArizaDakika;
                pc.planArizaDakika = 0;
                if (dakika <= 0 || !BizimPc(pc) || Rast() >= GunlukArizaRiski(pc,dakika)) continue;
                pc.planArizaGunu = D.gun + 1;
                pc.planArizaDakika = RastInt((int)GunBasi, (int)UykuBasi);
                pc.planAriza = (ArizaTuru)RastInt(1,7);
            }
        }

        void PlaniKapat(Bilgisayar pc, bool onlendi)
        {
            foreach (var o in Y.oneriler)
                if (o.arastirmaId == "ariza" && o.hedefId == pc.id && o.gun + 1 == pc.planArizaGunu)
                    o.ek = onlendi ? "önlendi" : "gerçekleşti";
            pc.planAriza = ArizaTuru.Yok;
            pc.planArizaGunu = 0;
            pc.planArizaDakika = 0;
        }

        static int YogunSaat(int gun) => 13 + (gun * 5 % 6);
        // Rakip kampanyasının etkisiyle mahalledeki fiyat eşiği değişir.
        int PiyasaUcreti(int gun) => (D.masalar.Count == 1 ? 92 : 82) + (gun % 3 - 1)*4;

        int GorunusSec(MusteriTipi tip)
        {
            if (tip == MusteriTipi.Emekli) return 4;
            int asil = (int)tip;
            int tercih = RastInt(0,2) == 0 ? asil : 5;
            int diger = tercih == 5 ? asil : 5;
            bool Var(int no) => D.musteriler.Exists(m => m.durum != MusteriDurumu.Cikiyor && m.gorunus == no);
            return Var(tercih) && !Var(diger) ? diger : tercih;
        }

        string MusteriAdi(int gorunus) => SecMetin(gorunus switch
        {
            5 => Metinler.Kadin, 4 => Metinler.Emekli, 1 => Metinler.Abi, _ => Metinler.Genc
        });

        // Masaya yalnız kurulu ve testten geçebilen kasalar taşınabiliyor.
        bool Hizmette(Bilgisayar pc) => pc != null && BizimPc(pc) && !pc.gunduzEgitimde;

        void MusteriAdimi(bool gece)
        {
            for (int i = D.musteriler.Count-1; i >= 0; i--)
            {
                var m = D.musteriler[i];
                if (m.durum == MusteriDurumu.Cikiyor) { D.musteriler.RemoveAt(i); continue; }
                if (m.durum == MusteriDurumu.Kapida)
                {
                    if (--m.sabir <= 0 || !D.dukkanAcik) Ugurla(m,false,false);
                    continue;
                }
                var pc = PcBul(MasaBul(m.masaId).pcId);
                if (D.sigortaAtik || pc.ariza != ArizaTuru.Yok)
                {
                    Ugurla(m,gece,false);
                    continue;
                }
                pc.calismaSaati += 1f/60;
                if (pc.planAriza == ArizaTuru.Yok) pc.planArizaDakika++;
                if (--m.kalanDakika <= 0) Ugurla(m,gece,true);
                else if (pc.planAriza != ArizaTuru.Yok && pc.planArizaGunu <= D.gun &&
                    (gece || D.dakika >= pc.planArizaDakika))
                {
                    ArizaVer(pc,pc.planAriza);
                    PlaniKapat(pc,false);
                    Ugurla(m,gece,false);
                }
            }
            if (gece || !D.dukkanAcik || D.sigortaAtik) return;
            int sayi = 0;
            bool bos = false;
            foreach (var masa in D.masalar)
            {
                var pc = PcBul(masa.pcId);
                if (!Hizmette(pc)) continue;
                sayi++;
                if (masa.musteriId == 0) bos = true;
            }
            if (sayi == 0 || D.musteriler.Any(x => x.durum == MusteriDurumu.Kapida)) return;
            bool ilk = bos && D.dakika < GunSonu && D.bugun.musteriSayisi == 0 && D.musteriler.Count == 0 && D.dakika % 15 == 0;
            float talep = (.8f+.4f*D.itibar)*(1+Ayar.EkMasaTalebi*(sayi-1));
            int zirve = YogunSaat(D.gun)*60;
            talep *= D.dakika >= GunSonu ? .25f : D.dakika >= zirve && D.dakika < zirve+180 ? 1.45f : .9f;
            talep *= (float)Math.Pow((float)Ayar.Saat/D.saatUcreti,sayi == 1 ? 1.65 : .95);
            int esik = PiyasaUcreti(D.gun);
            if (D.saatUcreti > esik) talep *= (float)Math.Pow((float)esik/D.saatUcreti,2);
            if (!bos) talep *= .5f;
            if (!ilk && Rast() >= talep/Ayar.TalepAraligi) return;
            var tip = ilk ? MusteriTipi.Ogrenci : (MusteriTipi)RastInt(0,5);
            int gorunus = GorunusSec(tip);
            var yeni = new Musteri { id = YeniId(), ucret = D.saatUcreti, tip = tip, ad = MusteriAdi(gorunus),
                gorunus = gorunus, replik = SecMetin(Metinler.Replik[(int)tip]), sabir = RastInt(Ayar.EnAzSabir,Ayar.EnCokSabir+1),
                istenenDakika = 30*RastInt(2,5), enAzFps = tip == MusteriTipi.Rekabetci ? 100 : tip == MusteriTipi.Yayinci ? 80 : 40 };
            D.musteriler.Add(yeni);
            Olay(OlayTuru.MusteriGeldi,yeni.replik,yeni.id);
        }

        public Sonuc MusteriOturt(int musteriId, int masaId)
        {
            var m = MusteriBul(musteriId);
            var masa = MasaBul(masaId);
            var pc = PcBul(masa?.pcId ?? 0);
            if (D.batti || !D.dukkanAcik || D.sigortaAtik || m?.durum != MusteriDurumu.Kapida ||
                pc == null || masa.musteriId != 0 || pc.gunduzEgitimde) return Red("Bekleyen müşteri ve açık, boş bir masa gerekli.");
            var o = Olc(pc.id);
            if (!o.calisir) return Red(o.neden);
            m.masaId = masaId;
            masa.musteriId = m.id;
            m.durum = MusteriDurumu.Oturuyor;
            m.kalanDakika = m.istenenDakika;
            if (m.ucret <= 0) m.ucret = D.saatUcreti;
            int konfor = Model(ParcaBul(masa.ekranId)).kademe + Model(ParcaBul(masa.klavyeId)).kademe - 2;
            m.memnuniyet = Math.Clamp(.85f + (Ayar.Saat-m.ucret)/120f + konfor*.03f - Math.Max(0,m.enAzFps-o.fps)/100f,0,1);
            if (o.fps < Ayar.YavasEsigi * m.enAzFps)
            {
                // Kısaltılmış oturumda da ödeme gerçek dakika farkından hesaplanır.
                m.istenenDakika = m.kalanDakika = Math.Min(25,m.istenenDakika);
            }
            else if (o.fps >= Math.Max(Ayar.BahsisEnAzFps, m.enAzFps * Ayar.BahsisEsigi))
            {
                bool zor = m.tip == MusteriTipi.Rekabetci || m.tip == MusteriTipi.Yayinci;
                m.bahsisYuzde = Math.Min(35,11 + (o.fps-80)/4 + (o.fps >= 125 ? 7 : 0) + (zor ? 5 : 0) + 2*konfor);
            }
            Olay(OlayTuru.MusteriOturdu,m.ad + " masaya geçti.",m.id);
            return Sonuc.Tamam;
        }

        public Sonuc MusteriGeriCevir(int musteriId)
        {
            var m = MusteriBul(musteriId);
            if (D.batti || m?.durum != MusteriDurumu.Kapida) return Red("Müşteri kapıda beklemiyor.");
            Ugurla(m,false,false);
            return Sonuc.Tamam;
        }

        void Ugurla(Musteri m, bool gece, bool odedi)
        {
            if (m.masaId != 0) MasaBul(m.masaId).musteriId = 0;
            m.durum = MusteriDurumu.Cikiyor;
            var g = D.bugun;
            if (!odedi)
            {
                g.kaybedilen++;
                bool dolu = m.masaId == 0 && !D.masalar.Exists(masa => masa.musteriId == 0 && Hizmette(PcBul(masa.pcId)));
                D.itibar = Math.Max(0,D.itibar-(dolu ? .0005f : .005f));
                Olay(OlayTuru.MusteriKacti,m.ad+" ayrıldı.",m.id);
                return;
            }
            int ucret = gece ? Ayar.GeceSaat : m.ucret > 0 ? m.ucret : D.saatUcreti;
            int tutar = (int)Math.Round((m.istenenDakika-m.kalanDakika)*ucret/60);
            int bahsis = gece ? 0 : (int)Math.Round(tutar*m.bahsisYuzde/100.0);
            tutar += bahsis;
            if (tutar <= 0) return;
            if (gece) g.geceGeliri += tutar;
            else g.kafeGeliri += tutar;
            KasaDegistir(tutar);
            g.ortalamaMemnuniyet += (m.memnuniyet-g.ortalamaMemnuniyet)/++g.musteriSayisi;
            D.itibar += .04f*(m.memnuniyet-D.itibar);
            VakaEkle(VakaTuru.Oturum);
            Olay(OlayTuru.MusteriOdedi,bahsis > 0 ? $"{m.ad} {bahsis} TL bahşişle toplam {tutar} TL ödedi." : $"{m.ad} {tutar} TL ödedi.",m.id,tutar);
        }
    }
}
