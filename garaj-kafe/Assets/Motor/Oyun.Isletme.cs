using System;
using System.Collections.Generic;
using System.Linq;

namespace Kafe.Motor
{
    public sealed partial class Oyun
    {
        static Sonuc Red(string neden) => Sonuc.Hata(neden);
        static ParcaModeli Model(Parca p) => Katalog.Bul(p?.modelId);
        bool Stok(Parca p) => p != null && p.yer == ParcaYeri.Depo && !p.musterinin && p.id != D.yz.kisiselKartParcaId;

        public int GuncelFiyat(string modelId)
        {
            var m = Katalog.Bul(modelId);
            if (m == null) return 0;
            return m.tur == ParcaTuru.Islemci || m.tur == ParcaTuru.EkranKarti
                ? (int)Math.Round(m.fiyat * DonanimFiyatCarpani) : m.fiyat;
        }

        public int BorcSiniri => Ayar.Limit;
        public Sonuc BorcAl(int tutar)
        {
            if (D.batti || tutar <= 0 || tutar > BorcSiniri-D.borc) return Red("Kredi tutarı geçersiz veya sınırı aşıyor.");
            D.borc += tutar;
            KasaDegistir(tutar);
            return Sonuc.Tamam;
        }
        public Sonuc BorcOde(int tutar)
        {
            if (D.batti || tutar <= 0 || tutar > D.borc || tutar > D.para) return Red("Ödeme kasayı veya borcu aşıyor.");
            D.borc -= tutar;
            KasaDegistir(-tutar);
            if (D.borc <= BorcSiniri) D.sinirAsimGunu = 0;
            return Sonuc.Tamam;
        }
        void KasaDegistir(int fark)
        {
            D.para += fark;
            if (D.para < 0) { D.borc -= D.para; D.para = 0; }
            Olay(OlayTuru.Para, $"{fark:+0;-0;0} TL", miktar:fark);
        }
        public Sonuc UcretAyarla(int saatlik)
        {
            if (D.batti || saatlik < Ayar.EnAz || saatlik > Ayar.EnCok) return Red("Saat ücreti 30 ile 120 TL arasında olmalı.");
            D.saatUcreti = saatlik;
            return Sonuc.Tamam;
        }
        public Sonuc DukkanAcKapa(bool acik)
        {
            if (D.batti) return Red("Oyun bitti.");
            D.dukkanAcik = acik;
            return Sonuc.Tamam;
        }
        public float HizCarpani => Math.Max(.55f, 1 - Math.Max(0,D.yorgunluk-70)*.015f);
        public int KargoUcreti(bool hizli) => !D.ilkKargoKullanildi ? 0 : hizli ? Ayar.Ekspres : Ayar.Kargo;

        public Sonuc SiparisVer(IList<string> modelIdler, bool hizli)
        {
            if (D.batti || modelIdler == null || modelIdler.Count == 0) return Red("Sepete parça ekle.");
            var s = new Siparis { tutar = KargoUcreti(hizli), varisGun = D.gun,
                varisDakika = D.dakika + (!D.ilkKargoKullanildi ? 10 : hizli ? 30 : 120) };
            foreach (var id in modelIdler)
            {
                int fiyat = GuncelFiyat(id);
                if (fiyat == 0) return Red("Sepette tanınmayan parça var.");
                if (fiyat > D.para-s.tutar) return Red("Kargo dahil tutar kasayı aşıyor.");
                s.modelIdler.Add(id);
                s.tutar += fiyat;
            }
            s.id = YeniId();
            D.siparisler.Add(s);
            D.ilkKargoKullanildi = true;
            D.bugun.parcaGideri += s.tutar;
            KasaDegistir(-s.tutar);
            foreach (string id in s.modelIdler)
                D.parcalar.Add(new Parca { id = YeniId(), modelId = id, yer = ParcaYeri.Yolda, yerId = s.id });
            return Sonuc.Tamam;
        }
        void KargoGetir(bool gece)
        {
            foreach (var s in D.siparisler)
            {
                if (s.durum != SiparisDurumu.Yolda || (!gece && s.varisGun == D.gun && s.varisDakika > D.dakika)) continue;
                s.durum = SiparisDurumu.Kapida;
                foreach (var p in D.parcalar)
                    if (p.yer == ParcaYeri.Yolda && p.yerId == s.id) p.yer = ParcaYeri.Kutuda;
                Olay(OlayTuru.KargoGeldi,"Kargo kapıda!",s.id);
            }
        }
        public Sonuc KargoAc(int siparisId)
        {
            var s = D.siparisler.Find(x => x.id == siparisId);
            if (D.batti || s?.durum != SiparisDurumu.Kapida) return Red("Bu kargo kapıda değil.");
            s.durum = SiparisDurumu.Acildi;
            foreach (var p in D.parcalar)
                if (p.yer == ParcaYeri.Kutuda && p.yerId == s.id) Depoya(p);
            return Sonuc.Tamam;
        }
        static void Depoya(Parca p) { p.yer = ParcaYeri.Depo; p.yerId = 0; }
        public List<Parca> Depo(ParcaTuru? tur = null) => D.parcalar.FindAll(p => Stok(p) && (!tur.HasValue || Model(p).tur == tur));

        public List<Parca> TakilabilirParcalar(ParcaTuru tur)
        {
            var liste = Depo(tur);
            var pc = TezgahtakiPc;
            if (pc?.isId > 0)
                foreach (var p in D.parcalar)
                    if (p.musterinin && p.yer == ParcaYeri.Depo && p.yerId == pc.id && Model(p).tur == tur)
                        liste.Add(p);
            return liste;
        }

        public int ParcaSatisDegeri(int parcaId) => SatisDegeri(parcaId,false);
        int SatisDegeri(int parcaId, bool kontrol)
        {
            var p = ParcaBul(parcaId);
            if (p == null || p.musterinin) return 0;
            // İlanın en düşük pazarlık fiyatı %53. İkinci el geri alımında
            // ilan tarihinden sonraki kur değişimi de ani arbitraj yaratmasın.
            var m = Model(p);
            bool endeksli = m.tur == ParcaTuru.Islemci || m.tur == ParcaTuru.EkranKarti;
            int taban = p.ikinciEl && endeksli ? (int)(m.fiyat * .8f) : GuncelFiyat(p.modelId);
            float oran = (kontrol || p.kusurBiliniyor) && p.kusur != KusurTuru.Yok ? .15f : p.ikinciEl ? .52f : .65f;
            return (int)(taban * p.saglik * oran);
        }
        public Sonuc ParcaSat(int parcaId)
        {
            var p = ParcaBul(parcaId);
            if (D.batti || !Stok(p)) return Red("Yalnız kendi depo parçalarını satabilirsin.");
            int tutar = SatisDegeri(parcaId,true);
            if (!p.kusurBiliniyor && p.kusur != KusurTuru.Yok)
            {
                D.itibar = Math.Max(0,D.itibar - .01f);
                Olay(OlayTuru.Uyari,$"Alıcı gizli kusuru fark etti. {tutar} TL ödedi, itibarın biraz düştü.");
            }
            D.parcalar.Remove(p);
            D.bugun.satisGeliri += tutar;
            KasaDegistir(tutar);
            return Sonuc.Tamam;
        }
    }
}
