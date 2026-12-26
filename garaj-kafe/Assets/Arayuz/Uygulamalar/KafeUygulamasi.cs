using System.Linq;
using Kafe.Motor;
using UnityEngine;
using UnityEngine.UIElements;

namespace Kafe.Arayuz
{
    /// Bir PC'nin görev ve durum satırları; Kafe uygulaması ve PC inceleme paneli birlikte kullanır.
    public static class PcParcalari
    {
        public const int ModulYuvasi = 3;
        public const string MasaDoluYazisi = "Garaja üç masadan fazlası sığmaz.";
        public static bool MasaDolu => B.D.masalar.Count >= 3;
        public static readonly string[] GorevAdlari = { "Gececi müşteri", "YZ eğitimi", "Açık YZ işleri" };

        public static string Durum(Bilgisayar pc)
        {
            if (pc == null) return "";
            if (!string.IsNullOrEmpty(pc.belirti)) return pc.belirti;
            if (pc.arizaBiliniyor && pc.ariza != ArizaTuru.Yok) return Yazilar.Ad(pc.ariza) + ".";
            var o = B.O.Olc(pc.id); if (!o.calisir) return string.IsNullOrEmpty(o.neden) ? "Çalışmıyor." : o.neden;
            return pc.gunduzEgitimde ? "Gündüz YZ eğitiminde, müşteriye kapalı." : "Sağlam.";
        }
        public static string Darbogaz(PcOlcumu o) => string.IsNullOrEmpty(o.darbogaz) ? "" : $"Bu PC'yi en çok {Yazilar.Kucuk(o.darbogaz)} yavaşlatıyor. Hızlansın istiyorsan önce onu değiştir.";

        /// PC'nin istenen yere neden taşınamadığı; engel yoksa boş.
        public static string Tasinamaz(int pcId, PcYeri yer, int masaId = 0)
        {
            var pc = B.O.PcBul(pcId); if (pc == null) return "PC yok."; if ((B.O.MasaBul(pc.masaId)?.musteriId ?? 0) != 0) return "Müşteri oynuyor.";
            if (yer == PcYeri.Tezgah && B.O.TezgahtakiPc != null) return "Tezgâh dolu."; if (yer != PcYeri.Masa) return "";
            var o = B.O.Olc(pcId); if (!o.calisir) return string.IsNullOrEmpty(o.neden) ? "PC çalışmıyor." : o.neden; var m = B.O.MasaBul(masaId);
            if (m != null && m.ekranId == 0 && B.O.Depo(ParcaTuru.Ekran).Count == 0) return "Bu masaya ekran lazım. Mağaza'dan al.";
            return m != null && m.klavyeId == 0 && B.O.Depo(ParcaTuru.KlavyeFare).Count == 0 ? "Bu masaya klavye ve fare lazım. Mağaza'dan al." : "";
        }
        public static void Tasima(Bolum b, Tus t, int pcId, PcYeri yer, int masaId = 0) => b.Canli(() => { var n = Tasinamaz(pcId, yer, masaId); t.Durum(n == "", n); });

        /// Şikâyet, teşhis ve yazılım onarımı; imzada belirti, arizaBiliniyor ve ariza(biliniyorsa) olmalı.
        public static void Onarim(Bolum b, VisualElement k, Bilgisayar pc)
        {
            int id = pc.id; bool sorun = !string.IsNullOrEmpty(pc.belirti), belli = pc.arizaBiliniyor && pc.ariza != ArizaTuru.Yok;
            k.Yazi("Sorun var mı?", "baslik-3 kalin"); k.Yazi(sorun ? pc.belirti : "Şikâyet yok.", sorun ? "kotu" : "");
            if (!sorun)
            {
                // Arıza tahmini "yazılımı yarın bozulabilir" dediyse arıza çıkmadan bakım yapılabilir.
                var bak = k.Tus($"Yazılım bakımı yap ({Ayar.TeshissizOnarDakika} dakika)", () => B.Dene(B.O.YazilimOnar(id)));
                b.Canli(() => { bool dolu = (B.O.MasaBul(B.O.PcBul(id)?.masaId ?? 0)?.musteriId ?? 0) != 0; var ek = Sokulen(id); bak.Durum(!dolu && ek == "", dolu ? "Müşteri oynuyor." : ek); });
                b.Canli(() => bak.Goster(B.D.yz.oneriler.Exists(o => o.arastirmaId == "ariza" && o.hedefId == id && (int)o.deger == (int)ArizaTuru.Yazilim && string.IsNullOrEmpty(o.ek) && o.gun >= B.D.gun - 1))); return;
            }
            if (!belli)
            {
                k.Tus($"Teşhis et ({Ayar.TeshisDakika} dakika)", () => { if (!B.Dene(B.O.Teshis(id))) return; var p = B.O.PcBul(id); if (p != null && p.arizaBiliniyor) B.Mesaj("Teşhis: " + Yazilar.Ad(p.ariza) + "."); }, "dugme-ana");
                var tz = k.Tus($"Teşhissiz yazılımı onar ({Ayar.TeshissizOnarDakika} dakika)", () => B.Dene(B.O.YazilimOnar(id))); b.Canli(() => { var ek = Sokulen(id); tz.Durum(ek == "", ek); }); k.Yazi("Sorun yazılımda değilse onarım başlamaz.", "soluk"); return;
            }
            k.Yazi("Teşhis: " + Yazilar.Ad(pc.ariza) + ".", "kalin");
            if (pc.ariza == ArizaTuru.Yazilim) { var on = k.Tus($"Yazılımı onar ({Ayar.YazilimOnarDakika} dakika)", () => B.Dene(B.O.YazilimOnar(id)), "dugme-ana"); b.Canli(() => { var ek = Sokulen(id); on.Durum(ek == "", ek); }); }
            else k.Yazi("Tezgâhta arızalı parçayı sök, yerine sağlamını tak.");
        }

        /// Yazılım onarımı sekiz parça ister; sökülen varsa adını söyler.
        static string Sokulen(int pcId)
        {
            var pc = B.O.PcBul(pcId); if (pc == null) return ""; var l = pc.parcaIdler.Select((x, i) => (x, i)).Where(t => t.x == 0).Select(t => Yazilar.Kucuk(Yazilar.Ad((ParcaTuru)t.i))).ToList();
            return l.Count == 0 ? "" : "Önce sökülen parçayı geri tak: " + string.Join(", ", l) + ".";
        }

        /// PC'de testle ortaya çıkmış kusurlar; yoksa boş.
        public static string Kusurlar(int pcId)
        {
            var l = B.O.PcBul(pcId)?.parcaIdler.Select(x => B.O.ParcaBul(x)).Where(p => p != null && p.kusurBiliniyor && p.kusur != KusurTuru.Yok)
                .Select(p => Yazilar.ParcaAdi(p.id) + ", " + Yazilar.Kucuk(Yazilar.Ad(p.kusur))).ToList();
            return l == null || l.Count == 0 ? "" : "Kusurlu parça: " + string.Join("; ", l) + ".";
        }
        /// Test et düğmesi: motorun sonucuna bulunan kusuru ekler.
        public static void Test(int pcId) { if (!B.Dene(B.O.PcTestEt(pcId))) return; var n = Kusurlar(pcId); if (n != "") B.Mesaj(n, true); }

        /// Masadaki ekran ve klavye-fare; depoda başka modeli varsa değiştirme düğmesi ve katkısı.
        public static void Ekipman(Bolum b, VisualElement k, Masa masa)
        {
            int mid = masa.id; bool secenek = false;
            foreach (var tur in new[] { ParcaTuru.Ekran, ParcaTuru.KlavyeFare })
            {
                var eski = Katalog.Bul(B.O.ParcaBul(tur == ParcaTuru.Ekran ? masa.ekranId : masa.klavyeId)?.modelId);
                var r = k.Kutu("satir ic-satir"); var o = r.Kutu("buyu"); o.Yazi(Yazilar.Ad(tur) + ": " + (eski?.ad ?? "yok")); if (Yazilar.Etki(eski) != "") o.Yazi(Yazilar.Etki(eski), "soluk");
                var l = B.O.Depo(tur).Where(p => p.modelId != eski?.id && !(p.kusurBiliniyor && p.kusur == KusurTuru.Bozuk)).GroupBy(p => p.modelId)
                    .Select(g => g.OrderByDescending(p => p.saglik).First()).OrderByDescending(p => Katalog.Bul(p.modelId)?.kademe ?? 0).Take(2).ToList();
                if (l.Count == 0) continue; secenek = true; var sag = r.Kutu("kart-sag");
                foreach (var p in l)
                {
                    int id = p.id; var m = Katalog.Bul(p.modelId); var t = sag.Tus(Yazilar.ModelAdi(p.modelId) + " tak", () => B.Dene(B.O.MasaEkipmanDegistir(mid, id), eski == null ? "Masaya takıldı." : "Takıldı. Eskisi depoda."));
                    b.Canli(() => t.Durum((B.O.MasaBul(mid)?.musteriId ?? 0) == 0, "Müşteri oynuyor.")); sag.Yazi(Yazilar.Etki(m) == "" ? "Ek katkısı yok." : Yazilar.Etki(m), "soluk");
                }
            }
            if (!secenek) k.Yazi("Daha iyisini Mağaza'dan alırsan burada takarsın.", "soluk");
        }

        /// Seçili görevlerle bu gecenin elektrik yükü; istenen durumda değilse boş.
        public static string GeceYuku(bool asim)
        {
            if (B.O == null) return ""; int w = B.O.GeceYuku(), hat = B.D.hatWatt; if (w > hat != asim) return "";
            return $"Bu gece: {Yazilar.Tam(w)} / {Yazilar.Tam(hat)} watt." + (asim ? " Sigorta atar! Sayı sınırın altına inene kadar PC'leri Gececi müşteri görevine al." : "");
        }

        public static void TestNotu(Bolum b, VisualElement k, int pcId)
            => b.Yazi(k, () => (B.O.PcBul(pcId)?.sonTestGunu ?? 0) == B.D.gun ? "Bugünkü testi YZ araştırmasına sayıldı, yarın yine sayılır." : "Her PC'nin günde bir testi YZ araştırmasına sayılır.", "soluk");
        /// Şikâyeti olan PC teşhisten önce test edilmez.
        public static bool OnceTeshis(Bilgisayar pc) => pc != null && !pc.arizaBiliniyor && !string.IsNullOrEmpty(pc.belirti);

        public static void Gorevler(Bolum b, VisualElement k, int pcId)
        {
            k.Yazi("Gece ne yapsın?", "baslik-3 kalin");
            b.Secenek(k, GorevAdlari, () => (int)(B.O.PcBul(pcId)?.geceGorevi ?? 0), i => B.Dene(B.O.GeceGoreviAyarla(pcId, (KartGorevi)i)));
            b.Yazi(k, () => (B.O.PcBul(pcId)?.geceGorevi ?? KartGorevi.Musteri) switch
            {
                KartGorevi.Musteri => B.O.PcBul(pcId)?.yer != PcYeri.Masa ? "Masada olmadığı için gececi alamaz."
                    : $"Gececiye açık. Garajda gecede en çok {Mathf.Max(1, B.D.masalar.Count / 3)} gececi kalır, diğer kartları YZ eğitimine verebilirsin.",
                KartGorevi.Egitim => "Ekran kartı sabaha kadar YZ eğitir.",
                _ => "Ekran kartı biten YZ'leri çalıştırır."
            }, "soluk");
            b.Yazi(k, () => GeceYuku(false), "soluk"); b.Yazi(k, () => GeceYuku(true), "kotu kalin");
            k.Yazi("Gündüz ne yapsın?", "baslik-3 kalin");
            b.Secenek(k, new[] { "Müşteriye açık", "YZ eğitsin" }, () => (B.O.PcBul(pcId)?.gunduzEgitimde ?? false) ? 1 : 0, i => B.Dene(B.O.GunduzEgitimAyarla(pcId, i == 1)));
        }
    }

    public sealed class KafeUygulamasi : Uygulama
    {
        public override string Ad => "Kafe"; public override IkonTuru Simge => IkonTuru.Kafe; public override Vector2 Boyut => new Vector2(1420, 860);
        public override int Bekleyen => B.D?.pcler.Count(p => p.isId == 0 && !string.IsNullOrEmpty(p.belirti)) ?? 0;
        int secili;

        public KafeUygulamasi()
        {
            var ust = Kok.Kutu("satir ust-serit sarar"); Bol(ust, () => "u", UstKur);
            var ana = Kok.Kutu("satir buyu"); var sol = ana.Kaydir("kafe-liste");
            Bol(sol.contentContainer, () => B.D == null ? "" : secili + "/" + string.Join("|", B.D.masalar.Select(m => $"{m.id},{m.pcId},{m.musteriId},{m.ekranId},{m.klavyeId}")) + EkipmanImza()
                + "/" + string.Join("|", B.D.pcler.Select(p => $"{p.id},{(int)p.yer},{p.ad}")) + "/" + B.O.Depo(ParcaTuru.MasaSeti).Count, ListeKur);
            var sag = ana.Kaydir("yan-panel buyu");
            Bol(sag.contentContainer, () =>
            {
                var p = B.O?.PcBul(secili); if (p == null) return "yok" + (B.D?.pcler.Count ?? 0);
                return $"{p.id},{(int)p.yer},{p.masaId},{p.isId},{string.Join(";", p.moduller)}/{string.Join("|", B.D.masalar.Select(m => m.id + ":" + m.pcId + ":" + m.ekranId + ":" + m.klavyeId))}{EkipmanImza()}/{string.Join("|", B.D.yz.arastirmalar.Select(a => a.bitti))}";
            }, DetayKur);
        }
        static string EkipmanImza() => "/" + string.Join(",", B.O.Depo(ParcaTuru.Ekran).Concat(B.O.Depo(ParcaTuru.KlavyeFare)).Select(p => p.id));
        public override void YeniOyun() { base.YeniOyun(); secili = 0; }
        public override void Acildi() { if (B.O?.PcBul(secili) == null) secili = B.D?.pcler.FirstOrDefault()?.id ?? 0; }

        void UstKur(Bolum b)
        {
            var k = b.Kutu;
            var a = k.Kutu("blok"); a.Yazi("Dükkân", "soluk");
            b.Secenek(a, new[] { "Açık", "Kapalı" }, () => B.D?.dukkanAcik ?? true ? 0 : 1, i => B.Dene(B.O.DukkanAcKapa(i == 0), i == 0 ? "Dükkân açık." : "Dükkân kapalı. Yeni müşteri gelmez."));
            var u = k.Kutu("blok"); u.Yazi("Saat ücreti", "soluk"); var r = u.Kutu("satir");
            void Ucret(int fark) { int y = Mathf.Clamp(B.D.saatUcreti + fark, Ayar.EnAz, Ayar.EnCok); if (y == B.D.saatUcreti) B.Mesaj($"Ücret {Ayar.EnAz} ile {Ayar.EnCok} TL arasında olabilir.", true); else B.Dene(B.O.UcretAyarla(y)); }
            r.Tus("-5", () => Ucret(-5), "dugme-kucuk"); b.Yazi(r, () => Yazilar.Para(B.D?.saatUcreti ?? 0), "etiket tabela"); r.Tus("+5", () => Ucret(5), "dugme-kucuk");
            b.Yazi(u, () => (B.D?.saatUcreti ?? 60) > 75 ? "Pahalı: az kişi gelir." : (B.D?.saatUcreti ?? 60) < 50 ? "Ucuz: çok kişi gelir, az kazandırır." : "Mahalleye göre normal.", "soluk");
            b.Yazi(u, () => B.D != null && B.D.musteriler.Any(m => m.durum != MusteriDurumu.Cikiyor && m.ucret > 0 && m.ucret != B.D.saatUcreti) ? "Şu anki müşteriler eski ücretini öder." : "", "soluk");
            var e = k.Kutu("blok blok-genis"); b.Yazi(e, () => B.D?.sigortaAtik ?? false ? "Elektrik hattı: elektrik kesik" : $"Elektrik hattı, şu an: {Yazilar.Tam(B.O?.ToplamWatt ?? 0)} / {Yazilar.Tam(B.D?.hatWatt ?? 0)} watt", "kalin");
            var c = e.Ekle(new Cubuk()); b.Canli(() => { float o = (float)(B.O?.ToplamWatt ?? 0) / Mathf.Max(1, B.D?.hatWatt ?? 1); c.Deger(o).Uyari(o > 0.85f); });
            b.Yazi(e, () => B.D?.sigortaAtik ?? false ? "Sigorta attı! " + B.O.SiradakiAdim : PcParcalari.GeceYuku(false), "soluk");
            b.Yazi(e, () => PcParcalari.GeceYuku(true), "kotu kalin");
            var i2 = k.Kutu("blok blok-genis"); b.Yazi(i2, () => "Mahalledeki adın: " + Yazilar.Yuzde(B.D?.itibar ?? 0), "kalin");
            var ic = i2.Ekle(new Cubuk()); b.Canli(() => ic.Deger(B.D?.itibar ?? 0)); i2.Yazi("Memnun müşteri adını yükseltir, daha çok kişi gelir.", "soluk");
        }

        void ListeKur(Bolum b)
        {
            if (B.D == null) return; int no = 0;
            foreach (var m in B.D.masalar)
            {
                no++; var masa = m; var pc = B.O.PcBul(m.pcId);
                if (pc == null)
                {
                    var k = b.Kutu.Kutu("kart"); k.Yazi("Masa " + no, "baslik-3 kalin");
                    k.Yazi("Boş. " + (m.ekranId == 0 ? "Ekran yok. " : "") + (m.klavyeId == 0 ? "Klavye ve fare yok." : ""), "soluk"); PcParcalari.Ekipman(b, k, m);
                }
                else Satir(b, pc, "Masa " + no, m.musteriId);
            }
            foreach (var p in B.D.pcler.Where(x => x.yer != PcYeri.Masa)) Satir(b, p, p.yer == PcYeri.Tezgah ? "Tezgâh" : "Raf", 0);
            var set = B.O.Depo(ParcaTuru.MasaSeti).FirstOrDefault();
            if (set != null) { int id = set.id; b.Kutu.Tus("Depodaki masayı kur", () => B.Dene(B.O.MasaEkle(id), "Yeni masa kuruldu."), "dugme-ana").Durum(!PcParcalari.MasaDolu, PcParcalari.MasaDoluYazisi); }
            else b.Kutu.Yazi(PcParcalari.MasaDolu ? PcParcalari.MasaDoluYazisi : "Yeni masa için Mağaza'dan masa takımı al.", "aciklama");
        }

        void Satir(Bolum b, Bilgisayar pc, string yer, int musteriId)
        {
            int id = pc.id; var d = new Button(() => { secili = id; B.Kirli = true; }); d.RemoveFromClassList("unity-button"); d.Sinif("kart kart-tikla"); b.Kutu.Add(d);
            d.EnableInClassList("kart-secili", secili == id);
            d.Yazi($"{yer}: {Yazilar.PcAdi(pc)}" + (pc.isId != 0 ? " (müşterinin)" : ""), "baslik-3 kalin");
            b.Yazi(d, () => { var o = B.O.Olc(id); var p = B.O.PcBul(id); return (o.calisir ? o.fps + " FPS. " : "") + PcParcalari.Durum(p); });
            if (musteriId != 0) b.Yazi(d, () => { var m = B.O.MusteriBul(musteriId); return m == null ? "" : $"{m.ad} oynuyor, {Yazilar.Sure(m.kalanDakika)} kaldı."; }, "soluk");
        }

        void DetayKur(Bolum b)
        {
            var k = b.Kutu; var pc = B.O?.PcBul(secili);
            if (pc == null) { k.Yazi(B.D != null && B.D.pcler.Count == 0 ? "Henüz PC'n yok. Mağazadan parça al, tezgâhta topla." : "Soldan bir PC seç.", "bos"); return; }
            int id = pc.id; k.Yazi(Yazilar.PcAdi(pc), "baslik-2 tabela");
            b.Yazi(k, () => { var o = B.O.Olc(id); return o.calisir ? $"{o.fps} FPS, {o.watt} watt, YZ gücü {Yazilar.Kesir(o.yzGucu)}, kart belleği {o.kartBellegiGB} GB" : string.IsNullOrEmpty(o.neden) ? "Çalışmıyor." : o.neden; }, "kalin");
            b.Yazi(k, () => PcParcalari.Darbogaz(B.O.Olc(id)));
            b.Yazi(k, () => "Durum: " + PcParcalari.Durum(B.O.PcBul(id))); b.Yazi(k, () => PcParcalari.Kusurlar(id), "kotu");

            k.Yazi("Yeri", "baslik-3 kalin"); var y = k.Kutu("satir sarar");
            if (pc.yer != PcYeri.Tezgah) PcParcalari.Tasima(b, y.Tus("Tezgâha al", () => B.Dene(B.O.PcTasi(id, PcYeri.Tezgah, 0), "PC tezgâhta.")), id, PcYeri.Tezgah);
            if (pc.yer != PcYeri.Raf) PcParcalari.Tasima(b, y.Tus("Rafa kaldır", () => B.Dene(B.O.PcTasi(id, PcYeri.Raf, 0), "PC rafta.")), id, PcYeri.Raf);
            if (pc.isId == 0) foreach (var m in B.D.masalar.Where(m => m.pcId == 0)) { int mid = m.id; PcParcalari.Tasima(b, y.Tus($"{Yazilar.MasaNo(mid)}. masaya koy", () => B.Dene(B.O.PcTasi(id, PcYeri.Masa, mid), "PC masada.")), id, PcYeri.Masa, mid); }
            if (pc.isId != 0) { k.Yazi("Bu PC tamir için geldi, kafede çalışmaz.", "aciklama"); return; }

            var masasi = pc.yer == PcYeri.Masa ? B.O.MasaBul(pc.masaId) : null; if (masasi != null) { k.Yazi("Masasında ne var?", "baslik-3 kalin"); PcParcalari.Ekipman(b, k, masasi); }
            PcParcalari.Gorevler(b, k, id);

            int dolu = pc.moduller.Sum(x => Mathf.Max(1, Arastirmalar.Bul(x)?.yuva ?? 1));
            k.Yazi($"YZ modülleri ({dolu} / {PcParcalari.ModulYuvasi} yuva dolu)", "baslik-3 kalin");
            foreach (var x in pc.moduller) { var mid = x; var r = k.Kutu("satir ic-satir"); r.Yazi(Yazilar.YzAdi(x) + ", " + Mathf.Max(1, Arastirmalar.Bul(x)?.yuva ?? 1) + " yuva", "buyu"); r.Tus("Çıkar", () => B.Dene(B.O.ModulCikar(id, mid), "Modül çıkarıldı.")); }
            var uygun = Arastirmalar.Hepsi.Where(t => t.yuva > 0 && (B.O.ArastirmaDurumuBul(t.id)?.bitti ?? false) && !pc.moduller.Contains(t.id)).ToList();
            foreach (var t in uygun)
            {
                var tid = t.id; var r = k.Kutu("satir ic-satir"); var o = r.Kutu("buyu"); o.Yazi(Yazilar.YzAdi(tid) + ", " + t.yuva + " yuva"); o.Yazi(t.gorunenSonuc, "soluk");
                r.Tus("Tak", () => B.Dene(B.O.ModulTak(id, tid), "Modül takıldı."), "dugme-ana").Durum(dolu + t.yuva <= PcParcalari.ModulYuvasi, "Yer yok.");
            }
            if (uygun.Count == 0 && pc.moduller.Count == 0) k.Yazi("Takılacak modül yok. YZ Laboratuvarı'nda bir araştırma bitince buraya gelir.", "soluk");
        }
    }
}
