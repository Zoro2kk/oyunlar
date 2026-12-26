using System.Collections.Generic;
using System.Linq;
using Kafe.Motor;
using Kafe.Ortak;
using UnityEngine;
using UnityEngine.UIElements;

namespace Kafe.Arayuz
{
    /// Bir masaüstü uygulaması. Kok pencerenin gövdesine konur.
    public abstract class Uygulama : Yuzey
    {
        public abstract string Ad { get; }
        /// Görev çubuğundaki ad; yer dardır.
        public virtual string KisaAd => Ad;
        public abstract IkonTuru Simge { get; }
        public abstract Vector2 Boyut { get; }
        /// Boş değilse uygulama ilk açılışta bu üç cümleyi gösterir.
        public virtual string[] Tanitim => null;
        public virtual string TanitimAnahtari => "";
        /// Simgenin üstündeki sayı; 0 ise görünmez.
        public virtual int Bekleyen => 0;
        protected Uygulama() { Kok.AddToClassList("uygulama"); }
    }

    /// Taşınabilir pencere.
    public sealed class Pencere : VisualElement
    {
        public readonly Uygulama Uyg; readonly VisualElement tanitim; Vector2 tutma; bool tasiniyor;

        public Pencere(Uygulama u, System.Action<Pencere> one, System.Action<Pencere> kapat)
        {
            Uyg = u; AddToClassList("pencere"); style.width = u.Boyut.x; style.height = u.Boyut.y;
            var baslik = this.Kutu("pencere-baslik");
            baslik.Add(new Ikon(u.Simge, "pencere-ikon"));
            baslik.Yazi(u.Ad, "pencere-ad kalin");
            if (u.Tanitim != null) baslik.Tus("Bu nedir?", () => TanitimGoster(true), "dugme-baslik");
            baslik.Tus("Kapat", () => kapat(this), "dugme-baslik");
            var govde = this.Kutu("pencere-govde"); govde.Add(u.Kok);

            if (u.Tanitim != null)
            {
                tanitim = govde.Kutu("tanitim"); var k = tanitim.Kutu("tanitim-kutu");
                k.Yazi(u.Ad + " ne işe yarar?", "baslik-2 tabela");
                foreach (var c in u.Tanitim) k.Yazi(c, "tanitim-cumle");
                k.Tus("Anladım", () => { PlayerPrefs.SetInt("tanitim." + u.TanitimAnahtari, 1); TanitimGoster(false); }, "dugme-ana");
                TanitimGoster(PlayerPrefs.GetInt("tanitim." + u.TanitimAnahtari, 0) == 0);
            }

            RegisterCallback<PointerDownEvent>(_ => one(this), TrickleDown.TrickleDown);
            baslik.RegisterCallback<PointerDownEvent>(e =>
            {
                if (e.button != 0 || (e.target as VisualElement)?.GetFirstOfType<Button>() != null) return;
                tasiniyor = true; tutma = (Vector2)e.position - new Vector2(resolvedStyle.left, resolvedStyle.top); baslik.CapturePointer(e.pointerId);
            });
            baslik.RegisterCallback<PointerMoveEvent>(e =>
            {
                if (!tasiniyor || parent == null) return; var y = (Vector2)e.position - tutma;
                Yerlestir(y.x, y.y);
            });
            baslik.RegisterCallback<PointerUpEvent>(e => { tasiniyor = false; baslik.ReleasePointer(e.pointerId); });
            baslik.RegisterCallback<PointerCaptureOutEvent>(_ => tasiniyor = false);
        }
        public void Yerlestir(float x, float y)
        {
            float en = parent?.contentRect.width ?? 0, boy = parent?.contentRect.height ?? 0;
            if (en > 10) x = Mathf.Clamp(x, 160 - Uyg.Boyut.x, en - 160);
            if (boy > 10) y = Mathf.Clamp(y, 0, boy - 60);
            style.left = x; style.top = Mathf.Max(0, y);
        }
        void TanitimGoster(bool g) => tanitim?.Goster(g);
    }

    /// Kişisel PC: hayalî eski işletim sistemi "Pervaz".
    public sealed class KisiselPcEkrani : Yuzey
    {
        readonly List<Uygulama> uygulamalar = new List<Uygulama>
        { new Magaza(), new Ilanlar(), new Isler(), new KafeUygulamasi(), new Kasa(), new YzLab(), new BorsaUygulamasi() };
        readonly List<Pencere> acik = new List<Pencere>(); Pencere onde; readonly VisualElement masaustu, gorevler, hedefKutu; readonly Label hedef, adim;
        readonly Label saat, para, fark, borc, egitim; readonly Dictionary<Uygulama, Label> rozetler = new Dictionary<Uygulama, Label>(); readonly Tus[] hizlar = new Tus[3];

        public KisiselPcEkrani()
        {
            Kok.Sinif("ekran monitor");
            var cam = Kok.Kutu("cam");
            masaustu = cam.Kutu("masaustu"); masaustu.Add(new Kilim());
            var simgeler = masaustu.Kutu("simgeler");
            foreach (var u in uygulamalar)
            {
                var uy = u; var d = new Button(() => Ac(uy)); d.RemoveFromClassList("unity-button"); d.Sinif("simge");
                d.Add(new Ikon(u.Simge)); d.Yazi(u.Ad, "simge-ad kalin");
                var r = d.Yazi("", "rozet kalin"); r.Goster(false); rozetler[u] = r; simgeler.Add(d);
            }
            hedefKutu = cam.Kutu("satir hedef-serit"); hedef = hedefKutu.Yazi("", "kalin"); adim = hedefKutu.Yazi("", "buyu");
            masaustu.RegisterCallback<GeometryChangedEvent>(_ => { foreach (var p in acik) Sigdir(p); });
            var cubuk = cam.Kutu("gorev-cubugu");
            cubuk.Yazi("Pervaz", "pervaz-ad tabela");
            cubuk.Tus("PC'den kalk", () => B.Y.ModaGec(OyunModu.Gezinti), "dugme-ana");
            gorevler = cubuk.Kutu("gorevler");
            egitim = cubuk.Yazi("", "cubuk-yazi cubuk-egitim");
            var h = cubuk.Kutu("secenek");
            for (int i = 0; i < 3; i++) { int v = i == 0 ? 1 : i * 2; hizlar[i] = h.Tus(v + "x", () => B.Y.HizAyarla(v), "dugme-secenek"); }
            fark = cubuk.Yazi("", "cubuk-yazi cubuk-fark kalin"); borc = cubuk.Yazi("", "cubuk-borc kalin"); para = cubuk.Yazi("", "etiket tabela"); saat = cubuk.Yazi("", "cubuk-yazi kalin");
            Kok.Yazi("Pervaz 98, garajdan bağlanıyor", "monitor-marka");
        }

        void Ac(Uygulama u)
        {
            var p = acik.Find(x => x.Uyg == u);
            if (p == null)
            {
                p = new Pencere(u, One, Kapat); acik.Add(p); masaustu.Add(p);
                int n = acik.Count - 1; float bos = masaustu.contentRect.height - u.Boyut.y, y = 10 + n % KaymaSayisi * 12;
                p.Yerlestir(IlkSol + n % KaymaSayisi * Kayma, bos > -1000 ? Mathf.Clamp(y, 0, Mathf.Max(0, bos)) : y);
                u.Acildi();
            }
            Sigdir(p); One(p); u.Yenile(true);
        }
        const float IlkSol = 164, Kayma = 16; const int KaymaSayisi = 4;
        /// Açıldığı yerde sağ ve alt kenarı masaüstünün içinde kalsın; kenara sürüklenen pencere küçülmez.
        void Sigdir(Pencere p)
        {
            float en = masaustu.contentRect.width, boy = masaustu.contentRect.height;
            if (en > 300) p.style.maxWidth = Mathf.Max(300, en - Mathf.Clamp(p.style.left.value.value, 0, IlkSol + (KaymaSayisi - 1) * Kayma) - 2);
            if (boy > 300) p.style.maxHeight = Mathf.Max(300, boy - Mathf.Clamp(p.style.top.value.value, 0, 60) - 4);
        }
        void One(Pencere p)
        {
            if (onde == p) return; onde = p;
            if (masaustu.IndexOf(p) != masaustu.childCount - 1) p.BringToFront();
            foreach (var x in acik) x.EnableInClassList("pencere-onde", x == p);
            CubukKur();
        }
        void Kapat(Pencere p) { acik.Remove(p); p.RemoveFromHierarchy(); if (onde == p) onde = null; if (onde == null && acik.Count > 0) One(acik[acik.Count - 1]); else CubukKur(); }
        void CubukKur()
        {
            gorevler.Clear();
            foreach (var x in acik) { var y = x; gorevler.Tus(x.Uyg.KisaAd, () => One(y), "dugme-gorev").Secili(x == onde); }
        }

        public override void YeniOyun()
        {
            base.YeniOyun(); foreach (var p in acik.ToList()) Kapat(p);
            foreach (var u in uygulamalar) u.YeniOyun();
        }

        public override void Yenile(bool zorla)
        {
            var d = B.D; if (d == null) return;
            saat.Yaz($"{d.gun}. gün {B.O.Saat}"); para.Yaz(Yazilar.Para(d.para)); fark.YazGizle(B.ParaFarki);
            borc.Yaz(d.borc > 0 ? "Borç " + Yazilar.Para(d.borc) : ""); borc.Goster(d.borc > 0);
            var (ho, ha) = Yonlendirme.Oku(); string gec = Yonlendirme.GecYazisi(); if (gec != "") (ho, ha) = ("Geç oldu", gec); hedef.Yaz(ho); adim.Yaz(ha); hedefKutu.Goster(ho != "");
            var e = d.yz.egitim; egitim.Goster(e.aktif);
            if (e.aktif) egitim.Yaz($"{Yazilar.YzAdi(e.arastirmaId)} {Yazilar.Yuzde(YzLab.Ilerleme(e))}{(e.durduruldu ? " (durdu)" : "")}");
            for (int i = 0; i < 3; i++) hizlar[i].Secili(B.Y.ZamanHizi == (i == 0 ? 1 : i * 2));
            foreach (var r in rozetler) { int n = r.Key.Bekleyen; r.Value.Goster(n > 0); r.Value.Yaz(n.ToString()); }
            foreach (var p in acik) p.Uyg.Yenile(zorla);
        }
    }
}
