using System;
using System.Collections.Generic;
using Kafe.Motor;
using UnityEngine;
using UnityEngine.UIElements;

namespace Kafe.Arayuz
{
    public static class Renkler
    {
        // Renk körlüğü ayrımı ve zemin kontrastı sınandı (#F5F7F4 zemin).
        public static readonly Color Mavi = new Color32(0x1F, 0x5F, 0xBF, 255), Turuncu = new Color32(0xD9, 0x66, 0x0A, 255);
        public static readonly Color Izgara = new Color32(0xD3, 0xDA, 0xD4, 255), Eksen = new Color32(0x7C, 0x88, 0x82, 255), Murekkep = new Color32(0x18, 0x24, 0x2B, 255);
        public static readonly Color Zemin = new Color32(0xF5, 0xF7, 0xF4, 255);
    }

    /// Eksenli grafiklerin ortak iskeleti: çizim alanı, eksen yazıları, fareyle değer okuma.
    public abstract class Grafik : VisualElement
    {
        protected readonly VisualElement Alan = new VisualElement();
        protected readonly Label Ipucu;
        readonly List<Label> yYazi = new List<Label>(), xYazi = new List<Label>();
        protected float FareX = -1f;

        protected Grafik()
        {
            AddToClassList("grafik");
            Alan.AddToClassList("grafik-alan"); Add(Alan);
            Alan.generateVisualContent += c => { var r = Alan.contentRect; if (r.width > 4 && r.height > 4) Ciz(c.painter2D, r.width, r.height); };
            Ipucu = new Label { pickingMode = PickingMode.Ignore }.Sinif("yazi grafik-ipucu"); Ipucu.Goster(false); Alan.Add(Ipucu);
            Alan.RegisterCallback<PointerMoveEvent>(e => { FareX = e.localPosition.x; IpucuYaz(); Alan.MarkDirtyRepaint(); });
            Alan.RegisterCallback<GeometryChangedEvent>(e => XSeyrelt());
            Alan.RegisterCallback<PointerLeaveEvent>(e => { FareX = -1f; Ipucu.Goster(false); Alan.MarkDirtyRepaint(); });
        }
        protected abstract void Ciz(Painter2D p, float en, float boy);
        /// FareX için metin; boşsa ipucu gizlenir.
        protected abstract string IpucuMetni(float en);

        protected void IpucuYaz()
        {
            float en = Alan.contentRect.width; string m = FareX < 0 || !(en > 4) ? "" : IpucuMetni(en);
            Ipucu.Yaz(m); Ipucu.Goster(m != "");
            if (m == "") return;
            bool sag = FareX > en * 0.55f;
            Ipucu.style.left = sag ? new StyleLength(StyleKeyword.Auto) : FareX + 12;
            Ipucu.style.right = sag ? en - FareX + 12 : new StyleLength(StyleKeyword.Auto);
        }

        protected void YYazilari(IReadOnlyList<(float oran, string metin)> l) => Yerlestir(yYazi, l, "grafik-y", (e, o) => e.style.bottom = Length.Percent(o * 100f));
        protected void XYazilari(IReadOnlyList<(float oran, string metin)> l)
        {
            Yerlestir(xYazi, l, "grafik-x", (e, o) =>
            {
                e.style.left = Length.Percent(o * 100f); bool son = o > 0.95f;   // son yazı kutunun dışına taşmasın
                e.style.marginLeft = son ? -100 : -60; e.style.unityTextAlign = son ? TextAnchor.MiddleRight : TextAnchor.MiddleCenter;
            });
            xSayi = l.Count; XSeyrelt();
        }
        int xSayi;
        /// Dar grafikte beş saat yan yana sığmaz: birer atlayarak yaz.
        void XSeyrelt()
        {
            if (xSayi < 5 || xSayi % 2 == 0) return; float en = Alan.contentRect.width; bool dar = en > 4 && en / (xSayi - 1) < 85f;
            for (int i = 1; i < xSayi; i += 2) xYazi[i].Goster(!dar);
        }
        void Yerlestir(List<Label> var, IReadOnlyList<(float oran, string metin)> l, string sinif, Action<Label, float> koy)
        {
            while (var.Count < l.Count) { var y = new Label { pickingMode = PickingMode.Ignore }.Sinif("yazi " + sinif); Alan.Add(y); var.Add(y); }
            for (int i = 0; i < var.Count; i++) { var[i].Goster(i < l.Count); if (i < l.Count) { var[i].Yaz(l[i].metin); koy(var[i], l[i].oran); } }
        }

        protected static void Cizgi(Painter2D p, float x1, float y1, float x2, float y2, Color c, float kalin = 1f)
        { p.strokeColor = c; p.lineWidth = kalin; p.BeginPath(); p.MoveTo(new Vector2(x1, y1)); p.LineTo(new Vector2(x2, y2)); p.Stroke(); }
        /// Kesik çizgi, elle: her sürümde aynı görünsün.
        protected static void Kesik(Painter2D p, float x1, float y1, float x2, float y2, Color c, float kalin = 1f)
        {
            Vector2 a = new Vector2(x1, y1), b = new Vector2(x2, y2); float u = Vector2.Distance(a, b); if (u < 1f) return;
            p.strokeColor = c; p.lineWidth = kalin; p.BeginPath();
            for (float t = 0; t < u; t += 10f) { p.MoveTo(Vector2.Lerp(a, b, t / u)); p.LineTo(Vector2.Lerp(a, b, Mathf.Min(u, t + 5f) / u)); }
            p.Stroke();
        }
        protected static void Nokta(Painter2D p, Vector2 m, float r, Color c)
        {
            p.fillColor = Renkler.Zemin; p.BeginPath(); p.Arc(m, r + 2f, 0f, 360f); p.Fill();
            p.fillColor = c; p.BeginPath(); p.Arc(m, r, 0f, 360f); p.Fill();
        }
    }

    /// Bir ya da iki çizgi. Yatay konum her seride ilkX ile sonX arasına eşit dağılır.
    public sealed class CizgiGrafik : Grafik
    {
        public sealed class Seri { public string Ad = ""; public Color Renk; public List<float> D = new List<float>(); public float IlkX, SonX = 1f; }
        readonly List<Seri> seriler = new List<Seri>(); readonly List<(float x, string ad)> dikey = new List<(float, string)>(); readonly List<Label> dikeyYazi = new List<Label>();
        float alt, ust = 1f, yatay = float.NaN; Func<float, string> yBicim = v => Yazilar.Yuzde(v), xBicim = v => "";

        public void Yukle(IEnumerable<Seri> yeni, float altDeger, float ustDeger, Func<float, string> y, Func<float, string> x,
            IReadOnlyList<(float, string)> xYazi, IReadOnlyList<(float, string)> dikeyler = null, float yatayCizgi = float.NaN)
        {
            seriler.Clear(); seriler.AddRange(yeni); alt = altDeger; ust = ustDeger > altDeger ? ustDeger : altDeger + 1f; yBicim = y; xBicim = x; yatay = yatayCizgi;
            var l = new List<(float, string)>(); for (int i = 0; i <= 4; i++) l.Add((i / 4f, y(Mathf.Lerp(alt, ust, i / 4f)))); YYazilari(l); XYazilari(xYazi);
            dikey.Clear(); if (dikeyler != null) dikey.AddRange(dikeyler);
            while (dikeyYazi.Count < dikey.Count) { var e = new Label { pickingMode = PickingMode.Ignore }.Sinif("yazi grafik-dikey"); Alan.Add(e); dikeyYazi.Add(e); }
            for (int i = 0; i < dikeyYazi.Count; i++)
            {
                dikeyYazi[i].Goster(i < dikey.Count); if (i >= dikey.Count) continue;
                dikeyYazi[i].Yaz(dikey[i].ad); dikeyYazi[i].style.left = Length.Percent(dikey[i].x * 100f); dikeyYazi[i].style.top = 2 + i * 20;
            }
            if (FareX >= 0) IpucuYaz();
            Alan.MarkDirtyRepaint();
        }

        static float X(Seri s, int i) => s.D.Count < 2 ? s.SonX : Mathf.Lerp(s.IlkX, s.SonX, i / (s.D.Count - 1f));
        Vector2 Yer(Seri s, int i, float en, float boy) => new Vector2(X(s, i) * en, boy - Mathf.Clamp01((s.D[i] - alt) / (ust - alt)) * boy);
        static int EnYakin(Seri s, float x)
        {
            if (s.D.Count < 2 || s.SonX - s.IlkX < 0.0001f) return s.D.Count - 1;
            return Mathf.Clamp(Mathf.RoundToInt((x - s.IlkX) / (s.SonX - s.IlkX) * (s.D.Count - 1)), 0, s.D.Count - 1);
        }

        protected override void Ciz(Painter2D p, float en, float boy)
        {
            for (int i = 0; i <= 4; i++) { float y = boy - boy * i / 4f; Cizgi(p, 0, y, en, y, i == 0 ? Renkler.Eksen : Renkler.Izgara); }
            if (!float.IsNaN(yatay)) { float y = boy - Mathf.Clamp01((yatay - alt) / (ust - alt)) * boy; Kesik(p, 0, y, en, y, Renkler.Eksen, 1.5f); }
            foreach (var d in dikey) Kesik(p, d.x * en, 0, d.x * en, boy, Renkler.Eksen, 1.5f);
            p.lineJoin = LineJoin.Round; p.lineCap = LineCap.Round;
            foreach (var s in seriler)
            {
                if (s.D.Count > 1)
                {
                    p.strokeColor = s.Renk; p.lineWidth = 2.5f; p.BeginPath(); p.MoveTo(Yer(s, 0, en, boy));
                    for (int i = 1; i < s.D.Count; i++) p.LineTo(Yer(s, i, en, boy));
                    p.Stroke();
                }
                if (s.D.Count > 0) Nokta(p, Yer(s, s.D.Count - 1, en, boy), 4.5f, s.Renk);
            }
            if (FareX < 0 || seriler.Count == 0 || seriler[0].D.Count == 0) return;
            float cx = X(seriler[0], EnYakin(seriler[0], FareX / en)) * en;
            Cizgi(p, cx, 0, cx, boy, Renkler.Murekkep);
            foreach (var s in seriler) if (s.D.Count > 0) Nokta(p, Yer(s, EnYakin(s, FareX / en), en, boy), 4.5f, s.Renk);
        }

        protected override string IpucuMetni(float en)
        {
            if (seriler.Count == 0 || seriler[0].D.Count == 0) return "";
            float x = X(seriler[0], EnYakin(seriler[0], FareX / en)); var m = xBicim(x);
            foreach (var s in seriler) if (s.D.Count > 0) m += "\n" + (s.Ad == "" ? "" : s.Ad + ": ") + yBicim(s.D[EnYakin(s, x)]);
            return m;
        }
    }

    /// Her gün için sıfır çizgisinin üstünde gelir, altında gider.
    public sealed class GelirGiderGrafik : Grafik
    {
        readonly List<GunKaydi> gunler = new List<GunKaydi>(); float enCok = 100f; int yuva = 7;

        public void Yukle(IEnumerable<GunKaydi> l)
        {
            gunler.Clear(); gunler.AddRange(l); float b = 100f;
            foreach (var g in gunler) b = Mathf.Max(b, Mathf.Max(Yazilar.Gelir(g), Yazilar.Gider(g)));
            float us = Mathf.Pow(10f, Mathf.Floor(Mathf.Log10(b))); float k = b / us;
            enCok = us * (k <= 1f ? 1f : k <= 2f ? 2f : k <= 5f ? 5f : 10f); yuva = Mathf.Max(7, gunler.Count);
            YYazilari(new[] { (0f, "-" + Yazilar.Tam(enCok)), (0.25f, "-" + Yazilar.Tam(enCok / 2)), (0.5f, "0"), (0.75f, Yazilar.Tam(enCok / 2)), (1f, Yazilar.Tam(enCok)) });
            var x = new List<(float, string)>(); for (int i = 0; i < gunler.Count; i++) x.Add(((i + 0.5f) / yuva, GunAdi(gunler[i]))); XYazilari(x);
            if (FareX >= 0) IpucuYaz();
            Alan.MarkDirtyRepaint();
        }

        protected override void Ciz(Painter2D p, float en, float boy)
        {
            for (int i = 0; i <= 4; i++) { float y = boy * i / 4f; Cizgi(p, 0, y, en, y, Renkler.Izgara); }
            float o = boy / 2f, w = Mathf.Min(34f, en / yuva * 0.55f);
            for (int i = 0; i < gunler.Count; i++)
            {
                float x = (i + 0.5f) / yuva * en - w / 2f;
                Sutun(p, x, w, o, -Yazilar.Gelir(gunler[i]) / enCok * o, Renkler.Mavi);
                Sutun(p, x, w, o, Yazilar.Gider(gunler[i]) / enCok * o, Renkler.Turuncu);
            }
            Cizgi(p, 0, o, en, o, Renkler.Eksen, 1.5f);
        }
        static string GunAdi(GunKaydi g) => g == B.D?.bugun ? "Bugün" : g.gun + ". gün";
        static void Sutun(Painter2D p, float x, float w, float taban, float uzun, Color c)
        {
            if (Mathf.Abs(uzun) < 1f) return;
            float yon = Mathf.Sign(uzun), uc = taban + uzun, r = Mathf.Min(4f, Mathf.Min(w / 2f, Mathf.Abs(uzun)));
            p.fillColor = c; p.BeginPath(); p.MoveTo(new Vector2(x, taban + yon)); p.LineTo(new Vector2(x, uc - yon * r));
            p.QuadraticCurveTo(new Vector2(x, uc), new Vector2(x + r, uc)); p.LineTo(new Vector2(x + w - r, uc));
            p.QuadraticCurveTo(new Vector2(x + w, uc), new Vector2(x + w, uc - yon * r)); p.LineTo(new Vector2(x + w, taban + yon)); p.ClosePath(); p.Fill();
        }
        protected override string IpucuMetni(float en)
        {
            int i = Mathf.FloorToInt(FareX / en * yuva); if (i < 0 || i >= gunler.Count) return ""; var g = gunler[i];
            return $"{GunAdi(g)}\nGelir: {Yazilar.Para(Yazilar.Gelir(g))}\nGider: {Yazilar.Para(Yazilar.Gider(g))}\nKalan: {Yazilar.IsaretliPara(g.Net)}";
        }
    }

    /// Eksensiz küçük gidiş çizgisi.
    public sealed class MiniCizgi : VisualElement
    {
        readonly List<float> d = new List<float>();
        public MiniCizgi()
        {
            AddToClassList("mini-cizgi"); pickingMode = PickingMode.Ignore;
            generateVisualContent += c =>
            {
                float en = contentRect.width, boy = contentRect.height; if (!(en > 4) || !(boy > 4) || d.Count < 2) return;
                float a = Mathf.Min(d.ToArray()), u = Mathf.Max(d.ToArray()); if (u - a < 0.0001f) u = a + 1f;
                var p = c.painter2D; p.strokeColor = Renkler.Mavi; p.lineWidth = 2f; p.lineJoin = LineJoin.Round; p.BeginPath();
                for (int i = 0; i < d.Count; i++)
                {
                    var v = new Vector2(en * i / (d.Count - 1f), 2f + (boy - 4f) * (1f - (d[i] - a) / (u - a)));
                    if (i == 0) p.MoveTo(v); else p.LineTo(v);
                }
                p.Stroke();
            };
        }
        public void Yukle(List<float> yeni) { d.Clear(); if (yeni != null) d.AddRange(yeni); MarkDirtyRepaint(); }
    }

    public enum IkonTuru { Magaza, Ilan, Is, Kafe, Kasa, Yz, Borsa }

    /// Masaüstü simgeleri, 32 birimlik karede kalın çizgilerle.
    public sealed class Ikon : VisualElement
    {
        readonly IkonTuru tur;
        static readonly Color Koyu = new Color32(0x10, 0x20, 0x28, 255), Acik = new Color32(0xF5, 0xF7, 0xF4, 255), Sari = new Color32(0xFF, 0xD4, 0x2A, 255),
            Mavi = new Color32(0x5B, 0x9B, 0xEA, 255), Kirmizi = new Color32(0xE4, 0x5A, 0x43, 255), Yesil = new Color32(0x4F, 0xB5, 0x83, 255);
        public Ikon(IkonTuru tur, string sinif = "ikon") { this.tur = tur; AddToClassList(sinif); pickingMode = PickingMode.Ignore; generateVisualContent += Ciz; }

        void Ciz(MeshGenerationContext c)
        {
            float k = Mathf.Min(contentRect.width, contentRect.height) / 32f; if (!(k > 0.05f)) return;
            var p = c.painter2D; p.lineJoin = LineJoin.Miter;
            Vector2 V(float x, float y) => new Vector2(x * k, y * k);
            void Cokgen(Color dolgu, params float[] n)
            {
                p.fillColor = dolgu; p.strokeColor = Koyu; p.lineWidth = 1.8f * k; p.BeginPath(); p.MoveTo(V(n[0], n[1]));
                for (int i = 2; i < n.Length; i += 2) p.LineTo(V(n[i], n[i + 1])); p.ClosePath(); p.Fill(); p.Stroke();
            }
            void Dikdortgen(Color d, float x, float y, float w, float h) => Cokgen(d, x, y, x + w, y, x + w, y + h, x, y + h);
            void Yol(Color r, float kalin, params float[] n)
            { p.strokeColor = r; p.lineWidth = kalin * k; p.BeginPath(); p.MoveTo(V(n[0], n[1])); for (int i = 2; i < n.Length; i += 2) p.LineTo(V(n[i], n[i + 1])); p.Stroke(); }
            void Daire(Color d, float x, float y, float r) { p.fillColor = d; p.strokeColor = Koyu; p.lineWidth = 1.8f * k; p.BeginPath(); p.Arc(V(x, y), r * k, 0f, 360f); p.ClosePath(); p.Fill(); p.Stroke(); }

            switch (tur)
            {
                case IkonTuru.Magaza:   // koli
                    Dikdortgen(new Color32(0xC9, 0x97, 0x5B, 255), 4, 11, 24, 17); Cokgen(new Color32(0xE0, 0xB4, 0x7A, 255), 4, 11, 8, 5, 24, 5, 28, 11); Dikdortgen(Sari, 13, 5, 6, 12); break;
                case IkonTuru.Ilan:     // etiket
                    Cokgen(Sari, 4, 16, 14, 5, 28, 5, 28, 27, 14, 27); Daire(Koyu, 12, 16, 1.6f); Yol(Koyu, 2, 18, 12, 25, 12); Yol(Koyu, 2, 18, 19, 25, 19); break;
                case IkonTuru.Is:       // tornavida
                    Cokgen(Kirmizi, 5, 22, 13, 14, 18, 19, 10, 27); Yol(Koyu, 5, 15, 17, 27, 5); Yol(Acik, 2, 16, 16, 26, 6); break;
                case IkonTuru.Kafe:     // tüplü ekran
                    Dikdortgen(new Color32(0xD8, 0xD3, 0xC4, 255), 3, 5, 26, 19); Dikdortgen(Mavi, 7, 8, 18, 12); Dikdortgen(new Color32(0xD8, 0xD3, 0xC4, 255), 10, 24, 12, 4); break;
                case IkonTuru.Kasa:     // defter
                    Dikdortgen(Acik, 6, 4, 20, 24); Yol(Kirmizi, 1.6f, 11, 5, 11, 27); Yol(Mavi, 1.6f, 13, 11, 24, 11); Yol(Mavi, 1.6f, 13, 16, 24, 16); Yol(Mavi, 1.6f, 13, 21, 24, 21); break;
                case IkonTuru.Yz:       // çip
                    for (int i = 0; i < 3; i++) { float a = 11 + i * 5; Yol(Koyu, 2, a, 3, a, 29); Yol(Koyu, 2, 3, a, 29, a); }
                    Dikdortgen(Yesil, 7, 7, 18, 18); Dikdortgen(Acik, 12, 12, 8, 8); break;
                default:                // mum grafik
                    Dikdortgen(Acik, 3, 4, 26, 24); Yol(Koyu, 1.6f, 9, 9, 9, 24); Dikdortgen(Kirmizi, 7, 13, 4, 7); Yol(Koyu, 1.6f, 16, 8, 16, 21); Dikdortgen(Yesil, 14, 11, 4, 7); Yol(Koyu, 1.6f, 23, 6, 23, 17); Dikdortgen(Yesil, 21, 8, 4, 6); break;
            }
        }
    }

    /// Masaüstünün tek süsü: alt kenarda basamaklı kilim motifi.
    public sealed class Kilim : VisualElement
    {
        static readonly string[] Desen =
        {
            "00000001000000", "00000011100000", "00000110110000", "00001101011000", "00011011101100", "00110110110110",
            "01101100011011", "00110110110110", "00011011101100", "00001101011000", "00000110110000", "00000011100000", "00000001000000"
        };
        public Kilim()
        {
            AddToClassList("kilim"); pickingMode = PickingMode.Ignore;
            generateVisualContent += c =>
            {
                float en = contentRect.width, boy = contentRect.height; if (!(en > 4) || !(boy > 4)) return;
                float k = boy / Desen.Length; var p = c.painter2D; p.fillColor = new Color32(0x2B, 0x67, 0x72, 255); p.BeginPath();
                for (float x0 = 0; x0 < en; x0 += 14 * k)
                    for (int y = 0; y < Desen.Length; y++)
                        for (int x = 0; x < 14; x++)
                        {
                            if (Desen[y][x] != '1') continue;
                            int bas = x; while (x < 14 && Desen[y][x] == '1') x++;
                            float a = x0 + bas * k, b = x0 + x * k, u = y * k, d = u + k;
                            p.MoveTo(new Vector2(a, u)); p.LineTo(new Vector2(b, u)); p.LineTo(new Vector2(b, d)); p.LineTo(new Vector2(a, d)); p.ClosePath();
                        }
                p.Fill();
            };
        }
    }
}
