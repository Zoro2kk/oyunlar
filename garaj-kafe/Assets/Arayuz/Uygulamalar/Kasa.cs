using System;
using System.Collections.Generic;
using System.Linq;
using Kafe.Motor;
using UnityEngine;
using UnityEngine.UIElements;

namespace Kafe.Arayuz
{
    public sealed class Kasa : Uygulama
    {
        public override string Ad => "Kasa"; public override IkonTuru Simge => IkonTuru.Kasa; public override Vector2 Boyut => new Vector2(1320, 880);
        public override int Bekleyen => (B.D?.sinirAsimGunu ?? 0) > 0 ? 1 : 0;
        const int Hedef = 10000; string tutar = "500";
        static readonly (string ad, Func<GunKaydi, int> deger)[] Kalemler =
        {
            ("Kafe", g => g.kafeGeliri), ("Gececi", g => g.geceGeliri), ("Tamir", g => g.tamirGeliri), ("PC satışı", g => g.satisGeliri), ("YZ", g => g.yzGeliri), ("Borsa", g => g.borsaKari),
            ("Parça", g => -g.parcaGideri), ("Kira ve gider", g => -g.sabitGider), ("Elektrik", g => -g.elektrikGideri), ("Faiz", g => -g.faiz)
        };

        public Kasa()
        {
            var ana = Kok.Kutu("satir buyu"); var sol = ana.Kaydir("buyu"); var ust = sol.contentContainer.Kutu();
            Bol(ust, () => "u", b =>
            {
                var r = b.Kutu.Kutu("satir sarar");
                var p = r.Kutu("blok"); p.Yazi("Kasadaki para", "soluk"); b.Yazi(p, () => Yazilar.Para(B.D?.para ?? 0), "etiket etiket-buyuk tabela");
                var h = r.Kutu("blok blok-genis"); b.Yazi(h, () => (B.D?.para ?? 0) >= Hedef ? "Dükkân parası hazır!" : $"Hedef: gerçek bir dükkân, {Yazilar.Para(Hedef)}", "kalin");
                var c = h.Ekle(new Cubuk()); b.Canli(() => c.Deger((B.D?.para ?? 0) / (float)Hedef)); b.Yazi(h, () => (B.D?.para ?? 0) >= Hedef ? "Dükkâna taşınma sonraki sürümde açılacak." : Yazilar.Para(Hedef - (B.D?.para ?? 0)) + " kaldı.", "soluk");
            });
            var gk = sol.contentContainer.Kutu("kart"); gk.Yazi("Günlük gelir ve gider", "baslik-3 kalin");
            var le = gk.Kutu("satir"); Lejant(le, "Gelir", "dilim-mavi"); Lejant(le, "Gider", "dilim-turuncu");
            var gr = gk.Ekle(new GelirGiderGrafik()); gr.Sinif("grafik-kasa");
            Bol(gk.Kutu(), () => B.D == null ? "" : $"{B.D.gun},{Yazilar.Gelir(B.D.bugun)},{Yazilar.Gider(B.D.bugun)}", b => { if (B.D != null) gr.Yukle(Gunler(14)); });
            Bol(sol.contentContainer.Kutu("kart"), () => B.D == null ? "" : B.D.gun + "," + string.Join(",", Kalemler.Select(x => x.deger(B.D.bugun))), Tablo);

            var sag = ana.Kutu("yan-panel genis-panel"); Bol(sag.Kaydir("buyu").contentContainer, () => (B.D?.borc > 0) + "" + (B.D?.sinirAsimGunu ?? 0), Borc);
        }
        public override void YeniOyun() { base.YeniOyun(); tutar = "500"; }

        public static void Lejant(VisualElement k, string ad, string renk) { var r = k.Kutu("satir lejant"); r.Kutu("lejant-renk " + renk); r.Yazi(ad); }

        static List<GunKaydi> Gunler(int n)
        {
            var l = B.D.gecmis.Skip(Mathf.Max(0, B.D.gecmis.Count - (n - 1))).ToList();
            l.Add(B.D.bugun); return l;
        }

        void Tablo(Bolum b)
        {
            if (B.D == null) return; b.Kutu.Yazi("Son günlerin dökümü", "baslik-3 kalin"); var l = Gunler(6);
            void Satir(string ad, Func<GunKaydi, int> f, string s) { var r = b.Kutu.Kutu("satir tablo-satir"); r.Yazi(ad, "tablo-ad " + s); foreach (var g in l) { int v = f(g); r.Yazi(v == 0 ? "0" : Yazilar.Tam(v), "tablo-sayi " + s); } }
            var bas = b.Kutu.Kutu("satir tablo-satir"); bas.Yazi("", "tablo-ad"); foreach (var g in l) bas.Yazi(g == B.D.bugun ? "Bugün" : g.gun + ". gün", "tablo-sayi kalin");
            foreach (var x in Kalemler) Satir(x.ad, x.deger, ""); Satir("Günün sonucu", g => g.Net, "kalin");
            Satir("Müşteri", g => g.musteriSayisi, "soluk"); Satir("Kaçan müşteri", g => g.kaybedilen, "soluk");
        }

        void Borc(Bolum b)
        {
            var k = b.Kutu; k.Yazi("Borç defteri", "baslik-2 tabela"); if (B.D == null) return;
            b.Yazi(k, () => $"Borcun {Yazilar.Para(B.D.borc)}, sınırın {Yazilar.Para(B.O.BorcSiniri)}.", "kalin");
            var c = k.Ekle(new Cubuk("dilim-turuncu")); b.Canli(() => { float o = B.D.borc / Mathf.Max(1f, B.O.BorcSiniri); c.Deger(o).Uyari(o > 0.85f); });
            b.Yazi(k, () => $"Her gece borcun {Yazilar.Yuzde(Ayar.Faiz)} kadarı faiz olarak eklenir. Bu gece {Yazilar.Para((int)System.Math.Ceiling(B.D.borc * (decimal)Ayar.Faiz))}.", "soluk");
            k.Yazi("Gece borcun sınırı aşarsa fark önce kasandan alınır. Kasa yetmezse ikinci gece haciz gelir, üçüncü gece dükkân batar.", "soluk");
            if (B.D.sinirAsimGunu > 0)
            {
                var u = k.Kutu("kart kart-kotu"); u.Yazi("Borç sınırını aştın", "baslik-3 kalin");
                u.Yazi(B.D.sinirAsimGunu == 1 ? "Kasandaki para yetmedi. Bu gece de sınırın üstündeysen haciz gelir: bir PC'n, parçan ya da kendi ekran kartın satılır." : "Haciz de yetmedi. Bu gece de sınırın üstündeysen dükkân batar.");
            }
            k.Yazi("Tutar", "baslik-3 kalin"); var a = k.Alan(tutar, 7, v => tutar = v, "", true);
            var h = k.Kutu("satir sarar"); foreach (int t in new[] { 100, 500, 1000 }) { int n = t; h.Tus(Yazilar.Tam(n), () => { tutar = n + ""; a.SetValueWithoutNotify(tutar); }, "dugme-kucuk"); }
            h.Tus("Borcun hepsi", () => { tutar = Mathf.Min(B.D.borc, Mathf.Max(0, B.D.para)) + ""; a.SetValueWithoutNotify(tutar); }, "dugme-kucuk");
            b.Yazi(k, () =>
            {
                int t = Yazilar.Oku(tutar), y = B.D.borc + t, faizli = y + (int)System.Math.Ceiling(y * (decimal)Ayar.Faiz);
                return t > 0 && y <= B.O.BorcSiniri && faizli > B.O.BorcSiniri ? $"Dikkat: bunu alırsan bu geceki faizle borcun {Yazilar.Para(faizli)} olur. Sınırı aşan kısım gece kasandan alınır." : "";
            }, "kotu kalin");
            var al = k.Tus("Borç al", () => { int t = Yazilar.Oku(tutar); if (t <= 0) B.Mesaj("Önce bir tutar yaz.", true); else B.Dene(B.O.BorcAl(t), Yazilar.Para(t) + " kasaya girdi."); });
            var ode = k.Tus("Borç öde", () => { int t = Yazilar.Oku(tutar); if (t <= 0) B.Mesaj("Önce bir tutar yaz.", true); else B.Dene(B.O.BorcOde(t), "Borç ödendi."); }, "dugme-ana");
            b.Canli(() => { al.Durum(B.D.borc < B.O.BorcSiniri, "Borç sınırındasın."); ode.Durum(B.D.borc > 0 && B.D.para > 0, B.D.borc <= 0 ? "Borcun yok." : "Kasada para yok."); });
        }
    }
}
