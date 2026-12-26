using System.Collections.Generic;
using System.Linq;

namespace Kafe.Motor
{
    public sealed partial class Oyun
    {
        static bool Kullanilabilir(Parca p) => !p.kusurBiliniyor || p.kusur == KusurTuru.Yok;
        bool KargoYolda => D.siparisler.Any(s => s.durum == SiparisDurumu.Yolda);
        string KargoAdimi => D.dakika >= UykuBasi && !D.siparisler.Any(s =>
            s.durum == SiparisDurumu.Yolda && s.varisGun == D.gun && s.varisDakika < GunSonu)
            ? "Kargon yolda, uyuyup sabah açabilirsin." : "Kargon yolda, gelmesini bekle.";

        // Aynı modelden depoda kaç tane olursa olsun her yuva için bir tane yeter.
        // Seçenekleri birlikte dene: örneğin ucuz anakart eldeki belleğe uymayabilir.
        List<ParcaModeli> Eksikler(Bilgisayar pc, Masa masa, ParcaModeli[] plan = null)
        {
            var set = pc == null ? new ParcaModeli[8] : Modeller(pc);
            var stok = new HashSet<string>();
            foreach (var p in D.parcalar)
                if (Kullanilabilir(p) && (Stok(p) || (pc != null && p.musterinin &&
                    p.yer == ParcaYeri.Depo && p.yerId == pc.id))) stok.Add(p.modelId);

            var eksik = new List<ParcaModeli>();
            if (set.Contains(null))
            {
                int Bedel(ParcaModeli m) => stok.Contains(m.id) ? 0 : GuncelFiyat(m.id);
                var aday = new ParcaModeli[8][];
                var taban = new int[9];
                for (int i=7;i>=0;i--)
                {
                    taban[i] = taban[i+1];
                    if (set[i] != null) continue;
                    aday[i] = Katalog.Parcalar.Where(m => (int)m.tur == i).OrderBy(Bedel).ToArray();
                    taban[i] += Bedel(aday[i][0]);
                }
                int enAz = int.MaxValue;
                void Dene(int i, int tutar)
                {
                    if (tutar + taban[i] >= enAz) return;
                    if (i == 8)
                    {
                        enAz = tutar;
                        if (plan != null) set.CopyTo(plan,0);
                        eksik.Clear();
                        for (int j=0;j<8;j++)
                            if (aday[j] != null && Bedel(set[j]) > 0) eksik.Add(set[j]);
                        return;
                    }
                    if (aday[i] == null) { Dene(i+1,tutar); return; }
                    foreach (var m in aday[i])
                    {
                        if (tutar + Bedel(m) + taban[i+1] >= enAz) break;
                        set[i] = m;
                        if (Uyum(set).ok) Dene(i+1,tutar+Bedel(m));
                    }
                    set[i] = null;
                }
                Dene(0,0);
                // Takılı güç kaynağı eksik parçalar için yetersiz olabilir.
                if (enAz == int.MaxValue) return null;
            }
            if (masa != null)
            {
                void Ekipman(int id, ParcaTuru tur)
                {
                    if (id == 0 && !Depo(tur).Any(Kullanilabilir))
                        eksik.Add(Katalog.Parcalar.Where(m => m.tur == tur).OrderBy(m => GuncelFiyat(m.id)).First());
                }
                Ekipman(masa.ekranId,ParcaTuru.Ekran);
                Ekipman(masa.klavyeId,ParcaTuru.KlavyeFare);
            }
            return eksik;
        }

        bool ButceYeter(List<ParcaModeli> liste) => liste.Count == 0 ||
            liste.Sum(m => GuncelFiyat(m.id)) + KargoUcreti(false) <= D.para;
        static string SiparisAdimi(List<ParcaModeli> liste) => liste.Count == 10
            ? "Mağazadan sekiz uyumlu kasa parçası, ekran ve klavye-fare sipariş et."
            : $"Mağazadan eksik {liste.Count} parçayı sipariş et: {string.Join(", ",liste.Select(m => Metinler.ParcaAdi(m.tur) + (m.kademe == 1 ? "" : $" ({m.ad})")))}.";

        string SermayeAdimi()
        {
            var t = D.isler.Find(x => x.durum == IsDurumu.Teklif && x.gercekAriza == ArizaTuru.Yazilim);
            if (t != null) return $"{t.musteriAd} adlı müşterinin {t.ucret} TL'lik yazılım işini kabul et, parça masrafı yok.";
            return D.borc < BorcSiniri ? "Sermaye için yazılım işi takip et veya Kasa uygulamasından borç al."
                : "Sermaye için yazılım işi takip et.";
        }

        bool RaftaBekler(Bilgisayar pc, Masa masa)
        {
            if (pc.yer != PcYeri.Raf) return false;
            bool hazir = pc.isId == 0 && Olc(pc.id).calisir;
            var liste = Eksikler(pc,hazir ? masa : null);
            return liste != null && !ButceYeter(liste);
        }

        public string SiradakiAdim
        {
            get
            {
                if (D.batti) return "Yeni oyuna başlarken miras araştırmanı seç.";
                if (D.sigortaAtik)
                {
                    if (YukWatt(false) <= D.hatWatt) return "Panodan sigortayı kaldır.";
                    if (DagitikAcik() && D.pcler.Any(p => p.moduller.Contains("dagitik")))
                        return "Hattın yükünü azaltmak için dağıtık eğitimin yetkisini kapat.";
                    if (D.pcler.Any(p => p.gunduzEgitimde && !Mesgul(p))) return "Hattın yükünü azaltmak için gündüz eğitimini kapat.";
                    return D.pcler.Any(p => p.yer == PcYeri.Masa && !Mesgul(p))
                        ? "Hattın yükünü azaltmak için boş bir PC’yi rafa kaldır." : "Müşterilerin masadan kalkmasını bekle.";
                }
                if (D.sabah.var) return "Sabah raporunu inceleyip kapat.";
                if (D.dakika >= GunSonu) return "Bayılmadan önce yatağa gidip uyu.";
                if (D.siparisler.Any(s => s.durum == SiparisDurumu.Kapida)) return "Kapıdaki kargoyu açıp parçaları depoya al.";
                if (D.dukkanAcik && D.musteriler.Any(m => m.durum == MusteriDurumu.Kapida) &&
                    D.masalar.Any(m => m.musteriId == 0 && PcBul(m.pcId)?.gunduzEgitimde == false && Olc(m.pcId).calisir))
                    return "Kapıdaki müşteriyi boş bir masaya oturt.";
                if (D.borc > BorcSiniri && D.para > 0) return "Haciz riskini azaltmak için bankaya borç öde.";
                var masa = D.masalar.FirstOrDefault(m => m.pcId == 0);
                var pc = TezgahtakiPc ?? D.pcler.FirstOrDefault(p => p.ariza != ArizaTuru.Yok && !RaftaBekler(p,masa));
                if (pc != null)
                {
                    if (pc.ariza != ArizaTuru.Yok)
                    {
                        if (!pc.arizaBiliniyor) return "Arızanın kaynağını öğrenmek için teşhis yap.";
                        if (pc.ariza == ArizaTuru.Yazilim && !pc.parcaIdler.Contains(0)) return "Yazılım onarımını çalıştır.";
                        if (pc.yer != PcYeri.Tezgah) return "Arızalı kasayı tezgâha taşı.";
                        if (pc.ariza != ArizaTuru.Yazilim && Bilesen(pc,ArizaParcasi(pc.ariza)) != null)
                            return "Teşhiste çıkan arızalı parçayı sök.";
                    }
                    const string raf = "Servis işi alabilmek için kasayı rafa taşı.";
                    if (pc.parcaIdler.Contains(0))
                    {
                        var plan = new ParcaModeli[8];
                        var liste = Eksikler(pc,null,plan);
                        if (liste == null) return "Yetersiz güç kaynağını sök.";
                        // Yerine yenisi gereken güç kaynağını tekrar taktırma.
                        for (int i=1;i<8;i++)
                        {
                            if (pc.parcaIdler[i] != 0) continue;
                            var model = plan[i];
                            if (TakilabilirParcalar(model.tur).Any(x => x.modelId == model.id &&
                                Kullanilabilir(x) && UyumKontrol(pc.id,x.id).ok))
                                return $"{Metinler.ParcaAdi(model.tur)}: {model.ad} parçasını tak.";
                        }
                        if (KargoYolda) return KargoAdimi;
                        return ButceYeter(liste) ? SiparisAdimi(liste) : raf;
                    }
                    if (!pc.sistemKurulu) return "Sekiz parça tamam, şimdi sistemi kur.";
                    if (pc.parcaIdler.Any(id => ParcaBul(id).kusurBiliniyor && ParcaBul(id).kusur == KusurTuru.Bozuk))
                        return "Bozuk parçayı söküp sağlamını tak.";
                    if (!Olc(pc.id).calisir) return "Kusurlu parçayı bulmak için PC’yi test et.";
                    if (pc.isId != 0) return "Onardığın bilgisayarı müşteriye teslim et.";
                    if (D.isler.Any(t => t.durum == IsDurumu.Kabul && t.tur == IsTuru.Satis && t.enAzFps <= Olc(pc.id).fps))
                        return "Hazırladığın kasayı satış siparişine teslim et.";
                    if (D.yz.vakalar[(int)VakaTuru.PcTesti] == 0 && Arastirmalar.Bul("performans") != null)
                        return "İlk araştırma için bilgisayarı test et.";
                    if (masa == null) return "Tezgâhı boşaltmak için hazır kasayı rafa taşı.";
                    var ekipman = Eksikler(pc,masa);
                    if (ekipman.Count > 0) return KargoYolda ? KargoAdimi : ButceYeter(ekipman) ? SiparisAdimi(ekipman) : raf;
                    return "Çalışan bilgisayarı boş masaya taşı.";
                }
                if (D.dakika >= UykuBasi)
                {
                    if (KargoYolda) return KargoAdimi;
                    return D.pcler.Any(p => p.isId == 0 && Olc(p.id).calisir)
                        ? "Gece görevlerini ayarlayıp uyu." : "Yarın dinç başlamak için yatağa gidip uyu.";
                }
                var rafPc = D.pcler.Where(p => p.yer == PcYeri.Raf).ToList();
                var uygun = rafPc.FirstOrDefault(p => !RaftaBekler(p,masa) && (p.isId != 0 || masa != null));
                if (uygun != null) return $"Raftaki {uygun.ad} kasasını tezgâha alıp kontrol et.";
                if (rafPc.Any(p => RaftaBekler(p,masa)) && !KargoYolda &&
                    D.isler.Any(t => t.durum == IsDurumu.Teklif && t.gercekAriza == ArizaTuru.Yazilim)) return SermayeAdimi();
                if (D.pcler.Any(p => p.yer == PcYeri.Masa))
                {
                    if (!D.dukkanAcik) return "Müşteri almak için kafeyi aç.";
                    if (D.pcler.Where(p => p.yer == PcYeri.Masa).All(p => p.gunduzEgitimde)) return "Müşteri almak için bir masanın gündüz eğitimini kapat.";
                    if (EgitimBaslatilabilir("performans").ok) return "Kişisel bilgisayardan performans analizi eğitimini başlat.";
                    return D.isler.Any(t => t.durum == IsDurumu.Teklif) ? "Kapıyı takip et, boş vaktinde iş tekliflerine bak." : "Kapıyı takip et.";
                }
                if (KargoYolda) return KargoAdimi;
                if (rafPc.Count > 0) return SermayeAdimi();
                var ilk = new ParcaModeli[8];
                var eksik = Eksikler(null,masa,ilk);
                if (!ButceYeter(eksik)) return SermayeAdimi();
                if (eksik.Count > 0) return SiparisAdimi(eksik);
                return Depo(ParcaTuru.Kasa).Count > 1 ? $"Depodaki {ilk[0].ad} kasasını tezgâha koy." : "Depodaki kasayı tezgâha koy.";
            }
        }
    }
}
