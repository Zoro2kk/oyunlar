using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using Kafe.Dunya;
using Kafe.Motor;
using Kafe.Ortak;
using Unity.Profiling;
using UnityEngine;
using UnityEngine.Scripting;
using UnityEngine.UIElements;

namespace Kafe.Olcum
{
    /// Derlenmiş oyunda hız ölçümü. Yalnız "-olc <dosya>", "-kareler <klasör>" ya da "-dene <klasör>" ile açılınca kurulur; normal oyunda hiçbir nesne oluşmaz.
    public sealed class HizOlcumu : MonoBehaviour
    {
        string cikti; bool kareler, dene; readonly StringBuilder r = new StringBuilder(); static OyunYonetici Y => OyunYonetici.Ben;

        static string Bayrak(string ad) { var a = Environment.GetCommandLineArgs(); int i = Array.IndexOf(a, ad); return i >= 0 && i + 1 < a.Length ? a[i + 1] : null; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
        static void Basla()
        {
            string o = Bayrak("-olc"), k = Bayrak("-kareler"), n = Bayrak("-dene"); if (o == null && k == null && n == null) return;
            var g = new GameObject("HizOlcumu"); DontDestroyOnLoad(g); var h = g.AddComponent<HizOlcumu>(); h.cikti = k ?? n ?? o; h.kareler = k != null; h.dene = n != null;
            if (h.kareler) { Time.captureDeltaTime = 1f / 30; UnityEngine.Random.InitState(5); }
        }

        IEnumerator Start()
        {
            if (dene) { while (Y == null) yield return null; yield return Dene(); Application.Quit(); yield break; }
            float enUzun = 0; while (Y == null || Time.frameCount < 3) { yield return null; enUzun = Mathf.Max(enUzun, Time.unscaledDeltaTime); }
            Y.ElleZaman = true; Yaz($"acilis_menu_sn {Time.realtimeSinceStartup:F2} en_uzun_kare_ms {enUzun * 1000:F0}"); Bellek("menu");
            yield return kareler ? Cek() : Olc(); if (!kareler) File.WriteAllText(cikti, r.ToString()); Application.Quit();
        }
        void Yaz(string s) { r.AppendLine(s); if (!kareler) File.WriteAllText(cikti, r.ToString()); }

        // --- Hazır kafe: gerçek komutlarla, sabit tohumla; her derlemede aynı kayıt ---
        static Durum Kafe()
        {
            var o = Oyun.Yeni(12345); var d = o.D; d.para = 90000;
            List<string> Takim(int kd) => Enumerable.Range(0, 10).Select(t =>
            {
                var a = Katalog.Parcalar.Where(m => (int)m.tur == t).OrderBy(m => m.kademe).ToList(); int k = t == 5 ? kd * 2 - 1 : Math.Min(kd, a.Count);
                if (t == 2) k = kd >= 3 ? 5 : kd; if (t == 1) k = kd >= 3 ? 4 : kd; if (t == 4) k = kd; return a[Math.Min(k, a.Count) - 1].id;
            }).ToList();
            for (int i = 0; i < 4; i++) { var l = Takim(i < 3 ? i + 1 : 2); if (i is 1 or 2) l.Add("MasaSeti1"); o.SiparisVer(l, false); if (i == 0) o.Ilerle(11); }
            for (int k = 0; k < 60 && d.siparisler.Any(s => s.durum == SiparisDurumu.Yolda); k++) { o.Ilerle(30); if (d.dakika > 1300) o.Uyu(); }
            foreach (var s in d.siparisler.ToList()) if (s.durum == SiparisDurumu.Kapida) o.KargoAc(s.id);
            for (int i = 0; i < 4; i++)
            {
                if (i is 1 or 2) { var ms = o.Depo(ParcaTuru.MasaSeti); if (ms.Count > 0) o.MasaEkle(ms[0].id); }
                o.YeniPcBaslat(o.Depo(ParcaTuru.Kasa)[0].id); int pc = o.TezgahtakiPc.id;
                for (int t = 1; t < (i == 3 ? 5 : 8); t++) { var u = o.Depo((ParcaTuru)t).FirstOrDefault(p => o.UyumKontrol(pc, p.id).ok); if (u != null) o.ParcaTak(pc, u.id); }
                if (i < 3) { o.SistemKur(pc); o.PcTasi(pc, PcYeri.Masa, d.masalar[i].id); }
            }
            o.SiparisVer(Takim(1), true); for (int k = 0; k < 90 && d.siparisler.Any(s => s.durum == SiparisDurumu.Yolda); k++) o.Ilerle(1);
            o.SabahRaporunuKapat(); d.musteriler.Clear(); d.dukkanAcik = false;
            for (int i = 0; i < 6; i++)
            {
                var m = new Musteri { id = o.YeniId(), ad = "Deneme " + (i + 1), gorunus = i, tip = (MusteriTipi)(i % 5), durum = i < 3 ? MusteriDurumu.Oturuyor : MusteriDurumu.Kapida, sabir = 99999, istenenDakika = 9999, kalanDakika = 9999, enAzFps = 30, replik = "Boş yer var mı?" };
                d.musteriler.Add(m); if (i < 3) { m.masaId = d.masalar[i].id; d.masalar[i].musteriId = m.id; } else d.masalar.ForEach(_ => { });
            }
            foreach (var p in d.pcler) { p.ariza = ArizaTuru.Yok; p.belirti = ""; p.planArizaGunu = 0; }
            d.dakika = 800; return d;
        }
        void Yukle(Durum d) { File.WriteAllText(Y.KayitYolu, JsonUtility.ToJson(d)); var s = Y.Yukle(); if (!s.ok) Yaz("yukleme HATA " + s.neden); }

        static IEnumerator Bekle(float sn) { for (float b = Time.time + sn; Time.time < b;) yield return null; }
        static VisualElement Kok => FindAnyObjectByType<UIDocument>().rootVisualElement;
        static void Tikla(Button b) { using var e = NavigationSubmitEvent.GetPooled(); e.target = b; b.SendEvent(e); }
        static List<Button> Simgeler() => Kok.Query<Button>(className: "simge").ToList();
        static void Bak(Vector3 yer, Vector3 hedef) { var f = hedef - (yer + Vector3.up * 1.64f); Oyuncu.Ben.Yerlestir(yer, Mathf.Atan2(f.x, f.z) * Mathf.Rad2Deg, -Mathf.Atan2(f.y, new Vector2(f.x, f.z).magnitude) * Mathf.Rad2Deg); }
        static void GenisBakis() => Bak(new Vector3(2.7f, 0, 1.6f), new Vector3(-2.2f, .6f, -1.3f));

        // --- Ölçüm ---
        IEnumerator Olc()
        {
            QualitySettings.vSyncCount = 0; Application.targetFrameRate = -1; Yaz($"ekran {Screen.width}x{Screen.height} {SystemInfo.graphicsDeviceName} {SystemInfo.graphicsDeviceType}");
            yield return Sure("menu", 3); if (Y.KayitVar) { Yaz("KAYIT VAR, durdum"); yield break; }
            yield return An("yeni_oyun", () => Y.YeniOyun(), 2); GenisBakis(); yield return Sure("bos_garaj", 5); Bellek("bos_garaj");
            // Oyunda ilk kez görülen şeyler: model ve dokular o an okunur
            yield return An("ilk_kisisel_pc", () => Y.ModaGec(OyunModu.KisiselPc), 1); Y.ModaGec(OyunModu.Gezinti); yield return Bekle(.7f); yield return An("ilk_tezgah", () => Y.ModaGec(OyunModu.Toplama), 1); Y.ModaGec(OyunModu.Gezinti); yield return Bekle(.7f);
            for (int i = 0; i < 2; i++) { int no = i; yield return An("ilk_musteri_" + (i + 1), () => { var o = Y.Oyun; o.D.musteriler.Add(new Musteri { id = o.YeniId(), ad = "Yeni", gorunus = no, durum = MusteriDurumu.Kapida, sabir = 9999, istenenDakika = 60, kalanDakika = 60 }); }, 1.2f); }
            yield return An("ilk_kargo", () => { var o = Y.Oyun; o.SiparisVer(Enumerable.Range(0, 10).Select(t => Katalog.Parcalar.Where(m => (int)m.tur == t).OrderBy(m => m.fiyat).First().id).ToList(), false); o.Ilerle(11); }, 1.2f);
            yield return An("ilk_kargo_ac", () => { var k = GameObject.Find("Kargo_" + Y.Oyun.D.siparisler[0].id); k.GetComponent<Etkilesimli>().Yap(); }, 2.5f);
            yield return An("kafe_yukle", () => Yukle(Kafe()), 2); GenisBakis(); yield return Bekle(1); yield return Sure("kafe_gezinti", 6); Y.Oyun.D.dakika = 1300; yield return Bekle(1); yield return Sure("kafe_gece", 5); Y.Oyun.D.dakika = 800; yield return Bekle(1);
            yield return An("tezgaha_giris", () => Y.ModaGec(OyunModu.Toplama, Y.Oyun.TezgahtakiPc.id), 1.5f); yield return Sure("tezgah", 5);
            var t = DunyaKurucu.Ben.Tezgah; yield return An("hayalet_ilk", () => t.Tut(ParcaTuru.EkranKarti), .5f); t.BirakGeri(); yield return Bekle(.5f); yield return An("parca_tak", () => t.OtomatikTak(ParcaTuru.EkranKarti), 1.2f);
            Y.ModaGec(OyunModu.Gezinti); yield return Bekle(1); yield return An("kisisel_pc_giris", () => Y.ModaGec(OyunModu.KisiselPc), 1.2f);
            var l = Simgeler(); for (int i = 0; i < l.Count; i++) { var b = l[i]; yield return An("pencere_" + (i + 1), () => Tikla(b), .6f); }
            yield return Sure("kisisel_pc_7_pencere", 6); yield return An("kisisel_pc_cikis", () => Y.ModaGec(OyunModu.Gezinti), 1);
            int mid = Y.Oyun.D.musteriler.First(m => m.durum == MusteriDurumu.Kapida).id; yield return An("konusma_giris", () => Y.ModaGec(OyunModu.MusteriKonusma, 0, mid), 1.2f); yield return Sure("konusma", 5); Y.ModaGec(OyunModu.Gezinti); yield return Bekle(1);
            for (int i = 0; i < 3; i++) { int no = i; yield return An("musteri_dogma_" + (i + 1), () => { var o = Y.Oyun; o.D.musteriler.Add(new Musteri { id = o.YeniId(), ad = "Yeni", gorunus = no + 3, durum = MusteriDurumu.Kapida, sabir = 9999, istenenDakika = 60, kalanDakika = 60 }); }, 1.2f); }
            yield return An("kargo_ac", () => { var k = GameObject.Find("Kargo_" + Y.Oyun.D.siparisler.First(s => s.durum == SiparisDurumu.Kapida).id); k.GetComponent<Etkilesimli>().Yap(); }, 1.5f);
            for (int i = 0; i < 3; i++) yield return An("yansima_yenile_" + (i + 1), () => DunyaKurucu.Ben.isik.ProbYenile(), 1); yield return An("kaydet", () => Y.Kaydet(), .5f);
            Y.Oyun.D.dakika = 1210; yield return Bekle(1); yield return An("uyu", () => Y.Uyu(), 1.5f); Bellek("son");
        }

        void Bellek(string ad)
        {
            long Oku(string s) { using var p = ProfilerRecorder.StartNew(ProfilerCategory.Memory, s); return p.Valid ? p.CurrentValue / 1048576 : -1; }
            Yaz($"bellek {ad}: sistem {Oku("System Used Memory")} MB, ayrilan {Oku("Total Reserved Memory")} MB, kullanilan {Oku("Total Used Memory")} MB, ekran_karti {Oku("Gfx Used Memory")} MB, doku {Texture.currentTextureMemory / 1048576} MB, GC {GC.GetTotalMemory(false) / 1024} KB");
        }

        IEnumerator An(string ad, Action yap, float sn)
        {
            yield return null; float t0 = Time.realtimeSinceStartup; yap(); float komut = Time.realtimeSinceStartup - t0; yield return null; float ilk = Time.realtimeSinceStartup - t0, en = Time.unscaledDeltaTime, iki = 0;
            var dizi = new StringBuilder(); int no = 1;
            for (float b = Time.unscaledTime + sn; Time.unscaledTime < b;) { yield return null; float x = Time.unscaledDeltaTime; no++; if (x > .010f && dizi.Length < 200) dizi.Append($" {no}:{x * 1000:F0}"); if (x > en) { iki = en; en = x; } else if (x > iki) iki = x; }
            Yaz($"an {ad}: komut {komut * 1000:F1} ms, ilk kare {ilk * 1000:F1} ms, en uzun kare {en * 1000:F1} ms, ikinci {iki * 1000:F1} ms" + (dizi.Length > 0 ? "; 10 ms üstü kareler" + dizi : ""));
        }

        readonly double[] kare = new double[60000], gpu = new double[60000], ana = new double[60000], cizim = new double[60000]; readonly FrameTiming[] ft = new FrameTiming[1];
        IEnumerator Sure(string ad, float sn)
        {
            yield return Bekle(1); var c = ProfilerCategory.Render;
            using var pas = ProfilerRecorder.StartNew(c, "SetPass Calls Count"); using var ciz = ProfilerRecorder.StartNew(c, "Draw Calls Count"); using var ucgen = ProfilerRecorder.StartNew(c, "Triangles Count"); using var kose = ProfilerRecorder.StartNew(c, "Vertices Count"); using var golge = ProfilerRecorder.StartNew(c, "Shadow Casters Count");
            GC.Collect(); yield return null; yield return null; GarbageCollector.GCMode = GarbageCollector.Mode.Disabled; int n = 0, g = 0; double tp = 0, tc = 0, tu = 0, tk = 0, tg = 0; long m0 = GC.GetTotalMemory(false);
            for (float b = Time.unscaledTime + sn; Time.unscaledTime < b && n < kare.Length;)
            {
                yield return null; kare[n++] = Time.unscaledDeltaTime * 1000; tp += pas.LastValue; tc += ciz.LastValue; tu += ucgen.LastValue; tk += kose.LastValue; tg += golge.LastValue;
                FrameTimingManager.CaptureFrameTimings(); if (FrameTimingManager.GetLatestTimings(1, ft) > 0 && ft[0].gpuFrameTime > 0) { gpu[g] = ft[0].gpuFrameTime; cizim[g] = ft[0].cpuRenderThreadFrameTime; ana[g++] = ft[0].cpuMainThreadFrameTime; }
            }
            long gc = GC.GetTotalMemory(false) - m0; GarbageCollector.GCMode = GarbageCollector.Mode.Enabled;
            Array.Sort(kare, 0, n); Array.Sort(gpu, 0, g); Array.Sort(ana, 0, g); Array.Sort(cizim, 0, g); double Y1(double[] a, int s, double o) => s == 0 ? -1 : a[(int)((s - 1) * o)];
            Yaz($"sure {ad}: kare {n}, ortanca {Y1(kare, n, .5):F2} ms, %99 {Y1(kare, n, .99):F2}, en kotu {Y1(kare, n, 1):F2}, gpu {Y1(gpu, g, .5):F2}, cpu ana {Y1(ana, g, .5):F2}, cpu cizim {Y1(cizim, g, .5):F2}, cizim {tc / n:F0}, setpass {tp / n:F0}, ucgen {tu / n:F0}, kose {tk / n:F0}, golge {tg / n:F0}, GC {gc / (double)n:F0} B/kare");
        }

        // --- Derlenmiş oyunu düğmelerinden dener: kayıt yoksa "Yeni oyun", varsa "Devam et"; zaman oyuncudaki gibi akar ---
        IEnumerator Dene()
        {
            Directory.CreateDirectory(cikti); bool kayit = Y.KayitVar; string on = kayit ? "devam_" : "yeni_", dosya = Path.Combine(cikti, on + "dene.txt"); void Not(string m) { r.AppendLine(m); File.WriteAllText(dosya, r.ToString()); }
            IEnumerator Al(string ad) { yield return new WaitForEndOfFrame(); ScreenCapture.CaptureScreenshot(Path.Combine(cikti, on + ad + ".png")); yield return null; yield return null; }
            Button Dugme(string yazi) => Kok.Query<Button>().ToList().FirstOrDefault(b => b.resolvedStyle.display != DisplayStyle.None && (b.text == yazi || b.Query<Label>().ToList().Any(l => l.text == yazi)));
            string Hal() { var d = Y.Oyun?.D; return d == null ? "oyun yok" : $"kip {Y.Mod}, gün {d.gun}, dakika {d.dakika:F1}, para {d.para}, sipariş {d.siparisler.Count}, pc {d.pcler.Count}, imleç {UnityEngine.Cursor.lockState}"; }
            yield return new WaitForSecondsRealtime(4); yield return Al("menu"); var b0 = Dugme(kayit ? "Devam et" : "Yeni oyun"); Not($"kayıt {kayit}, düğme {(b0 != null ? "var" : "YOK")}"); if (b0 == null) yield break;
            Tikla(b0); yield return new WaitForSecondsRealtime(3); Not(Hal()); yield return Al("oyun");
            if (!kayit) { var s = Y.Oyun.SiparisVer(new List<string> { Katalog.Parcalar.OrderBy(m => m.fiyat).First().id }, false); Not("sipariş " + s.ok + " " + s.neden); yield return new WaitForSecondsRealtime(8); Not(Hal()); }
            Y.ModaGec(OyunModu.KisiselPc); yield return new WaitForSecondsRealtime(1); Tikla(Simgeler()[0]); yield return new WaitForSecondsRealtime(1); yield return Al("pc"); Y.ModaGec(OyunModu.Gezinti); yield return new WaitForSecondsRealtime(1);
            var bozuk = FindObjectsByType<Renderer>(FindObjectsInactive.Include).SelectMany(x => x.sharedMaterials).Where(m => m == null || m.shader == null || !m.shader.isSupported || m.shader.name.Contains("Error")).ToList(); Not($"bozuk malzeme {bozuk.Count}");
            Not("sahnedeki özel shader: " + string.Join(", ", FindObjectsByType<Renderer>().SelectMany(x => x.sharedMaterials).Where(m => m).Select(m => m.shader.name).Distinct()));
            var ses = FindObjectsByType<AudioSource>(); var dalga = new float[1024]; float tepe = 0; for (int i = 0; i < 40; i++) { AudioListener.GetOutputData(dalga, 0); tepe = Mathf.Max(tepe, dalga.Max(Mathf.Abs)); yield return null; } Not($"çalan ses {ses.Count(x => x.isPlaying)}, çıkış tepe {tepe:F4}, düzey {AudioListener.volume:F2}");
            Not(Hal()); Y.ModaGec(OyunModu.Duraklat); yield return new WaitForSecondsRealtime(.6f); yield return Al("duraklat"); var k = Dugme("Kaydedip ana menüye dön"); Not("kaydet düğmesi " + (k != null)); if (k != null) Tikla(k); yield return new WaitForSecondsRealtime(1.5f); Not($"menüde: kayıt var {Y.KayitVar}, kip {Y.Mod}, Devam et düğmesi {Dugme("Devam et") != null}"); yield return Al("menu_son");
        }

        // --- Karşılaştırma kareleri: zaman sabit adımla akar ---
        IEnumerator Cek()
        {
            Directory.CreateDirectory(cikti); if (Y.KayitVar) yield break;
            IEnumerator Al(string ad) { yield return new WaitForEndOfFrame(); ScreenCapture.CaptureScreenshot(Path.Combine(cikti, ad + ".png")); yield return null; yield return null; }
            yield return Bekle(1); yield return Al("menu"); UnityEngine.Random.InitState(9); Yukle(Kafe()); GenisBakis(); var d = Y.Oyun.D; var isik = DunyaKurucu.Ben.isik;
            foreach (var (ad, dk) in new[] { ("gunduz", 800f), ("aksam", 1110f), ("gece", 1300f) }) { d.dakika = dk; yield return Bekle(1.5f); yield return Al(ad); }
            Bak(new Vector3(-1.2f, 0, -.9f), new Vector3(-3.6f, .95f, -.4f)); yield return Bekle(.5f); yield return Al("gece_masa"); Bak(new Vector3(.4f, 0, .3f), new Vector3(3.6f, 1f, .75f)); yield return Bekle(.5f); yield return Al("gece_masa3");
            d.dakika = 800; yield return Bekle(1.5f); Bak(new Vector3(-1.2f, 0, -.9f), new Vector3(-3.6f, .95f, -.4f)); yield return Bekle(.5f); yield return Al("gunduz_masa"); Bak(new Vector3(0, 0, 0), new Vector3(3.5f, 1f, -2)); yield return Bekle(.5f); yield return Al("gunduz_kapi");
            Y.ModaGec(OyunModu.Toplama, Y.Oyun.TezgahtakiPc.id); yield return Bekle(1.5f); yield return Al("tezgah"); Y.ModaGec(OyunModu.Gezinti); yield return Bekle(1);
            Y.ModaGec(OyunModu.KisiselPc); yield return Bekle(1.5f); yield return Al("pc_bos"); foreach (var b in Simgeler()) { Tikla(b); yield return Bekle(.5f); } yield return Al("pc_7"); Y.ModaGec(OyunModu.Gezinti); yield return Bekle(1);
            Y.ModaGec(OyunModu.MusteriKonusma, 0, d.musteriler.First(m => m.durum == MusteriDurumu.Kapida).id); yield return Bekle(1.5f); yield return Al("konusma"); Y.ModaGec(OyunModu.Gezinti); yield return Bekle(1);
            Bak(new Vector3(-1.2f, 0, -.9f), new Vector3(-3.6f, .95f, -.4f)); d.dakika = 1300; d.sigortaAtik = true; yield return Bekle(3); yield return Al("sigorta_atik"); Bak(new Vector3(-1.2f, 0, .6f), new Vector3(-1.75f, .9f, 2.6f)); yield return Bekle(.5f); yield return Al("sigorta_pc"); d.sigortaAtik = false; yield return Bekle(3); yield return Al("sigorta_kalkti");
        }
    }
}
