using System.Collections.Generic;
using Kafe.Motor;
using Kafe.Ortak;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.UIElements;

namespace Kafe.Arayuz
{
    /// Arayüzün tek giriş noktası. Sahneye boş bir nesneye eklenir; paneli, fontları ve ekranları kendi kurar.
    [DefaultExecutionOrder(-50)]
    public sealed class ArayuzKoku : MonoBehaviour
    {
        const float YenilemeArasi = 0.25f;
        UIDocument belge; PanelSettings ayar; VisualElement kok; float sonraki; bool bagli;
        Bildirimler bildirimler; Gosterge gosterge; readonly Dictionary<OyunModu, Yuzey> ekranlar = new Dictionary<OyunModu, Yuzey>();

        void Awake()
        {
            Fontlar.Hazirla();
            ayar = ScriptableObject.CreateInstance<PanelSettings>(); ayar.name = "Garaj Kafe paneli"; ayar.hideFlags = HideFlags.DontSave;
            ayar.themeStyleSheet = Resources.Load<ThemeStyleSheet>("KafeTema");
            ayar.scaleMode = PanelScaleMode.ScaleWithScreenSize; ayar.referenceResolution = new Vector2Int(1920, 1080);
            ayar.screenMatchMode = PanelScreenMatchMode.MatchWidthOrHeight; ayar.match = 0.5f; ayar.sortingOrder = 10;
            belge = GetComponent<UIDocument>(); if (belge == null) belge = gameObject.AddComponent<UIDocument>();
            belge.panelSettings = ayar;
        }

        void Start() { Kur(); Baglan(); }

        void Kur()
        {
            kok = belge.rootVisualElement; kok.Clear(); kok.StretchToParentSize(); kok.pickingMode = PickingMode.Ignore; kok.AddToClassList("kok"); Fontlar.Govde(kok);
            var stil = Resources.Load<StyleSheet>("KafeStil"); if (stil != null) kok.styleSheets.Add(stil); else Debug.LogError("KafeStil.uss bulunamadı.");
            kok.RegisterCallback<PointerDownEvent>(_ => B.FareBasili = true, TrickleDown.TrickleDown);
            kok.RegisterCallback<PointerUpEvent>(_ => B.FareBasili = false, TrickleDown.TrickleDown);

            // Basık (21:9) ve dar (16:10, 4:3, 5:4) ekranlarda sıkışan yerler biraz küçülür; sınıflar KafeStil.uss sonunda.
            kok.RegisterCallback<GeometryChangedEvent>(e => { kok.EnableInClassList("basik", e.newRect.height < 980f); kok.EnableInClassList("dar", e.newRect.width < 1850f); });

            gosterge = new Gosterge(); kok.Add(gosterge.Kok); gosterge.Kok.Goster(false);
            void E(OyunModu m, Yuzey y) { ekranlar[m] = y; kok.Add(y.Kok); y.Kok.Goster(false); }
            E(OyunModu.AnaMenu, new AnaMenu()); E(OyunModu.KisiselPc, new KisiselPcEkrani()); E(OyunModu.Toplama, new ToplamaPaneli()); E(OyunModu.MusteriKonusma, new MusteriPaneli());
            E(OyunModu.PcInceleme, new PcPaneli()); E(OyunModu.SabahRaporu, new SabahEkrani()); E(OyunModu.Duraklat, new DuraklatEkrani()); E(OyunModu.Batis, new BatisEkrani());
            bildirimler = new Bildirimler(); kok.Add(bildirimler.Kok);
        }

        void Baglan()
        {
            if (bagli || OyunYonetici.Ben == null || kok == null) return;
            bagli = true; B.Y = OyunYonetici.Ben;
            B.Y.ModDegisti += ModDegisti; B.Y.OlayGeldi += OlayGeldi; B.Y.MesajGeldi += MesajGeldi; B.Y.OyunBasladi += OyunBasladi;
            ModDegisti(B.Y.Mod, B.Y.Mod);
        }

        void OnDestroy()
        {
            if (bagli && B.Y != null) { B.Y.ModDegisti -= ModDegisti; B.Y.OlayGeldi -= OlayGeldi; B.Y.MesajGeldi -= MesajGeldi; B.Y.OyunBasladi -= OyunBasladi; B.Y.FareArayuzde = false; }
            B.Sifirla(); if (ayar != null) Destroy(ayar);
        }

        void OyunBasladi() { bildirimler.Temizle(); gosterge.YeniOyun(); foreach (var e in ekranlar.Values) e.YeniOyun(); }
        void OlayGeldi(OyunOlayi o) { bildirimler.Olay(o); sonraki = 0f; }   // hemen yenile ama zorlama: basılı düğme ve yazı silinmesin
        void MesajGeldi(string m, bool hata) => bildirimler.Ekle(m, hata ? "bildirim-kotu" : "", hata ? 6f : 4f);

        void ModDegisti(OyunModu eski, OyunModu yeni)
        {
            Olcekle(); (kok.focusController?.focusedElement as VisualElement)?.Blur(); B.FareBasili = false;
            foreach (var e in ekranlar) e.Value.Kok.Goster(e.Key == yeni);
            gosterge.Kok.Goster(B.O != null && yeni is OyunModu.Gezinti or OyunModu.Toplama or OyunModu.MusteriKonusma or OyunModu.PcInceleme);
            bildirimler.Kok.EnableInClassList("bildirimler-pc", yeni == OyunModu.KisiselPc); bildirimler.Kok.EnableInClassList("bildirimler-panel", yeni is OyunModu.Toplama or OyunModu.PcInceleme);
            if (yeni is OyunModu.AnaMenu or OyunModu.SabahRaporu or OyunModu.Batis) bildirimler.Temizle();
            if (ekranlar.TryGetValue(yeni, out var y)) { y.Acildi(); y.Yenile(true); }
            if (B.O != null) gosterge.Yenile(true); FareyiOku();
        }

        /// Küçük pencerede yürürken ve panellerde yazı biraz büyür; kişisel PC'nin pencereleri yer ister, olduğu gibi kalır.
        void Olcekle()
        {
            float o = B.Y.Mod == OyunModu.KisiselPc ? 1f : Mathf.Clamp(1080f / Mathf.Max(1, Screen.height), 1f, 1.12f); if (!Mathf.Approximately(ayar.scale, o)) ayar.scale = o;
        }

        void Update()
        {
            if (!bagli) { Baglan(); if (!bagli) return; }
            if (B.Y == null) return;
            Olcekle(); FareyiOku(); HizTuslari(); bildirimler.Yenile();
            if (B.O != null && gosterge.Kok.resolvedStyle.display != DisplayStyle.None) gosterge.Izle(B.Kirli || Time.unscaledTime >= sonraki);
            if (!B.Kirli && Time.unscaledTime < sonraki) return;
            bool zorla = B.Kirli; B.Kirli = false; sonraki = Time.unscaledTime + YenilemeArasi;
            if (ekranlar.TryGetValue(B.Y.Mod, out var y)) y.Yenile(zorla);
        }

        void FareyiOku()
        {
            var fare = Mouse.current; if (fare == null || kok?.panel == null || UnityEngine.Cursor.lockState == CursorLockMode.Locked) { B.Y.FareArayuzde = false; return; }
            if (!fare.leftButton.isPressed) B.FareBasili = false;   // bırakma panelin dışında olduysa takılı kalmasın
            var p = fare.position.ReadValue(); B.Y.FareArayuzde = kok.panel.Pick(RuntimePanelUtils.ScreenToPanel(kok.panel, new Vector2(p.x, Screen.height - p.y))) != null;
        }

        void HizTuslari()
        {
            var t = Keyboard.current; if (t == null || !B.Y.ZamanAkiyor || B.YaziAlaniMi(kok.focusController?.focusedElement)) return;
            int h = t.digit1Key.wasPressedThisFrame || t.numpad1Key.wasPressedThisFrame ? 1 : t.digit2Key.wasPressedThisFrame || t.numpad2Key.wasPressedThisFrame ? 2 : t.digit4Key.wasPressedThisFrame || t.numpad4Key.wasPressedThisFrame ? 4 : 0;
            if (h != 0) { B.Y.HizAyarla(h); B.Kirli = true; }
        }
    }
}
