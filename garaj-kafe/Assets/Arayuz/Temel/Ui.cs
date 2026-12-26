using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UIElements;

namespace Kafe.Arayuz
{
    /// Kısa kurma yardımcıları. Sınıf adları KafeStil.uss içinde.
    public static class Ui
    {
        public static T Sinif<T>(this T e, string siniflar) where T : VisualElement
        {
            if (string.IsNullOrEmpty(siniflar)) return e;
            foreach (var s in siniflar.Split(' ')) if (s.Length > 0) e.AddToClassList(s);
            if (e is TextElement)
            {
                if (e.ClassListContains("tabela")) Fontlar.Tabela(e);
                else if (e.ClassListContains("kalin")) Fontlar.Kalin(e);
            }
            return e;
        }
        public static T Ekle<T>(this VisualElement ata, T cocuk) where T : VisualElement { ata.Add(cocuk); return cocuk; }
        public static VisualElement Kutu(this VisualElement ata, string siniflar = "") => ata.Ekle(new VisualElement().Sinif(siniflar));
        public static Label Yazi(this VisualElement ata, string metin, string siniflar = "")
            => ata.Ekle(new Label(metin ?? "") { pickingMode = PickingMode.Ignore, enableRichText = false }.Sinif("yazi " + siniflar));
        public static Tus Tus(this VisualElement ata, string metin, Action tikla, string siniflar = "")
            => ata.Ekle(new Tus(metin, tikla, siniflar));
        public static ScrollView Kaydir(this VisualElement ata, string siniflar = "")
        {
            var s = new ScrollView(ScrollViewMode.Vertical) { horizontalScrollerVisibility = ScrollerVisibility.Hidden, mouseWheelScrollSize = 90f };
            return ata.Ekle(s.Sinif("kaydir " + siniflar));
        }
        public static TextField Alan(this VisualElement ata, string deger, int enUzun, Action<string> degisti, string siniflar = "", bool rakam = false)
        {
            var t = new TextField { maxLength = enUzun, value = deger ?? "" };
            t.Sinif("alan " + siniflar);
            t.RegisterValueChangedCallback(o =>
            {
                var v = o.newValue ?? "";
                if (rakam)
                {
                    var temiz = "";
                    foreach (char c in v) if (c >= '0' && c <= '9') temiz += c;
                    if (temiz != v) t.SetValueWithoutNotify(temiz);
                    v = temiz;
                }
                degisti(v);
            });
            return ata.Ekle(t);
        }
        public static void Goster(this VisualElement e, bool gorunsun)
        {
            var d = gorunsun ? DisplayStyle.Flex : DisplayStyle.None;
            if (e.style.display != d) e.style.display = d;
        }
        /// Yalnız değişen metni yazar; boşuna yeniden dizilim olmaz.
        public static void Yaz(this TextElement e, string metin) { metin ??= ""; if (e.text != metin) e.text = metin; }
        /// Boş satır yer kaplamasın.
        public static void YazGizle(this TextElement e, string metin) { e.Yaz(metin); e.Goster(!string.IsNullOrEmpty(metin)); }
        public static void Agac(this VisualElement e, PickingMode mod) { e.pickingMode = mod; foreach (var c in e.Children()) c.Agac(mod); }
    }

    /// Düğme ve pasifse altında nedeni.
    public sealed class Tus : VisualElement
    {
        readonly Button dugme; readonly Label nedenYazi; string metin, soru; bool bekliyor;
        public Button Dugme => dugme;

        public Tus(string metin, Action tikla, string siniflar = "")
        {
            this.metin = metin ?? "";
            AddToClassList("tus");
            dugme = new Button { text = this.metin, enableRichText = false };
            dugme.RemoveFromClassList("unity-button");   // tema düğmesi değil, bizim görünümümüz
            dugme.Sinif("dugme kalin " + siniflar);
            dugme.clicked += () =>
            {
                if (soru != null && !bekliyor)
                {
                    bekliyor = true; dugme.text = soru; dugme.AddToClassList("dugme-soru");
                    schedule.Execute(Vazgec).StartingIn(3500);
                    return;
                }
                Vazgec(); B.Kirli = true; tikla?.Invoke();
            };
            Add(dugme);
            nedenYazi = new Label { pickingMode = PickingMode.Ignore }.Sinif("yazi tus-neden");
            nedenYazi.Goster(false);
            Add(nedenYazi);
        }
        void Vazgec() { if (!bekliyor) return; bekliyor = false; dugme.text = metin; dugme.RemoveFromClassList("dugme-soru"); }
        /// Geri alınamayan işte ikinci tıklama ister.
        public Tus Onayli(string soruMetni) { soru = soruMetni; return this; }
        public Tus Durum(bool acik, string neden = "")
        {
            if (dugme.enabledSelf != acik) dugme.SetEnabled(acik);
            bool goster = !acik && !string.IsNullOrEmpty(neden);
            nedenYazi.Yaz(goster ? neden : ""); nedenYazi.Goster(goster);
            return this;
        }
        public Tus Metin(string yeni) { yeni ??= ""; if (metin != yeni) { metin = yeni; if (!bekliyor) dugme.text = yeni; } return this; }
        public Tus Secili(bool secili) { dugme.EnableInClassList("dugme-secili", secili); return this; }
    }

    /// Doluluk çubuğu; birden çok dilim alabilir.
    public sealed class Cubuk : VisualElement
    {
        readonly List<VisualElement> dilimler = new List<VisualElement>();
        public Cubuk(params string[] dilimSiniflari)
        {
            AddToClassList("cubuk"); pickingMode = PickingMode.Ignore;
            foreach (var s in dilimSiniflari.Length == 0 ? new[] { "dilim-mavi" } : dilimSiniflari)
                dilimler.Add(this.Ekle(new VisualElement { pickingMode = PickingMode.Ignore }.Sinif("dilim " + s)));
        }
        public Cubuk Deger(params float[] oranlar)
        {
            float kalan = 1f;
            for (int i = 0; i < dilimler.Count; i++)
            {
                float o = i < oranlar.Length && !float.IsNaN(oranlar[i]) ? Mathf.Clamp(oranlar[i], 0f, kalan) : 0f;
                kalan -= o; dilimler[i].style.width = Length.Percent(o * 100f);
            }
            return this;
        }
        public Cubuk Uyari(bool uyari) { dilimler[0].EnableInClassList("dilim-kirmizi", uyari); return this; }
    }

    /// Ekranın bir parçası. İmza değişince baştan kurulur, değişmezse yalnız canlı değerler yazılır.
    /// Böylece kaydırma, seçim ve yazılan metin bozulmaz.
    public sealed class Bolum
    {
        public readonly VisualElement Kutu;
        readonly Func<string> imza; readonly Action<Bolum> kur; readonly List<Action> canli = new List<Action>(); string son;

        public Bolum(VisualElement kutu, Func<string> imza, Action<Bolum> kur) { Kutu = kutu; this.imza = imza; this.kur = kur; }

        public void Canli(Action a) { canli.Add(a); a(); }
        public Label Yazi(VisualElement ata, Func<string> metin, string siniflar = "")
        { var l = ata.Yazi("", siniflar); Canli(() => l.YazGizle(metin())); return l; }

        /// Yan yana seçenekler; seçili olan belli olur.
        public VisualElement Secenek(VisualElement ata, string[] adlar, Func<int> secili, Action<int> sec, string sinif = "")
        {
            var k = ata.Kutu("secenek " + sinif);
            for (int i = 0; i < adlar.Length; i++)
            {
                int no = i; var t = k.Tus(adlar[i], () => sec(no), "dugme-secenek");
                Canli(() => t.Secili(secili() == no));
            }
            return k;
        }

        public void Yenile(bool zorla)
        {
            string yeni = imza() ?? "";
            if (son != null && yeni == son) { foreach (var a in canli) a(); return; }
            if (son != null && !zorla && (B.FareBasili || Yaziliyor() || Kutu.Q(className: "dugme-soru") != null)) return;   // onay sorusu da yarıda kalmasın
            son = yeni; canli.Clear(); Kutu.Clear(); kur(this);
        }
        public void Unut() => son = null;

        bool Yaziliyor()
        {
            var f = Kutu.panel?.focusController?.focusedElement;
            return B.YaziAlaniMi(f) && Kutu.Contains((VisualElement)f);
        }
    }

    /// Ekran ve uygulamaların ortak tabanı.
    public abstract class Yuzey
    {
        public readonly VisualElement Kok = new VisualElement();
        readonly List<Bolum> bolumler = new List<Bolum>();
        protected Bolum Bol(VisualElement kutu, Func<string> imza, Action<Bolum> kur)
        { var b = new Bolum(kutu, imza, kur); bolumler.Add(b); return b; }
        public virtual void Yenile(bool zorla) { foreach (var b in bolumler) b.Yenile(zorla); }
        public virtual void Acildi() { }
        /// Yeni oyun ya da yükleme: önceki oyundan kalan seçimler silinir.
        public virtual void YeniOyun() { foreach (var b in bolumler) b.Unut(); }
    }
}
