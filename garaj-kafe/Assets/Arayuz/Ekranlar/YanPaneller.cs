using System.Linq;
using Kafe.Motor;
using Kafe.Ortak;
using UnityEngine;
using UnityEngine.UIElements;

namespace Kafe.Arayuz
{
    /// Tezgâhın yanında duran panel. Kökü boşlukta fareyi tutmaz, 3B parçalar tıklanabilir kalır.
    public sealed class ToplamaPaneli : Yuzey
    {
        static Bilgisayar Pc => B.O?.TezgahtakiPc;
        public ToplamaPaneli()
        {
            Kok.Sinif("ekran"); Kok.pickingMode = PickingMode.Ignore; var p = Kok.Kutu("kenar-panel koyu");
            var s = p.Kaydir("buyu"); Bol(s.contentContainer, Imza, Kur);
            Bol(p.Kutu("panel-alt"), () => "alt", b => b.Kutu.Tus("Tezgâhtan ayrıl", () => B.Y.ModaGec(OyunModu.Gezinti)));
        }
        static string Imza()
        {
            var p = Pc; if (B.O == null) return ""; string depo = string.Join(",", B.O.Depo().Select(x => x.id)), k = B.D.kaliplar.Count + "/" + depo;
            return p == null ? "yok/" + k + "/" + string.Join(",", B.D.pcler.Where(x => x.yer == PcYeri.Raf).Select(x => x.id)) : $"{p.id},{(int)p.yer},{p.isId},{p.sistemKurulu},{string.Join(".", p.parcaIdler)},{p.belirti},{p.arizaBiliniyor},{p.parcaIdler.Count(x => KusurBelli(x))}/{string.Join(",", B.D.masalar.Select(m => m.pcId))}/{k}";
        }

        static bool KusurBelli(int id) { var p = B.O.ParcaBul(id); return p != null && p.kusurBiliniyor && p.kusur != KusurTuru.Yok; }

        void Kur(Bolum b)
        {
            var k = b.Kutu; if (B.O == null) return; var pc = Pc; if (pc == null) { BosTezgah(k); Parca(b, k, 0); return; }
            int id = pc.id, takili = pc.parcaIdler.Count(x => x != 0); k.Yazi(Yazilar.PcAdi(pc), "baslik-2 tabela"); k.Yazi(takili == 8 ? "Bütün parçalar takılı." : $"{takili} / 8 parça takılı.", "soluk");
            for (int i = 0; i < 8; i++)
            {
                int pid = i < pc.parcaIdler.Length ? pc.parcaIdler[i] : 0; var r = k.Kutu("satir yuva"); r.Yazi(Yazilar.Ad((ParcaTuru)i), "yuva-ad soluk");
                bool kusurlu = KusurBelli(pid);
                r.Yazi(pid == 0 ? "Boş" : Yazilar.ParcaAdi(pid) + (kusurlu ? ", " + Yazilar.Kucuk(Yazilar.Ad(B.O.ParcaBul(pid).kusur)) : ""), "buyu " + (pid == 0 ? "soluk" : kusurlu ? "kalin kotu" : "kalin"));
            }
            Parca(b, k, id);
            b.Yazi(k, () => { var o = B.O.Olc(id); return o.calisir ? $"{o.fps} FPS, {o.watt} watt" : (o.fps > 0 ? $"Tahmini {o.fps} FPS, " : "") + (o.watt > 0 ? o.watt + " watt. " : "") + (string.IsNullOrEmpty(o.neden) ? "Henüz çalışmıyor." : o.neden); }, "kalin");
            b.Yazi(k, () => PcParcalari.Darbogaz(B.O.Olc(id)), "soluk");
            if (pc.isId != 0 || !string.IsNullOrEmpty(pc.belirti)) PcParcalari.Onarim(b, k, pc);

            if (!pc.sistemKurulu) k.Tus($"Sistemi kur ({KurmaSuresi(pc)} dakika)", () => B.Dene(B.O.SistemKur(id), "Sistem kuruldu. PC açılıyor!"), "dugme-ana").Durum(takili == 8, "Önce 8 parçayı da tak.");
            bool teshis = PcParcalari.OnceTeshis(pc);
            k.Tus("Test et", () => PcParcalari.Test(id)).Durum(pc.sistemKurulu && takili == 8 && !teshis, takili < 8 ? "Eksik parça var." : !pc.sistemKurulu ? "Önce sistemi kur." : "Önce teşhis yap.");
            if (pc.sistemKurulu && takili == 8 && !teshis) PcParcalari.TestNotu(b, k, id);
            void Rafa() => k.Tus("Rafa kaldır", () => B.Dene(B.O.PcTasi(id, PcYeri.Raf, 0), "PC rafta."));
            if (pc.isId != 0)
            {
                int isId = pc.isId; k.Yazi("Bu müşterinin PC'si.", "soluk"); var te = k.Tus("Müşteriye teslim et", () => { if (B.Dene(B.O.IsTeslim(isId, id))) B.Y.ModaGec(OyunModu.Gezinti); }, "dugme-ana");
                b.Canli(() => { var o = B.O.Olc(id); te.Durum(o.calisir, string.IsNullOrEmpty(o.neden) ? "Henüz çalışmıyor." : o.neden); }); Rafa(); return;
            }
            var bos = B.D.masalar.Where(m => m.pcId == 0).ToList();
            foreach (var m in bos) { int mid = m.id; PcParcalari.Tasima(b, k.Tus($"{Yazilar.MasaNo(mid)}. masaya koy", () => { if (B.Dene(B.O.PcTasi(id, PcYeri.Masa, mid), "PC masada, müşteriye hazır.")) B.Y.ModaGec(OyunModu.Gezinti); }), id, PcYeri.Masa, mid); }
            if (bos.Count == 0) k.Yazi("Boş masa yok.", "soluk"); Rafa();
        }

        /// Motordaki kural: diskin her üst kademesi kurulumu 4 dakika kısaltır.
        static int KurmaSuresi(Bilgisayar pc) => 20 - 4 * (Mathf.Max(1, Katalog.Bul(B.O.ParcaBul(pc.parcaIdler[(int)ParcaTuru.Disk])?.modelId)?.kademe ?? 1) - 1);

        static void Parca(Bolum b, VisualElement k, int pcId)
        {
            var o = k.Kutu("kart-koyu"); var ad = o.Yazi("", "kalin"); var ozellik = o.Yazi("", "soluk"); var ne = o.Yazi("");
            var neden = o.Yazi("", "kotu"); b.Canli(() =>
            {
                var p = B.O.ParcaBul(B.Y.VurgulananParcaId); var m = p == null ? null : Katalog.Bul(p.modelId); if (m == null) { ad.Yaz("Bir parçanın üstüne gel, ne olduğunu burada gör."); ozellik.YazGizle(""); ne.YazGizle(""); neden.YazGizle(""); return; }
                ad.Yaz(Yazilar.Ad(m.tur) + ": " + m.ad); ozellik.YazGizle(Yazilar.Ozellik(m)); ne.YazGizle(Yazilar.NeIseYarar(m.tur) + $" Sağlık {Yazilar.Yuzde(p.saglik)}."); string n = p.kusurBiliniyor && p.kusur != KusurTuru.Yok ? "Kusur: " + Yazilar.Ad(p.kusur) + ". " : "";
                if (pcId != 0 && p.yer == ParcaYeri.Depo) { var s = B.O.UyumKontrol(pcId, p.id); if (!s.ok) n += s.neden; } neden.YazGizle(n);
            });
        }

        static void BosTezgah(VisualElement k)
        {
            k.Yazi("Tezgâh boş", "baslik-2 tabela"); var kasalar = B.O.Depo(ParcaTuru.Kasa);
            if (kasalar.Count == 0) k.Yazi("Depoda kasa yok. Kişisel PC'nden parça sipariş et."); else k.Yazi("Yeni PC için önce bir kasa koy.");
            foreach (var p in kasalar) { int id = p.id; k.Tus(Yazilar.ModelAdi(p.modelId) + " koy", () => B.Dene(B.O.YeniPcBaslat(id), "Kasa tezgâhta. Anakartla devam et."), "dugme-ana"); }
            var raf = B.D.pcler.Where(p => p.yer == PcYeri.Raf).ToList(); if (raf.Count > 0) k.Yazi("Raftakiler", "baslik-3 kalin");
            foreach (var p in raf) { int id = p.id; k.Tus(Yazilar.PcAdi(p) + " al", () => B.Dene(B.O.PcTasi(id, PcYeri.Tezgah, 0))); }
            if (B.D.kaliplar.Count == 0) return; k.Yazi("Kalıpla topla", "baslik-3 kalin"); k.Yazi("Daha önce topladığın bir PC'nin aynısını tek seferde kurar.", "soluk");
            static string KalipAdi(string kl) => string.Join(" ve ", kl.Split('|').Select(Katalog.Bul).Where(m => m != null && m.tur is ParcaTuru.Islemci or ParcaTuru.EkranKarti).Select(m => m.ad));
            foreach (var kalip in B.D.kaliplar)
            {
                var kl = kalip; var ids = kl.Split('|'); var ad = KalipAdi(kl); var es = B.D.kaliplar.Where(x => x != kl && KalipAdi(x) == ad).Select(x => x.Split('|')).ToList();
                var eksik = ids.GroupBy(x => x).FirstOrDefault(g => B.O.Depo().Count(p => p.modelId == g.Key && !(p.kusurBiliniyor && p.kusur == KusurTuru.Bozuk)) < g.Count());
                k.Tus(ad == "" ? "Bu kalıpla topla" : ad, () => B.Dene(B.O.KalipliTopla(kl), "Parçalar takıldı. Şimdi sistemi kur.")).Durum(eksik == null, eksik == null ? "" : "Depoda yok: " + Yazilar.ModelAdi(eksik.Key) + ".");
                // Aynı işlemci ve kartla kurulmuş başka kalıp varsa ayrıldıkları parçalar yazılır.
                if (es.Count > 0) k.Yazi("Farkı: " + string.Join(", ", ids.Where(x => es.Any(y => !y.Contains(x))).Select(Yazilar.ModelAdi)) + ".", "soluk");
            }
        }
    }

    public sealed class MusteriPaneli : Yuzey
    {
        const float TamSabir = Ayar.EnCokSabir, AzSabir = Ayar.EnAzSabir / 3f;
        public MusteriPaneli()
        {
            Kok.Sinif("ekran alt-hizali"); Kok.pickingMode = PickingMode.Ignore;
            Bol(Kok.Kutu("konusma koyu"), () => B.O == null ? "" : B.Y.SeciliMusteriId + "/" + (B.O.MusteriBul(B.Y.SeciliMusteriId)?.durum) + "/" + string.Join("|", B.D.masalar.Select(m => $"{m.pcId},{m.musteriId},{(m.pcId == 0 ? 0 : B.O.Olc(m.pcId).fps)}")), Kur);
        }
        static string Oyun(int fps) => fps <= 45 ? "Hafif bir oyun" : fps <= 85 ? "Orta ağırlıkta bir oyun" : "Ağır, hızlı bir oyun";

        /// Motordaki eşikler: %70'in altında oturum en çok 25 dakika, en az 80 FPS ve %110'da bahşiş.
        static string Uygunluk(int fps, int enAz) => fps < Ayar.YavasEsigi * enAz ? "çok yavaş, erken kalkar" : fps < enAz ? "ona yavaş gelir" : fps >= Mathf.Max(Ayar.BahsisEnAzFps, enAz * Ayar.BahsisEsigi) ? "bahşiş bırakabilir" : "ona yeter";

        void Kur(Bolum b)
        {
            var k = b.Kutu; var m = B.O?.MusteriBul(B.Y.SeciliMusteriId); int id = B.Y.SeciliMusteriId;
            if (m == null || m.durum != MusteriDurumu.Kapida) { k.Yazi("Müşteri artık kapıda değil."); k.Tus("Kapat", () => B.Y.ModaGec(OyunModu.Gezinti)); return; }
            var r = k.Kutu("satir"); var sol = r.Kutu("buyu"); sol.Yazi($"{m.ad}, {Yazilar.Kucuk(Yazilar.Ad(m.tip))}", "baslik-3 kalin"); sol.Yazi(string.IsNullOrEmpty(m.replik) ? "Boş yer var mı?" : m.replik, "replik");
            sol.Yazi($"{Oyun(m.enAzFps)} için {Yazilar.Sure(m.istenenDakika)} oturmak istiyor.{(m.enAzFps > 0 ? $" En az {m.enAzFps} FPS bekliyor." : "")}"); if (m.ucret > 0) sol.Yazi($"Saati {Yazilar.Para(m.ucret)}'ye anlaştı."); b.Yazi(sol, () => { int s = Mathf.CeilToInt(B.O.MusteriBul(id)?.sabir ?? 0); return $"Yaklaşık {s} dakika daha bekler."; }, "soluk"); var c = sol.Ekle(new Cubuk());
            b.Canli(() => { float s = B.O.MusteriBul(id)?.sabir ?? 0; c.Deger(Mathf.Clamp01(s / TamSabir)).Uyari(s < AzSabir); });
            var sag = r.Kutu("konusma-sag"); int say = 0; b.Yazi(sag, () => B.D.sigortaAtik ? "Sigorta atık. " + B.O.SiradakiAdim : !B.D.dukkanAcik ? "Dükkân kapalı görünüyor." : "", "kotu");
            foreach (var x in B.D.masalar.Where(x => x.pcId != 0 && x.musteriId == 0).OrderByDescending(x => B.O.Olc(x.pcId).fps))
            {
                var pc = B.O.PcBul(x.pcId); if (pc == null) continue; say++; int mid = x.id; var o = B.O.Olc(x.pcId); bool yeter = o.fps >= m.enAzFps;
                sag.Tus($"Masa {Yazilar.MasaNo(mid)}: {(o.calisir ? o.fps + " FPS" : "çalışmıyor")}{(o.calisir ? ", " + Uygunluk(o.fps, m.enAzFps) : "")}", () => { if (B.Dene(B.O.MusteriOturt(id, mid))) B.Y.ModaGec(OyunModu.Gezinti); }, yeter && o.calisir ? "dugme-ana" : "")
                    .Durum(o.calisir && !pc.gunduzEgitimde, !o.calisir ? (string.IsNullOrEmpty(o.neden) ? "Bu PC çalışmıyor." : o.neden) : "Bu PC gündüz YZ eğitiyor.");
            }
            if (say == 0) sag.Yazi("Boş masa yok. Biri kalkana kadar bekletebilirsin.");
            sag.Tus("Beklesin", () => B.Y.ModaGec(OyunModu.Gezinti)); sag.Tus("Geri çevir", () => { if (B.Dene(B.O.MusteriGeriCevir(id))) B.Y.ModaGec(OyunModu.Gezinti); }).Onayli("Gönderilsin mi?");
        }
    }

    public sealed class PcPaneli : Yuzey
    {
        public PcPaneli()
        {
            Kok.Sinif("ekran"); Kok.pickingMode = PickingMode.Ignore; var p = Kok.Kutu("kenar-panel koyu");
            Bol(p.Kaydir("buyu").contentContainer, () => { var x = B.O?.PcBul(B.Y.SeciliPcId); return x == null ? "yok" : $"{x.id},{(int)x.yer},{x.isId},{x.arizaBiliniyor},{x.belirti},{(x.arizaBiliniyor ? (int)x.ariza : -1)}"; }, Kur);
            Bol(p.Kutu("panel-alt"), () => "alt", b => b.Kutu.Tus("Kapat", () => B.Y.ModaGec(OyunModu.Gezinti)));
        }
        void Kur(Bolum b)
        {
            var k = b.Kutu; int id = B.Y?.SeciliPcId ?? 0; var pc = B.O?.PcBul(id); if (pc == null) { k.Yazi("Bu PC artık burada değil.", "bos"); return; }
            k.Yazi(Yazilar.PcAdi(pc), "baslik-2 tabela"); b.Yazi(k, () => { var o = B.O.Olc(id); return o.calisir ? $"{o.fps} FPS, {o.watt} watt" : string.IsNullOrEmpty(o.neden) ? "Çalışmıyor." : o.neden; }, "kalin"); b.Yazi(k, () => PcParcalari.Darbogaz(B.O.Olc(id)), "soluk");
            b.Yazi(k, () => { var m = B.O.MusteriBul(B.O.MasaBul(B.O.PcBul(id)?.masaId ?? 0)?.musteriId ?? 0); return m == null ? "" : $"{m.ad} oynuyor, {Yazilar.Sure(m.kalanDakika)} kaldı." + (m.ucret > 0 ? $" Saati {Yazilar.Para(m.ucret)}." : ""); });
            PcParcalari.Onarim(b, k, pc);
            b.Yazi(k, () => PcParcalari.Kusurlar(id), "kotu"); var test = k.Tus("Test et", () => PcParcalari.Test(id)); b.Canli(() => { var p = B.O.PcBul(id); bool dolu = (B.O.MasaBul(p?.masaId ?? 0)?.musteriId ?? 0) != 0, teshis = PcParcalari.OnceTeshis(p); test.Durum(p != null && p.sistemKurulu && !dolu && !teshis, dolu ? "Müşteri oynuyor." : teshis ? "Önce teşhis yap." : "Önce sistemi kur."); });
            PcParcalari.TestNotu(b, k, id);
            if (pc.yer != PcYeri.Tezgah) PcParcalari.Tasima(b, k.Tus("Tezgâha al", () => { if (B.Dene(B.O.PcTasi(id, PcYeri.Tezgah, 0))) B.Y.ModaGec(OyunModu.Toplama, id); }), id, PcYeri.Tezgah); else k.Tus("Tezgâhta aç", () => B.Y.ModaGec(OyunModu.Toplama, id));
            if (pc.isId == 0) PcParcalari.Gorevler(b, k, id);
        }
    }
}
