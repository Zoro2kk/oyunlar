using System;
using System.Linq;

namespace Kafe.Motor
{
    public sealed partial class Oyun
    {
        static ParcaTuru ArizaParcasi(ArizaTuru a) => a switch
        {
            ArizaTuru.Bellek => ParcaTuru.Bellek,
            ArizaTuru.Disk => ParcaTuru.Disk,
            ArizaTuru.EkranKarti => ParcaTuru.EkranKarti,
            ArizaTuru.GucKaynagi => ParcaTuru.GucKaynagi,
            ArizaTuru.Isinma => ParcaTuru.Sogutucu,
            _ => (ParcaTuru)(-1)
        };

        void ArizaVer(Bilgisayar pc, ArizaTuru a, string metin = "")
        {
            pc.ariza = a;
            pc.arizaBiliniyor = false;
            pc.belirti = Metinler.Belirti[(int)a].FirstOrDefault(s => metin.EndsWith(s,StringComparison.Ordinal))
                ?? SecMetin(Metinler.Belirti[(int)a]);
            if (a == ArizaTuru.Yazilim) VakaEkle(VakaTuru.YazilimArizasi);
            else Bilesen(pc,ArizaParcasi(a)).kusur = KusurTuru.Bozuk;
            Olay(OlayTuru.PcArizalandi,pc.belirti,pc.id);
        }

        void Onarildi(Bilgisayar pc)
        {
            VakaEkle(VakaTuru.FarkliTamir,cesit:(int)pc.ariza);
            VakaEkle(VakaTuru.Tamir);
            pc.ariza = ArizaTuru.Yok;
            pc.arizaBiliniyor = false;
            pc.belirti = "";
            Olay(OlayTuru.PcOnarildi,pc.ad+" onarıldı.",pc.id);
        }

        public Sonuc Teshis(int pcId)
        {
            var pc = PcBul(pcId);
            if (D.batti || D.sigortaAtik || pc == null || pc.ariza == ArizaTuru.Yok || pc.arizaBiliniyor)
                return Red("Teşhis bekleyen ve elektrik alan bir PC seç.");
            pc.arizaBiliniyor = true;
            if (pc.ariza != ArizaTuru.Yazilim)
            {
                var p = Bilesen(pc,ArizaParcasi(pc.ariza));
                if (p != null) p.kusurBiliniyor = true;
            }
            Ilerle(Ayar.TeshisDakika);
            return Sonuc.Tamam;
        }

        public Sonuc YazilimOnar(int pcId) => YazilimOnar(pcId,true);
        Sonuc YazilimOnar(int pcId, bool sureHarca)
        {
            var pc = PcBul(pcId);
            if (pc?.ariza == ArizaTuru.Yazilim && pc.parcaIdler.Contains(0))
                return Red("Önce sökülen parçayı geri tak.");
            bool bakim = pc?.ariza == ArizaTuru.Yok && pc.planAriza == ArizaTuru.Yazilim &&
                pc.sistemKurulu && !Mesgul(pc);
            if (D.batti || D.sigortaAtik || (!bakim && pc?.ariza != ArizaTuru.Yazilim) || pc.parcaIdler.Contains(0))
                return Red("Bu bilgisayarda yazılım onarımı yapılamıyor.");
            int sure = pc.arizaBiliniyor ? Ayar.YazilimOnarDakika : Ayar.TeshissizOnarDakika;
            if (bakim)
            {
                PlaniKapat(pc,true);
                Olay(OlayTuru.PcOnarildi,pc.ad + " için yazılım bakımı tamamlandı.",pc.id);
            }
            else Onarildi(pc);
            if (sureHarca) Ilerle(sure);
            return Sonuc.Tamam;
        }

        static ParcaModeli[] SistemListesi(int kademe) => Enumerable.Range(0,8)
            .Select(i => Katalog.Parcalar.First(m => (int)m.tur == i && m.kademe == kademe)).ToArray();

        void TeklifVer(IsTuru tur, ArizaTuru ariza)
        {
            var t = new IsTalebi { id = YeniId(), tur = tur, musteriAd = SecMetin(Metinler.Isimler),
                geldigiGun = D.gun, sonGun = D.gun+1, gecerliDakika = GunSonu-D.dakika+1, gercekAriza = ariza };
            if (tur == IsTuru.Tamir)
            {
                t.ucret = Ayar.Tamir;
                if (ariza != ArizaTuru.Yazilim)
                    t.ucret += GuncelFiyat(SistemListesi(1)[(int)ArizaParcasi(ariza)].id)+Ayar.Kargo;
                t.metin = SecMetin(Metinler.Tamir)+" "+SecMetin(Metinler.Belirti[(int)ariza]);
            }
            else
            {
                // İlk üç kademenin her birinde soket, bellek, boy ve güç uyumludur.
                var liste = SistemListesi(D.gun <= 3 ? 1 : RastInt(1,4));
                t.enAzFps = Kare(liste,1);
                t.ucret = liste.Sum(m => GuncelFiyat(m.id))+Ayar.Kargo+Ayar.Satis;
                t.metin = SecMetin(Metinler.Satis)+$" En az {t.enAzFps} FPS olsun.";
            }
            D.isler.Add(t);
            Olay(OlayTuru.YeniIs,t.metin,t.id);
        }

        public Sonuc IsKabul(int isId)
        {
            var t = D.isler.Find(x => x.id == isId);
            if (D.batti || t?.durum != IsDurumu.Teklif || t.sonGun < D.gun || t.gecerliDakika <= 0)
                return Red("Bu teklif artık geçerli değil.");
            if (t.tur == IsTuru.Tamir)
            {
                if (TezgahtakiPc != null) return Red("Müşterinin kasası için tezgâhı boşalt.");
                var pc = new Bilgisayar { id = YeniId(), isId = t.id, ad = t.musteriAd+" • Servis", sistemKurulu = true };
                t.pcId = pc.id;
                D.pcler.Add(pc);
                foreach (var m in SistemListesi(1))
                {
                    var p = new Parca { id = YeniId(), modelId = m.id, musterinin = true };
                    D.parcalar.Add(p);
                    Bagla(pc,p);
                }
                ArizaVer(pc,t.gercekAriza,t.metin);
            }
            t.durum = IsDurumu.Kabul;
            return Sonuc.Tamam;
        }

        public Sonuc IsReddet(int isId)
        {
            var t = D.isler.Find(x => x.id == isId);
            if (D.batti || t?.durum != IsDurumu.Teklif) return Red("Yalnız bekleyen teklifleri reddedebilirsin.");
            t.durum = IsDurumu.Kacti;
            return Sonuc.Tamam;
        }

        void MusteriPcGonder(int pcId, bool teslim)
        {
            var pc = PcBul(pcId);
            if (pc == null) return;
            if (pc.masaId != 0) MasaBul(pc.masaId).pcId = 0;
            if (!teslim)
                foreach (var p in D.parcalar)
                    if (p.yerId == pcId && !p.musterinin) Depoya(p);
            D.parcalar.RemoveAll(p => p.yerId == pcId && (p.musterinin || p.yer == ParcaYeri.Bilgisayar));
            PcKaydiniSil(pc);
        }

        public Sonuc IsTeslim(int isId, int pcId)
        {
            var t = D.isler.Find(x => x.id == isId);
            var pc = PcBul(pcId);
            if (D.batti || t?.durum != IsDurumu.Kabul || t.sonGun < D.gun || pc == null || Mesgul(pc))
                return Red("Süresi dolmamış bir iş ve boş bir PC seç.");
            var o = Olc(pcId);
            if (!o.calisir || (t.tur == IsTuru.Tamir ? t.pcId != pcId : pc.isId != 0 || o.fps < t.enAzFps))
                return Red("Bilgisayar bu işin teslim şartlarını karşılamıyor.");
            t.durum = IsDurumu.Bitti;
            t.pcId = pcId;
            MusteriPcGonder(pcId,true);
            if (t.tur == IsTuru.Tamir) D.bugun.tamirGeliri += t.ucret;
            else D.bugun.satisGeliri += t.ucret;
            KasaDegistir(t.ucret);
            Olay(OlayTuru.IsBitti,$"{t.musteriAd} teslim aldı.",isId,t.ucret);
            return Sonuc.Tamam;
        }

        void IlanVer()
        {
            var m = Katalog.Parcalar[RastInt(0,Katalog.Parcalar.Count)];
            int fiyat = GuncelFiyat(m.id);
            var kusur = (int)m.tur < 8 && Rast() < .22f ? (KusurTuru)RastInt(1,4) : KusurTuru.Yok;
            D.ilanlar.Add(new Ilan { id = YeniId(), modelId = m.id, satici = SecMetin(Metinler.Isimler),
                metin = SecMetin(Metinler.Ilan), sonGun = D.gun+1, saglik = .75f+Rast()*.24f,
                kusur = kusur, pazarlikHakki = 3, istenen = (int)(fiyat*.76f), enDusuk = (int)(fiyat*(.53f+Rast()*.16f)) });
        }

        public Sonuc PazarlikYap(int ilanId, int teklif)
        {
            var i = D.ilanlar.Find(x => x.id == ilanId);
            if (D.batti || i == null || i.sonGun < D.gun || i.pazarlikHakki <= 0 || teklif <= 0 || teklif >= i.istenen)
                return Red("Geçerli bir ilan ve istenenin altında bir teklif seç.");
            // Satıcının reddi de tamamlanmış bir pazarlık turudur.
            i.pazarlikHakki--;
            if (teklif >= i.enDusuk)
            {
                i.istenen = teklif;
                i.cevap = "Hayırlı olsun, anlaştık!";
                i.pazarlikHakki = 0;
            }
            else i.cevap = i.pazarlikHakki > 0 ? "Biraz daha çıkarsan konuşuruz." : "Bu fiyattan aşağı inemem.";
            return Sonuc.Tamam;
        }

        public Sonuc IlanSatinAl(int ilanId)
        {
            var i = D.ilanlar.Find(x => x.id == ilanId);
            if (D.batti || i == null || i.sonGun < D.gun || i.istenen > D.para) return Red("İlan geçersiz veya kasada yeterli para yok.");
            D.parcalar.Add(new Parca { id = YeniId(), modelId = i.modelId, kusur = i.kusur, saglik = i.saglik, ikinciEl = true });
            D.ilanlar.Remove(i);
            D.bugun.parcaGideri += i.istenen;
            KasaDegistir(-i.istenen);
            return Sonuc.Tamam;
        }
    }
}
