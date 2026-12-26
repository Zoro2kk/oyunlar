using System; using System.Linq; using System.Collections.Generic; using System.Text; using System.Threading.Tasks; using Kafe.Motor; using Kafe.Ortak; using UnityEngine; using UnityEngine.UIElements; using UnityEngine.InputSystem; using UnityEngine.InputSystem.LowLevel; using UnityEditor;
/// Arayüz denemesi: gerçek fare/klavye olayı, ekran görüntüsü ve taşma taraması.
public static class E
{
    static OyunYonetici Y => OyunYonetici.Ben; static Oyun O => Y.Oyun; static Durum D => O.D;
    static VisualElement Kok => UnityEngine.Object.FindAnyObjectByType<UIDocument>().rootVisualElement;
    public static async Task Kare(int n) { for (int i = 0; i < n; i++) { int f = Time.frameCount; while (Time.frameCount == f) await Task.Yield(); } }
    public static async Task Bekle(float sn) { float t = Time.unscaledTime + sn; while (Time.unscaledTime < t) await Task.Yield(); }
    static void Girdi() { var i = InputSystem.settings; i.editorInputBehaviorInPlayMode = InputSettings.EditorInputBehaviorInPlayMode.AllDeviceInputAlwaysGoesToGameView; i.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus; }
    public static async Task<string> Coz(int w, int h) { Girdi(); PlayModeWindow.SetCustomRenderingResolution((uint)w, (uint)h, "KafeTest"); await Kare(6); return Screen.width + "x" + Screen.height; }
    static bool Gorunur(VisualElement e) { for (var x = e; x != null; x = x.parent) if (x.resolvedStyle.display == DisplayStyle.None || x.resolvedStyle.visibility == Visibility.Hidden) return false; return e.panel != null; }
    static string Ad(VisualElement e) => e is TextElement t && !string.IsNullOrEmpty(t.text) ? t.text : string.Join("", e.Query<TextElement>().ToList().Where(Gorunur).Select(x => x.text + " ")).Trim();
    static List<VisualElement> Dugmeler() => Kok.Query<VisualElement>().ToList().Where(e => (e is Button || e is TextField || e is Slider) && Gorunur(e)).ToList();
    static VisualElement Bul(string ad, int sira) { var l = Dugmeler().Where(e => e is Button).ToList(); var t = l.Where(e => Ad(e) == ad).ToList(); if (t.Count == 0) t = l.Where(e => Ad(e).StartsWith(ad)).ToList(); if (t.Count == 0) t = l.Where(e => Ad(e).Contains(ad)).ToList(); return sira < t.Count ? t[sira] : null; }
    static Vector2 Ekran(VisualElement e) { var r = e.worldBound.center; var k = Kok.panel.visualTree.worldBound; return new Vector2(r.x / k.width * Screen.width, Screen.height - r.y / k.height * Screen.height); }
    static void Fare(Vector2 p, bool sol, float teker = 0) { var s = new MouseState { position = p, scroll = new Vector2(0, teker) }; if (sol) s = s.WithButton(UnityEngine.InputSystem.LowLevel.MouseButton.Left); InputSystem.QueueStateEvent(Mouse.current, s); }
    static async Task Kaydir(VisualElement e) { var s = e.GetFirstAncestorOfType<ScrollView>(); while (s != null) { s.ScrollTo(e); s = s.GetFirstAncestorOfType<ScrollView>(); } await Kare(3); }
    /// Metniyle bulunan düğmeye gerçek fareyle basar; basili kadar saniye basılı tutar.
    public static async Task<string> Tik(string ad, int sira = 0, float basili = 0)
    {
        Girdi(); var e = Bul(ad, sira); if (e == null) return "YOK: " + ad + " | " + Liste(); await Kaydir(e); var p = Ekran(e);
        var ust = Kok.panel.Pick(RuntimePanelUtils.ScreenToPanel(Kok.panel, new Vector2(p.x, Screen.height - p.y))); bool ust2 = ust != null && (ust == e || e.Contains(ust)); bool acik = e.enabledInHierarchy;
        Fare(p, false); await Kare(3); Fare(p, true); await Kare(2); if (basili > 0) await Bekle(basili); Fare(p, false); await Kare(5);
        return $"tık '{Ad(e)}'{(acik ? "" : " PASİF")}{(ust2 ? "" : " ÜSTÜ ÖRTÜLÜ:" + ust)} mod {Y.Mod}" + (Son() == "" ? "" : " bildirim: " + Son());
    }
    static string Son() => string.Join(" | ", Kok.Query<VisualElement>(className: "bildirim").ToList().Select(x => Ad(x)));
    public static async Task<string> Tuslar(string dizi) { var s = new StringBuilder(); foreach (var a in dizi.Split(';')) s.AppendLine(await Tik(a)); return s.ToString(); }
    public static string Liste() => string.Join(" ; ", Dugmeler().Select(e => (e is Button ? "" : e.GetType().Name + ":") + Ad(e) + (e.enabledInHierarchy ? "" : "(pasif)")));
    public static async Task<string> Klavye(string tus) { Girdi(); var k = Keyboard.current; InputSystem.QueueStateEvent(k, new KeyboardState((Key)Enum.Parse(typeof(Key), tus))); await Kare(3); InputSystem.QueueStateEvent(k, new KeyboardState()); await Kare(4); return $"{tus} -> {Y.Mod} imleç {UnityEngine.Cursor.lockState} {UnityEngine.Cursor.visible} ipucu '{Y.IpucuMetni}'"; }
    /// Yazı alanına gerçek tıkla odaklanır, sonra karakter olayı yollar.
    public static async Task<string> Yaz(int no, string metin) { Girdi(); var t = Kok.Query<TextField>().ToList().Where(Gorunur).ElementAt(no); await Kaydir(t); var p = Ekran(t); Fare(p, false); await Kare(2); Fare(p, true); await Kare(2); Fare(p, false); await Kare(3); t.SelectAll(); foreach (char c in metin) { InputSystem.QueueTextEvent(Keyboard.current, c); await Kare(2); } await Kare(3); return $"alan '{t.value}' odak {t.panel.focusController.focusedElement}"; }
    static VisualElement Pen(VisualElement e) { for (; e != null; e = e.parent) if (e.ClassListContains("pencere") || e.ClassListContains("bildirimler")) return e; return null; }
    /// Taşan, kesilen, küçük ve üst üste binen yazılar.
    public static string Tara()
    {
        var s = new StringBuilder($"[{Screen.width}x{Screen.height} {Y.Mod}] "); int say = 0; var ekr = Kok.panel.visualTree.worldBound; var yaz = Kok.Query<TextElement>().ToList().Where(t => Gorunur(t) && !string.IsNullOrEmpty(t.text)).ToList(); var kutular = new List<(TextElement t, Rect r)>(); float enk = 99;
        foreach (var t in yaz)
        {
            var r = t.worldBound; string a = t.text.Length > 46 ? t.text.Substring(0, 46) + "…" : t.text; enk = Mathf.Min(enk, t.resolvedStyle.fontSize); if (t.resolvedStyle.fontSize < 17.9f) { s.Append($"\n küçük {t.resolvedStyle.fontSize}: {a}"); say++; }
            var kir = ekr; bool kaydirma = false; for (var x = t.parent; x != null; x = x.parent) { if (x.ClassListContains("unity-scroll-view__content-viewport")) { kaydirma = true; if (r.xMax > x.worldBound.xMax + 1.5f || r.xMin < x.worldBound.xMin - 1.5f) { s.Append($"\n yandan kesik: {a}"); say++; } var w = x.worldBound; if (r.yMin > w.yMax || r.yMax < w.yMin) goto atla; break; } if (x.resolvedStyle.display == DisplayStyle.Flex && (x.ClassListContains("pencere") || x.ClassListContains("defter") || x.ClassListContains("levha") || x.ClassListContains("kenar-panel") || x.ClassListContains("konusma") || x.ClassListContains("kart") || x.ClassListContains("dal") || x is Button)) kir = Rect.MinMaxRect(Mathf.Max(kir.xMin, x.worldBound.xMin), Mathf.Max(kir.yMin, x.worldBound.yMin), Mathf.Min(kir.xMax, x.worldBound.xMax), Mathf.Min(kir.yMax, x.worldBound.yMax)); }
            if (!kaydirma && (r.xMax > kir.xMax + 1.5f || r.yMax > kir.yMax + 1.5f || r.xMin < kir.xMin - 1.5f || r.yMin < kir.yMin - 1.5f)) { s.Append($"\n taşıyor: {a} {r} / {kir}"); say++; }
            var olc = t.MeasureTextSize(t.text, t.contentRect.width + .6f, VisualElement.MeasureMode.AtMost, 0, VisualElement.MeasureMode.Undefined); if (t.resolvedStyle.whiteSpace == WhiteSpace.NoWrap) olc = t.MeasureTextSize(t.text, 0, VisualElement.MeasureMode.Undefined, 0, VisualElement.MeasureMode.Undefined);
            if (olc.x > t.contentRect.width + 2 || olc.y > t.contentRect.height + 3) { s.Append($"\n sığmıyor: {a} ister {olc} var {t.contentRect.size}"); say++; }
            kutular.Add((t, r)); atla:;
        }
        for (int i = 0; i < kutular.Count; i++) for (int j = i + 1; j < kutular.Count; j++) { var a = kutular[i]; var b = kutular[j]; float ox = Mathf.Min(a.r.xMax, b.r.xMax) - Mathf.Max(a.r.xMin, b.r.xMin), oy = Mathf.Min(a.r.yMax, b.r.yMax) - Mathf.Max(a.r.yMin, b.r.yMin); if (ox > 3 && oy > 5 && Pen(a.t) == Pen(b.t) && !Kok.Query<VisualElement>(className: "tanitim").ToList().Any(Gorunur)) { s.Append($"\n üst üste: '{a.t.text}' ve '{b.t.text}'"); if (++say > 40) break; } }
        return s.Append($"\n yazı {yaz.Count}, en küçük {enk}, sorun {say}").ToString();
    }
    public static async Task<string> Cek(string ad) { await Kare(4); string yol = "Ekran/arayuz_" + ad + ".png"; if (System.IO.File.Exists(yol)) System.IO.File.Delete(yol); ScreenCapture.CaptureScreenshot(yol); await Kare(4); for (int i = 0; i < 200 && !System.IO.File.Exists(yol); i++) await Kare(1); return yol; }
    /// Üç çözünürlükte görüntü ve tarama.
    public static async Task<string> Uc(string ad) { var s = new StringBuilder(); foreach (var (w, h) in new[] { (1366, 768), (1600, 900), (1920, 1080) }) { await Coz(w, h); await Bekle(.35f); s.AppendLine(Tara()); await Cek(ad + "_" + h); } return s.ToString(); }
    public static async Task<string> Mod(string m, int pc = 0, int mus = 0) { Y.ModaGec((OyunModu)Enum.Parse(typeof(OyunModu), m), pc, mus); await Kare(4); return Y.Mod + " " + UnityEngine.Cursor.lockState; }
    public static string Durumu() => $"{Y.Mod} imleç {UnityEngine.Cursor.lockState}/{UnityEngine.Cursor.visible} gün {D.gun} {O.Saat} para {D.para} borç {D.borc} pc {string.Join(",", D.pcler.Select(p => p.id + ":" + p.yer))} müşteri {string.Join(",", D.musteriler.Select(m => m.id + ":" + m.durum))} sipariş {string.Join(",", D.siparisler.Select(x => x.id + ":" + x.durum))} eğitim {D.yz.egitim.aktif} hisse {string.Join(",", D.borsa.hisseler.Where(h => h.adet > 0).Select(h => h.kod + h.adet))} adım '{O.SiradakiAdim}'";
    public static string Ilerle(float dk) { O.Ilerle(dk); return Durumu(); }
    public static string Elle(bool a) { Y.ElleZaman = a; return "elle " + a; }
    /// Nesnenin önüne geçer, gerçek E tuşuyla etkileşir.
    public static async Task<string> Git(string ad, float uzak) { string a = Kafe.Dunya.TestKancasi.Isinla(ad, uzak); await Kare(6); string ip = Y.IpucuMetni; return a + " ipucu '" + ip + "' | " + await Klavye("E"); }
    /// Hazir.Kafe'den sonra: biten araştırmalar, yetkiler, borsa botu, borç ve geçmiş dolsun (yalnız deneme durumu).
    public static string Zengin()
    {
        D.para = 60000; var h = new List<string>(); Action<Sonuc> C = s => { if (!s.ok) h.Add(s.neden); }; var v = D.yz.vakalar; for (int i = 0; i < v.Length; i++) v[i] = Mathf.Max(v[i], 70);
        foreach (var id in new[] { "performans", "ariza", "talep", "oturum", "uzaktan", "fiyat", "borsa" }) { var a = O.ArastirmaDurumuBul(id); a.bitti = true; a.egitimPuani = .93f; a.gercekIsabet = .8f; a.surum = 1; a.bittigiGun = D.gun; a.dogru = 7; a.toplam = 9; }
        O.ArastirmaDurumuBul("ariza").takmaAd = "Şükrü Usta'nın gözü"; O.ArastirmaDurumuBul("talep").tahminAlt = .7f; O.ArastirmaDurumuBul("talep").tahminUst = .85f;
        var kart = Katalog.Parcalar.Where(m => m.tur == ParcaTuru.EkranKarti).OrderBy(m => m.kademe).Select(m => m.id).ToList(); C(O.SiparisVer(new List<string> { kart[4], kart[5], kart[2] }, true));
        O.UcretAyarla(75); C(O.BorcAl(2500)); foreach (var pc in D.pcler) C(O.GeceGoreviAyarla(pc.id, KartGorevi.Egitim)); return string.Join(" / ", h) + " " + Durumu();
    }
    public static string Yetki(string id, int y) { var s = O.YetkiAyarla(id, (Yetki)y); return s.ok + s.neden; }
    public static string IlerleSaat(float hedef) { for (int i = 0; i < 1500 && D.dakika < hedef; i++) O.Ilerle(1); return Durumu(); }
    public static string Uyu() { var s = Y.Uyu(); return s.ok + s.neden + Durumu(); }
    public static string KargoAc() { foreach (var s in D.siparisler.ToList()) if (s.durum == SiparisDurumu.Kapida) O.KargoAc(s.id); return Durumu(); }
    public static string Bat() { D.batti = true; D.batisNedeni = ""; D.borc = 4300; return "ok"; }
    public static string Hedef() => Kok.Query<VisualElement>().ToList().Where(e => (e.ClassListContains("hedef") || e.ClassListContains("hedef-serit")) && Gorunur(e)).Select(Ad).FirstOrDefault() ?? "(hedef yok)";
    /// İmleç alanına gerçek IMGUI klavye olayı (UI Toolkit yazıyı buradan alır).
    public static async Task<string> Yaz2(int no, string metin) { Girdi(); var t = Kok.Query<TextField>().ToList().Where(Gorunur).ElementAt(no); await Kaydir(t); var p = Ekran(t); Fare(p, false); await Kare(2); Fare(p, true); await Kare(2); Fare(p, false); await Kare(3); t.SelectAll(); await Kare(1);
        foreach (char c in metin) { EditorGUIUtility.QueueGameViewInputEvent(new Event { type = EventType.KeyDown, character = c }); await Kare(3); } return $"alan '{t.value}'"; }
    /// Yazı alanına hangi olayların geldiğini gösterir.
    public static async Task<string> YaziDene(int no)
    {
        Girdi(); var t = Kok.Query<TextField>().ToList().Where(Gorunur).ElementAt(no); await Kaydir(t); var p = Ekran(t); Fare(p, false); await Kare(2); Fare(p, true); await Kare(2); Fare(p, false); await Kare(3); var g = new List<string>();
        EventCallback<KeyDownEvent> dinle = e => g.Add("KeyDown " + e.keyCode + " '" + (int)e.character + "'"); EventCallback<NavigationMoveEvent> nav = e => g.Add("Nav"); Kok.panel.visualTree.RegisterCallback(dinle, TrickleDown.TrickleDown); Kok.panel.visualTree.RegisterCallback(nav, TrickleDown.TrickleDown);
        var k = Keyboard.current; foreach (var tus in new[] { Key.Backspace, Key.Digit7 }) { InputSystem.QueueStateEvent(k, new KeyboardState(tus)); if (tus == Key.Digit7) InputSystem.QueueTextEvent(k, '7'); await Kare(4); InputSystem.QueueStateEvent(k, new KeyboardState()); await Kare(3); }
        g.Add("|imgui|"); { var gv = Resources.FindObjectsOfTypeAll<EditorWindow>().First(w => w.GetType().Name == "GameView"); gv.Focus(); foreach (var ty in new[] { EventType.KeyDown, EventType.KeyUp }) gv.SendEvent(new Event { type = ty, keyCode = KeyCode.Alpha8 }); gv.SendEvent(new Event { type = EventType.KeyDown, character = (char)56 }); EditorGUIUtility.QueueGameViewInputEvent(new Event { type = EventType.KeyDown, keyCode = KeyCode.Alpha8 }); EditorGUIUtility.QueueGameViewInputEvent(new Event { type = EventType.KeyDown, character = (char)56 }); g.Add("sayi " + Event.GetEventCount()); await Kare(8); } Kok.panel.visualTree.UnregisterCallback(dinle, TrickleDown.TrickleDown);
        return $"alan '{t.value}' odak app {Application.isFocused} oyun penceresi {EditorWindow.focusedWindow?.GetType().Name}: " + string.Join(", ", g);
    }
}
