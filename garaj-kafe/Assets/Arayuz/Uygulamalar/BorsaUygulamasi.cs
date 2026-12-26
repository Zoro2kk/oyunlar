using System.Collections.Generic;
using System.Linq;
using Kafe.Motor;
using UnityEngine;
using UnityEngine.UIElements;

namespace Kafe.Arayuz
{
    /// Borsa. Hissenin gizli dönemi ve haberin doğruluğu burada okunmaz.
    public sealed class BorsaUygulamasi : Uygulama
    {
        public override string Ad => "Borsa"; public override IkonTuru Simge => IkonTuru.Borsa; public override Vector2 Boyut => new Vector2(1640, 880);
        public override string TanitimAnahtari => "borsa";
        public override string[] Tanitim => new[]
        {
            "Hisse, bir şirketin küçük bir parçasıdır; fiyatı gün içinde iner çıkar, ucuzken alıp pahalıyken satarsan kazanırsın.",
            "Her alım satımda küçük bir kesinti ödersin ve haberlerin bir kısmı yalnızca söylentidir, o yüzden gelişigüzel alıp satmak zarar ettirir.",
            "Buradaki şirketler hayalîdir; kira ve borç paranı değil, kaybetsen de dükkânı batırmayacak parayı kullan."
        };
        const float Ac = 600f, Kapa = 1080f; const int GunlukNokta = 33;
        string secili = "", adet = "1", butce = "500"; int aralik; CizgiGrafik grafik;

        public BorsaUygulamasi()
        {
            Bol(Kok.Kutu("satir ust-serit sarar"), () => "u", b =>
            {
                b.Yazi(b.Kutu, () => B.O?.BorsaAcik ?? false ? "Borsa açık, 18:00'de kapanır." : "Borsa kapalı. Saat 10:00 ile 18:00 arasında alıp satabilirsin.", "kalin ust-yazi");
                b.Yazi(b.Kutu, () => "Kasa " + Yazilar.Para(B.D?.para ?? 0), "etiket tabela"); b.Yazi(b.Kutu, () => "Hisselerin " + Yazilar.Para(B.O?.PortfoyDegeri ?? 0), "kalin ust-yazi");
            });
            var ana = Kok.Kutu("satir buyu");
            Bol(ana.Kaydir("hisse-liste").contentContainer, () => B.D == null ? "" : secili + string.Join(",", B.D.borsa.hisseler.Select(h => h.kod)), HisseKur);
            var orta = ana.Kutu("buyu"); var gk = orta.Kutu("kart buyu");
            Bol(gk.Kutu("satir"), () => secili, b =>
            {
                b.Yazi(b.Kutu, () => B.O?.HisseBul(secili)?.ad ?? "Hisse seç", "baslik-2 tabela buyu");
                b.Secenek(b.Kutu, new[] { "Bugün", "90 gün" }, () => aralik, i => aralik = i);
            });
            grafik = gk.Ekle(new CizgiGrafik()); grafik.Sinif("buyu");
            Bol(orta.Kutu("kart"), () => secili + (B.O?.HisseBul(secili) == null), EmirKur);
            var sag = ana.Kutu("yan-panel genis-panel"); var hs = sag.Kaydir("buyu");
            Bol(hs.contentContainer, () => { var l = B.D?.borsa.haberler; return l == null ? "" : l.Count + "/" + (l.Count > 0 ? l[l.Count - 1].metin : ""); }, HaberKur);
            Bol(sag.Kutu("panel-alt"), () => (B.O?.ArastirmaDurumuBul("borsa")?.bitti ?? false) + "", BotKur);
        }
        public override void YeniOyun() { base.YeniOyun(); secili = ""; adet = "1"; butce = "500"; aralik = 0; }

        public override void Yenile(bool zorla)
        {
            if (secili == "" && B.D != null && B.D.borsa.hisseler.Count > 0) secili = B.D.borsa.hisseler[0].kod;
            base.Yenile(zorla); GrafikYaz();
        }

        static float Degisim(Hisse h) => h == null || h.acilis <= 0 ? 0 : h.fiyat / h.acilis - 1f;
        void HisseKur(Bolum b)
        {
            if (B.D == null) return; if (B.D.borsa.hisseler.Count == 0) b.Kutu.Yazi("Borsada hisse yok.", "bos");
            foreach (var h0 in B.D.borsa.hisseler)
            {
                var kod = h0.kod; var d = new Button(() => { secili = kod; B.Kirli = true; }); d.RemoveFromClassList("unity-button"); d.Sinif("kart kart-tikla"); b.Kutu.Add(d);
                d.EnableInClassList("kart-secili", kod == secili); d.Yazi(h0.ad, "baslik-3 kalin");
                b.Yazi(d, () => { var h = B.O.HisseBul(kod); return h == null ? kod : $"{kod}  {Yazilar.Kesir(h.fiyat, 2)} TL  {Yazilar.IsaretliYuzde(Degisim(h))}"; });
                var m = d.Ekle(new MiniCizgi()); b.Canli(() => m.Yukle(B.O.HisseBul(kod)?.gunIci));
                b.Yazi(d, () => { var h = B.O.HisseBul(kod); return h != null && h.adet > 0 ? $"Sende {Yazilar.Tam(h.adet)} adet" : ""; }, "soluk");
            }
        }

        void GrafikYaz()
        {
            var h = B.O?.HisseBul(secili); var d = h == null ? new List<float>() : aralik == 0 ? h.gunIci : h.kapanislar; float a = 0, u = 100;
            if (d != null && d.Count > 0) { a = d.Min(); u = d.Max(); if (aralik == 0) { a = Mathf.Min(a, h.acilis); u = Mathf.Max(u, h.acilis); } float p = Mathf.Max((u - a) * 0.12f, u * 0.01f); a = Mathf.Max(0, a - p); u += p; }
            d ??= new List<float>(); var s = new CizgiGrafik.Seri { Renk = Renkler.Mavi, D = d }; System.Func<float, string> y = v => Yazilar.Kesir(v, 2);
            if (aralik == 0)
            {
                s.SonX = Mathf.Clamp01((d.Count - 1) / (GunlukNokta - 1f));
                grafik.Yukle(new[] { s }, a, u, y, x => "Saat " + Yazilar.Saat(Ac + x * (Kapa - Ac)), new[] { (0f, "10:00"), (0.25f, "12:00"), (0.5f, "14:00"), (0.75f, "16:00"), (1f, "18:00") }, null, h != null && d.Count > 0 ? h.acilis : float.NaN);
            }
            else
            {
                int n = Mathf.Max(1, d.Count - 1);
                grafik.Yukle(new[] { s }, a, u, y, x => { int g = Mathf.RoundToInt((1f - x) * n); return g == 0 ? "Son kapanış" : g + " gün önceki kapanış"; }, new[] { (0f, d.Count > 1 ? n + " gün önce" : ""), (1f, "Son kapanış") });
            }
        }

        void EmirKur(Bolum b)
        {
            var k = b.Kutu; if (B.O?.HisseBul(secili) == null) { k.Yazi("Alıp satmak için soldan bir hisse seç.", "bos"); return; } var kod = secili;
            b.Yazi(k, () =>
            {
                var h = B.O.HisseBul(kod); if (h == null || h.adet <= 0) return "Bu hisseden sende yok.";
                float kar = B.O.EmirTutari(kod, h.adet, false) - h.ortalamaMaliyet * h.adet; return $"Sende {Yazilar.Tam(h.adet)} adet var, ortalama {Yazilar.Kesir(h.ortalamaMaliyet, 2)} TL'ye aldın. Şimdi satsan yaklaşık {Yazilar.Para(Mathf.Abs(kar))} {(kar >= 0 ? "kâr" : "zarar")}.";
            }, "kalin");
            var r = k.Kutu("satir sarar"); r.Yazi("Adet", "ust-yazi"); var a = r.Alan(adet, 6, v => adet = v, "alan-kisa", true);
            void Yaz(int n) { adet = Mathf.Max(0, n) + ""; a.SetValueWithoutNotify(adet); }
            foreach (int n0 in new[] { 1, 10, 50 }) { int n = n0; r.Tus("+" + n, () => Yaz(Yazilar.Oku(adet) + n), "dugme-kucuk"); }
            r.Tus("Alabildiğim kadar", () => Yaz(EnCokAlinan(kod)), "dugme-kucuk"); r.Tus("Elimdekilerin hepsi", () => Yaz(B.O.HisseBul(kod)?.adet ?? 0), "dugme-kucuk");
            var t = k.Kutu("satir sarar"); var al = t.Tus("Al", () => B.Dene(B.O.HisseAl(kod, Yazilar.Oku(adet))), "dugme-ana");
            var sat = t.Tus("Sat", () => B.Dene(B.O.HisseSat(kod, Yazilar.Oku(adet))));
            b.Canli(() =>
            {
                int n = Yazilar.Oku(adet), elde = B.O.HisseBul(kod)?.adet ?? 0, tut = n > 0 ? B.O.EmirTutari(kod, n, true) : 0, get = n > 0 ? B.O.EmirTutari(kod, n, false) : 0; bool acik = B.O.BorsaAcik;
                string ortak = !acik ? "Borsa kapalı." : n <= 0 ? "Adet yaz." : "";
                al.Metin(n > 0 ? $"Al, {Yazilar.Para(tut)} öde" : "Al").Durum(ortak == "" && tut <= B.D.para, ortak != "" ? ortak : Yazilar.Para(tut - B.D.para) + " eksiğin var.");
                sat.Metin(n > 0 ? $"Sat, {Yazilar.Para(get)} al" : "Sat").Durum(ortak == "" && n <= elde, ortak != "" ? ortak : "Elinde o kadar yok.");
            });
            k.Yazi("Tutarlara kesinti dahildir. Çok büyük emir fiyatı senin aleyhine oynatır.", "soluk");
        }
        static int EnCokAlinan(string kod)
        {
            var h = B.O.HisseBul(kod); if (h == null || h.fiyat <= 0 || B.D.para <= 0) return 0;
            int a = 0, u = Mathf.Min(999999, Mathf.CeilToInt(B.D.para / h.fiyat) + 1);
            while (a < u) { int o = (a + u + 1) / 2; if (B.O.EmirTutari(kod, o, true) <= B.D.para) a = o; else u = o - 1; }
            return a;
        }

        void HaberKur(Bolum b)
        {
            b.Kutu.Yazi("Haberler", "baslik-2 tabela"); var l = B.D?.borsa.haberler; if (l == null || l.Count == 0) { b.Kutu.Yazi("Henüz haber yok.", "bos"); return; }
            foreach (var h in l.AsEnumerable().Reverse().Take(25))
            {
                var o = b.Kutu.Kutu("haber"); o.Yazi((h.gun == B.D.gun ? "Bugün" : h.gun + ". gün") + " " + Yazilar.Saat(h.dakika) + (string.IsNullOrEmpty(h.kod) ? "" : ", " + (B.O.HisseBul(h.kod)?.ad ?? h.kod)), "soluk"); o.Yazi(h.metin);
            }
        }

        /// Önce tasfiye; başarılıysa yetki de kapanır ki bot boşuna kart gücü harcamasın.
        static Sonuc BotuKapat() { var s = B.O.BotButcesi(0); return s.ok ? B.O.YetkiAyarla("borsa", Yetki.Kapali) : s; }
        void BotKur(Bolum b)
        {
            var k = b.Kutu; k.Yazi("Borsa botu", "baslik-3 kalin");
            if (!(B.O?.ArastirmaDurumuBul("borsa")?.bitti ?? false)) { k.Yazi("YZ Laboratuvarı'nda Borsa botu araştırması bitince senin yerine alıp satabilir.", "soluk"); return; }
            b.Yazi(k, () => { var x = B.D.borsa; return x.botButce <= 0 ? "Bütçesi yok, çalışmıyor." : $"Bütçe {Yazilar.Para(x.botButce)}, şimdiki değeri {Yazilar.Para(B.O.BotDegeri)}."; });
            b.Yazi(k, () => { var x = B.D.borsa; float g = B.O.BotDegeri - x.botGunBasi; return $"Bugün {Yazilar.IsaretliPara(x.botButce > 0 ? g : 0)}, baştan beri {Yazilar.IsaretliPara(x.botToplamKar)}."; }, "kalin");
            b.Yazi(k, () => B.D.borsa.botDurdu ? "Zarar sınırına geldi, bugünlük durdu." : (B.O.ArastirmaDurumuBul("borsa")?.yetki ?? Yetki.Kapali) == Yetki.Kapali ? "Yetkisi kapalı. YZ Laboratuvarı'ndan aç." : "", "kotu");
            var r = k.Kutu("satir"); r.Alan(butce, 7, v => butce = v, "alan-kisa", true); var ay = r.Tus("Bütçeyi ayarla", () => B.Dene(B.O.BotButcesi(Yazilar.Oku(butce)), "Botun bütçesi " + Yazilar.Para(Yazilar.Oku(butce)) + "."), "dugme-ana");
            b.Canli(() => ay.Durum(Yazilar.Oku(butce) > 0, "Tutar yaz."));
            b.Yazi(k, () => { var l = B.D.borsa.hisseler.Where(h => h.botAdet > 0).Select(h => $"{Yazilar.Tam(h.botAdet)} {h.kod}").ToList(); return l.Count == 0 ? "" : "Elinde: " + string.Join(", ", l) + "."; }, "soluk");
            // Hisse varken borsa kapalıysa düğme açık kalır; motor nedenini söyler.
            var ka = k.Tus("Botu kapat ve parayı çek", () => B.Dene(BotuKapat(), "Bot kapandı, parası kasada."), "dugme-tehlike").Onayli("Emin misin? Bot her şeyi satar");
            b.Canli(() => { var x = B.D.borsa; ka.Durum(x.botButce > 0 || x.botNakit >= 1f || x.hisseler.Exists(h => h.botAdet > 0), "Botta para yok."); });
            k.Yazi("Hisseleri o anki fiyattan satılır, kalan para kasana geçer, yetkisi kapanır.", "soluk");
            k.Yazi("Günde en çok ne kadar kaybetsin?"); var s = new[] { 0.01f, 0.03f, 0.05f, 0.10f };
            b.Secenek(k, new[] { "%1", "%3", "%5", "%10" }, () => System.Array.FindIndex(s, x => Mathf.Abs(x - B.D.borsa.botZararSiniri) < 0.004f), i => B.Dene(B.O.BotZararSiniri(s[i])));
            k.Yazi("Bot da yanılır, kazanç garanti değildir.", "soluk");
        }
    }
}
