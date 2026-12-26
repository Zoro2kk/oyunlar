using System;
using System.Linq;

namespace Kafe.Motor
{
    public sealed partial class Oyun
    {
        public Bilgisayar TezgahtakiPc => D.pcler.Find(x => x.yer == PcYeri.Tezgah);
        Parca Bilesen(Bilgisayar pc, ParcaTuru tur) => ParcaBul(pc.parcaIdler[(int)tur]);
        bool Mesgul(Bilgisayar pc) => pc.masaId != 0 && MasaBul(pc.masaId).musteriId != 0;

        static void Bagla(Bilgisayar pc, Parca p)
        {
            pc.parcaIdler[(int)Model(p).tur] = p.id;
            p.yer = ParcaYeri.Bilgisayar;
            p.yerId = pc.id;
        }

        public Sonuc YeniPcBaslat(int kasaParcaId)
        {
            var kasa = ParcaBul(kasaParcaId);
            if (D.batti || !Stok(kasa) || Model(kasa).tur != ParcaTuru.Kasa) return Red("Depodan boş bir kasa seç.");
            if (TezgahtakiPc != null) return Red("Önce tezgâhı boşalt.");
            var pc = new Bilgisayar { id = YeniId() };
            // Eski kayıtlardaki mevcut adları koru, aynı numarayı yeniden verme.
            do { pc.ad = "Garaj " + ++D.sonGarajNo; }
            while (D.pcler.Exists(p => p.ad == pc.ad));
            D.pcler.Add(pc);
            Bagla(pc,kasa);
            return Sonuc.Tamam;
        }

        static Sonuc Uyum(ParcaModeli[] m)
        {
            var anakart = m[1];
            if (m[0] == null) return Red("Önce kasayı yerleştir.");
            if (anakart == null && (m[2] != null || m[4] != null || m[5] != null)) return Red("Önce anakartı tak.");
            if (m[3] != null && m[2] == null) return Red("Önce işlemciyi tak.");
            if (m[2] != null && m[2].soket != anakart.soket) return Red("İşlemci soketi anakarta uymuyor.");
            if (m[4] != null && m[4].bellekTuru != anakart.bellekTuru) return Red("Bellek türü anakarta uymuyor.");
            if (m[5] != null && m[5].boyMm > m[0].enFazlaKartBoyu) return Red("Ekran kartı kasaya sığmıyor.");
            if (m[7] != null && m.Sum(x => x?.watt ?? 0)*6 > m[7].kapasiteWatt*5)
                return Red("Güç kaynağı yüzde yirmi payla bu sistemi besleyemez.");
            return Sonuc.Tamam;
        }

        ParcaModeli[] Modeller(Bilgisayar pc) => pc.parcaIdler.Select(id => Model(ParcaBul(id))).ToArray();

        public Sonuc UyumKontrol(int pcId, int parcaId)
        {
            var pc = PcBul(pcId);
            var p = ParcaBul(parcaId);
            if (D.batti || pc?.yer != PcYeri.Tezgah || !(Stok(p) || (p?.musterinin == true && p.yer == ParcaYeri.Depo && p.yerId == pc.id)))
                return Red("Tezgâhtaki bilgisayarı ve uygun bir depo parçasını seç.");
            var m = Modeller(pc);
            int i = (int)Model(p).tur;
            if (i < 1 || i >= 8 || m[i] != null) return Red("Bu parça için boş yuva yok.");
            m[i] = Model(p);
            return Uyum(m);
        }
        public Sonuc ParcaTak(int pcId, int parcaId)
        {
            var sonuc = UyumKontrol(pcId,parcaId);
            if (!sonuc.ok) return sonuc;
            var pc = PcBul(pcId);
            var p = ParcaBul(parcaId);
            // Depoya sökülen riskli parçanın kaynak PC kimliği kayıtla korunur.
            if (ArizaParcasi(pc.planAriza) == Model(p).tur && p.yerId != pc.id && p.kusur != KusurTuru.Bozuk)
                PlaniKapat(pc,true);
            Bagla(pc,p);
            if (pc.ariza != ArizaTuru.Yok && ArizaParcasi(pc.ariza) == Model(p).tur && p.kusur != KusurTuru.Bozuk)
                Onarildi(pc);
            if (pc.isId != 0 && !pc.arizaBiliniyor && pc.ariza != ArizaTuru.Yok) Ilerle(10);
            return Sonuc.Tamam;
        }
        void PcKaydiniSil(Bilgisayar pc)
        {
            // Planlı arızanın sökülen parçası, aynı kasaya geri takılmayı
            // ayırt etmek için kaynak kimliğini yalnız kasa varken tutar.
            foreach (var p in D.parcalar)
                if (p.yer == ParcaYeri.Depo && p.yerId == pc.id && !p.musterinin) Depoya(p);
            D.pcler.Remove(pc);
        }

        public Sonuc ParcaCikar(int pcId, ParcaTuru tur)
        {
            var pc = PcBul(pcId);
            if (D.batti || pc?.yer != PcYeri.Tezgah || (uint)tur >= 8) return Red("Tezgâhtan bir bileşen seç.");
            var p = Bilesen(pc,tur);
            if (p == null) return Red("Yuva zaten boş.");
            if (tur == ParcaTuru.Kasa)
            {
                if (pc.isId != 0 || pc.parcaIdler.Skip(1).Any(x => x != 0)) return Red("Önce kendi kasandaki diğer parçaları çıkar.");
                PcKaydiniSil(pc);
            }
            else
            {
                var m = Modeller(pc);
                m[(int)tur] = null;
                if (!Uyum(m).ok) return Red("Önce bu parçaya bağlı bileşenleri çıkar.");
            }
            pc.parcaIdler[(int)tur] = 0;
            Depoya(p);
            if (p.musterinin || ArizaParcasi(pc.planAriza) == tur) p.yerId = pc.id;
            if (tur == ParcaTuru.Disk && pc.isId == 0) pc.sistemKurulu = false;
            if (pc.ariza != ArizaTuru.Yok && !pc.arizaBiliniyor) Ilerle(20);
            return Sonuc.Tamam;
        }

        public Sonuc SistemKur(int pcId)
        {
            var pc = PcBul(pcId);
            if (D.batti || pc?.yer != PcYeri.Tezgah || pc.sistemKurulu || pc.parcaIdler.Contains(0))
                return Red("Kurulum için sekiz parçayı tezgâhta tamamla.");
            if (D.sigortaAtik) return Red("Önce sigortayı kaldır.");
            var m = Modeller(pc);
            var kontrol = Uyum(m);
            if (!kontrol.ok) return kontrol;
            pc.sistemKurulu = true;
            string kalip = string.Join("|",m.Select(x => x.id));
            if (!D.kaliplar.Contains(kalip)) D.kaliplar.Add(kalip);
            Ilerle(20 - 4*(m[6].kademe-1));
            return Sonuc.Tamam;
        }

        static int Kare(ParcaModeli[] m, float carpan) =>
            (int)(Math.Min(m[2].guc,m[5].guc)*m[4].guc*carpan);

        public PcOlcumu Olc(int pcId)
        {
            var pc = PcBul(pcId);
            var o = new PcOlcumu { neden = "Bilgisayar bulunamadı.", darbogaz = "" };
            if (pc == null) return o;
            var m = Modeller(pc);
            o.watt = m.Sum(x => x?.watt ?? 0);
            o.yzGucu = m[5]?.yzGucu ?? 0;
            o.kartBellegiGB = m[5]?.kartBellegiGB ?? 0;
            if (m.Contains(null)) { o.neden = "Eksik parça var."; return o; }
            o.neden = Uyum(m).neden;
            if (o.neden.Length > 0) return o;
            o.darbogaz = m[2].guc <= m[5].guc ? "İşlemci" : "Ekran kartı";
            o.fps = Kare(m,ModulFpsCarpani(pc)*pc.parcaIdler.Min(id => ParcaBul(id).saglik));
            if (pc.ariza != ArizaTuru.Yok) o.neden = pc.belirti;
            else if (!pc.sistemKurulu) o.neden = "Sistem kurulmamış.";
            else if (pc.parcaIdler.Any(id => ParcaBul(id).kusur == KusurTuru.Bozuk)) o.neden = "Bir parça çalışmıyor.";
            else o.calisir = true;
            return o;
        }

        public Sonuc PcTestEt(int pcId)
        {
            var pc = PcBul(pcId);
            if (D.batti || D.sigortaAtik || pc == null || !pc.sistemKurulu || pc.parcaIdler.Contains(0) || Mesgul(pc))
                return Red("Test için boş, kurulu ve elektrik alan bir PC seç.");
            if (pc.ariza != ArizaTuru.Yok && !pc.arizaBiliniyor) return Red("Önce teşhis yap.");
            foreach (int id in pc.parcaIdler) ParcaBul(id).kusurBiliniyor = true;
            if (pc.sonTestGunu != D.gun)
            {
                VakaEkle(VakaTuru.PcTesti);
                pc.sonTestGunu = D.gun;
            }
            var sonuc = Olc(pcId);
            Olay(OlayTuru.Bilgi,sonuc.calisir ? $"Test sonucu {sonuc.fps} FPS." : "Test başarısız. " + sonuc.neden,pcId);
            return Sonuc.Tamam;
        }

        public Sonuc KalipliTopla(string kalip)
        {
            if (D.batti || TezgahtakiPc != null || !D.kaliplar.Contains(kalip) || kalip == null)
                return Red("Boş tezgâh ve kayıtlı bir kalıp gerekli.");
            var ids = kalip.Split('|');
            if (ids.Length != 8) return Red("Kalıp eksik.");
            var stok = ids.Select(id => D.parcalar.Where(p => Stok(p) && p.modelId == id)
                .OrderBy(p => p.kusurBiliniyor && p.kusur != KusurTuru.Yok)
                .ThenByDescending(p => p.saglik).FirstOrDefault()).ToArray();
            for (int i = 0; i < 8; i++)
                if (Model(stok[i])?.tur != (ParcaTuru)i) return Red("Kalıbın bütün parçaları depoda olmalı.");
            var kontrol = Uyum(stok.Select(Model).ToArray());
            if (!kontrol.ok) return kontrol;
            YeniPcBaslat(stok[0].id);
            var pc = TezgahtakiPc;
            for (int i = 1; i < 8; i++) Bagla(pc,stok[i]);
            return Sonuc.Tamam;
        }

        public Sonuc PcTasi(int pcId, PcYeri yer, int masaId)
        {
            var pc = PcBul(pcId);
            if (D.batti || pc == null || Mesgul(pc) || (uint)yer > 2 || pc.yer == yer && pc.masaId == masaId)
                return Red("Boş bir bilgisayar ve farklı bir yer seç.");
            if (yer == PcYeri.Tezgah && TezgahtakiPc != null) return Red("Tezgâh dolu.");
            var masa = MasaBul(masaId);
            if (yer == PcYeri.Masa)
            {
                if (masa == null || masa.pcId != 0 || pc.isId != 0 || !Olc(pcId).calisir)
                    return Red("Boş bir masa ve çalışan kendi bilgisayarın gerekli.");
                var ekran = masa.ekranId == 0 ? Depo(ParcaTuru.Ekran).FirstOrDefault() : ParcaBul(masa.ekranId);
                var klavye = masa.klavyeId == 0 ? Depo(ParcaTuru.KlavyeFare).FirstOrDefault() : ParcaBul(masa.klavyeId);
                if (ekran == null || klavye == null) return Red("Masa için ekran ve klavye-fare gerekli.");
                masa.ekranId = ekran.id;
                masa.klavyeId = klavye.id;
                ekran.yer = klavye.yer = ParcaYeri.Masa;
                ekran.yerId = klavye.yerId = masa.id;
                masa.pcId = pcId;
            }
            if (pc.masaId != 0) MasaBul(pc.masaId).pcId = 0;
            pc.yer = yer;
            pc.masaId = yer == PcYeri.Masa ? masaId : 0;
            if (yer == PcYeri.Masa) HattiKontrolEt(false);
            return Sonuc.Tamam;
        }

        public Sonuc MasaEkipmanDegistir(int masaId, int parcaId)
        {
            var masa = MasaBul(masaId);
            var p = ParcaBul(parcaId);
            if (D.batti || masa == null || masa.musteriId != 0 || !Stok(p))
                return Red("Boş masa ve depodan ekipman seç.");
            var tur = Model(p).tur;
            if (tur != ParcaTuru.Ekran && tur != ParcaTuru.KlavyeFare)
                return Red("Yalnız ekran veya klavye-fare takılabilir.");
            bool ekran = tur == ParcaTuru.Ekran;
            var eski = ParcaBul(ekran ? masa.ekranId : masa.klavyeId);
            if (eski != null) Depoya(eski);
            if (ekran) masa.ekranId = p.id;
            else masa.klavyeId = p.id;
            p.yer = ParcaYeri.Masa;
            p.yerId = masa.id;
            HattiKontrolEt(false);
            return Sonuc.Tamam;
        }

        public Sonuc MasaEkle(int masaSetiParcaId)
        {
            var p = ParcaBul(masaSetiParcaId);
            if (D.batti || D.masalar.Count >= 3 || !Stok(p) || Model(p).tur != ParcaTuru.MasaSeti)
                return Red("Garaja en fazla üç masa sığar ve her yeni masa için set gerekir.");
            var masa = new Masa { id = YeniId() };
            D.masalar.Add(masa);
            p.yer = ParcaYeri.Masa;
            p.yerId = masa.id;
            return Sonuc.Tamam;
        }

        public Sonuc GeceGoreviAyarla(int pcId, KartGorevi gorev)
        {
            var pc = PcBul(pcId);
            if (D.batti || pc == null || pc.isId != 0 || (uint)gorev > 2) return Red("Geçerli bir kart görevi seç.");
            pc.geceGorevi = gorev;
            return Sonuc.Tamam;
        }
        public Sonuc GunduzEgitimAyarla(int pcId, bool egitimde)
        {
            var pc = PcBul(pcId);
            if (D.batti || pc == null || pc.isId != 0 || Mesgul(pc)) return Red("Boş bir bilgisayar seç.");
            pc.gunduzEgitimde = egitimde;
            return Sonuc.Tamam;
        }
    }
}
