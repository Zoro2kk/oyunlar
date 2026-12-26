using System; using System.Linq; using System.Collections.Generic; using Kafe.Dunya; using Kafe.Motor; using Kafe.Ortak; using UnityEngine; using UnityEditor;
public static class Kos
{
    static OyunYonetici Y => OyunYonetici.Ben;
    public static string Yeni() { Y.ElleZaman = true; Y.YeniOyun(); return TestKancasi.Ozet() + " masa " + Y.Oyun.D.masalar.Count + " katalog " + Katalog.Parcalar.Count; }
    public static string Ozet() => TestKancasi.Ozet();
    public static string Kamera(float x, float y, float z, float hx, float hy, float hz, float fov) { TestKancasi.Kamera(new Vector3(x, y, z), new Vector3(hx, hy, hz), fov); return "ok"; }
    public static string Saat(float d) { TestKancasi.Saat(d); return "ok"; }
    // Boş motorda müşteri denemesi: Durum elle dolar
    public static string MusteriDene(int n) { var d = Y.Oyun.D; while (d.masalar.Count < 3) d.masalar.Add(new Masa { id = Y.Oyun.YeniId() }); for (int i = 0; i < n; i++) d.musteriler.Add(new Musteri { id = Y.Oyun.YeniId(), ad = "Deneme " + i, gorunus = i, durum = MusteriDurumu.Kapida }); return "ok"; }
    public static string Oturt(int i, int masa) { var d = Y.Oyun.D; var m = d.musteriler[i]; m.durum = MusteriDurumu.Oturuyor; m.masaId = d.masalar[masa].id; d.masalar[masa].musteriId = m.id; return m.id.ToString(); }
    public static string Gonder(int i) { var d = Y.Oyun.D; var m = d.musteriler[i]; foreach (var k in d.masalar) if (k.musteriId == m.id) k.musteriId = 0; d.musteriler.RemoveAt(i); return "ok"; }
    public static string Mod(string m) { Y.ModaGec((OyunModu)Enum.Parse(typeof(OyunModu), m)); return Y.Mod.ToString(); }
}
public static class Gercek
{
    static OyunYonetici Y => OyunYonetici.Ben; static Oyun O => Y.Oyun; static Durum D => O.D;
    static string S(Sonuc s) => s.ok ? "ok" : "HATA " + s.neden;
    public static string Basla() { Y.ElleZaman = true; Y.YeniOyun(); return D1(); }
    public static string D1() => $"gun {D.gun} {O.Saat} para {D.para} masa {D.masalar.Count} parca {D.parcalar.Count} pc {D.pcler.Count} musteri {D.musteriler.Count} siparis {string.Join(",", D.siparisler.Select(s => s.id + ":" + s.durum))} adim '{O.SiradakiAdim}'\n" + TestKancasi.Ozet();
    public static string Katalog1() => string.Join("\n", Katalog.Parcalar.Select(m => $"{m.id} {m.tur} k{m.kademe} {m.fiyat} boy{m.boyMm} {m.ad}"));
    public static string Siparis(int kademe, bool hizli) { var l = Enumerable.Range(0, 10).Select(t => { var h = Katalog.Parcalar.Where(m => (int)m.tur == t).OrderBy(m => m.kademe).ToList(); return h[Math.Min(kademe - 1, h.Count - 1)].id; }).ToList(); return S(O.SiparisVer(l, hizli)) + " " + D1(); }
    public static string SiparisId(string ids) => S(O.SiparisVer(ids.Split(',').ToList(), false));
    public static string Para(int p) { D.para = p; return "ok"; }
    public static string Ilerle(float dk) { O.Ilerle(dk); return D1(); }
    public static string KargoAc() { var s = string.Join(";", D.siparisler.Where(x => x.durum == SiparisDurumu.Kapida).Select(x => x.id).ToList().Select(i => TestKancasi.Etkiles("Kargo_" + i))); return s + " " + D1(); }
    public static string Tak(string t) => t + " " + TestKancasi.ParcaTak((ParcaTuru)Enum.Parse(typeof(ParcaTuru), t));
    public static string Sok(string t) => t + " " + TestKancasi.ParcaSok((ParcaTuru)Enum.Parse(typeof(ParcaTuru), t));
    public static string Kur1() { var p = O.TezgahtakiPc; if (p == null) return "pc yok"; return S(O.SistemKur(p.id)) + " " + JsonUtility.ToJson(p); }
    public static string Masaya(int masa) { var p = O.TezgahtakiPc; return S(O.PcTasi(p.id, PcYeri.Masa, D.masalar[masa].id)); }
    public static string Rafa() { var p = O.TezgahtakiPc; return S(O.PcTasi(p.id, PcYeri.Raf, 0)); }
    public static string Oturt() { var m = D.musteriler.FirstOrDefault(x => x.durum == MusteriDurumu.Kapida); var k = D.masalar.FirstOrDefault(x => x.pcId != 0 && x.musteriId == 0); return m == null || k == null ? "yok" : S(O.MusteriOturt(m.id, k.id)); }
    public static string Etkiles(string ad) => TestKancasi.Etkiles(ad) + " | " + D1();
    public static string Isinla(string ad, float uzak, float aci) => TestKancasi.Isinla(ad, uzak, aci);
}
public static class Hazir
{
    static OyunYonetici Y => OyunYonetici.Ben; static Oyun O => Y.Oyun; static Durum D => O.D;
    /// Gerçek komutlarla n PC'li kafe kurar (para testte bol verilir).
    public static string Kafe(int n, int kademe) { Y.ElleZaman = true; Y.YeniOyun(); D.para = 60000; var h = new List<string>(); Action<Sonuc> C = s => { if (!s.ok) h.Add(s.neden); };
        for (int i = 0; i < n; i++) { int kd = kademe > 0 ? kademe : i + 1; var l = Enumerable.Range(0, 10).Select(t => { var a = Katalog.Parcalar.Where(m => (int)m.tur == t).OrderBy(m => m.kademe).ToList(); int k = t == 5 || t == 2 ? Math.Min(kd * 2 - 1, a.Count) : Math.Min(kd, a.Count); if (t == 2) k = kd >= 3 ? 5 : Math.Min(kd, 3); if (t == 1) k = kd >= 3 ? 4 : kd; if (t == 4) k = t == 4 && kd >= 3 ? 3 : kd; return a[k - 1].id; }).ToList(); if (i > 0) l.Add("MasaSeti1"); C(O.SiparisVer(l, false)); O.Ilerle(i == 0 ? 11 : 0); }
        for (int k = 0; k < 60 && D.siparisler.Any(s => s.durum == SiparisDurumu.Yolda); k++) { if (D.gun > 2) break; O.Ilerle(30); if (D.dakika > 1300) C(O.Uyu()); }
        foreach (var s in D.siparisler.ToList()) if (s.durum == SiparisDurumu.Kapida) C(O.KargoAc(s.id));
        for (int i = 0; i < n; i++) { if (i > 0) { var ms = O.Depo(ParcaTuru.MasaSeti); if (ms.Count > 0) C(O.MasaEkle(ms[0].id)); } C(O.YeniPcBaslat(O.Depo(ParcaTuru.Kasa)[0].id)); int pc = O.TezgahtakiPc.id; for (int t = 1; t < 8; t++) { var d = O.Depo((ParcaTuru)t); var u = d.FirstOrDefault(p => O.UyumKontrol(pc, p.id).ok); if (u == null) { h.Add("uyan yok " + (ParcaTuru)t); continue; } C(O.ParcaTak(pc, u.id)); } C(O.SistemKur(pc)); C(O.PcTasi(pc, PcYeri.Masa, D.masalar[Math.Min(i, D.masalar.Count - 1)].id)); }
        O.SabahRaporunuKapat(); Y.ModaGec(OyunModu.Gezinti); return "hatalar: " + string.Join(" / ", h) + "\n" + Gercek.D1(); }
    public static string Musteri(int n) { for (int i = 0; i < 400 && D.musteriler.Count(m => m.durum == MusteriDurumu.Kapida) < n; i++) O.Ilerle(1); return Gercek.D1(); }
}
public static class Kilit { public static string Ac(bool kilitle) { if (kilitle) EditorApplication.LockReloadAssemblies(); else EditorApplication.UnlockReloadAssemblies(); return "ok"; } }
public static class Izle
{
    /// Basan ayağın dünyadaki kaymasını ve müşteriler arası en yakın mesafeyi kare kare ölçer.
    static Dictionary<int, Vector3> son = new Dictionary<int, Vector3>(); static float kayma, sure, yakin; static int kare, basan; static float enKotu; static double t0;
    static Dictionary<int, Vector3> ilk = new Dictionary<int, Vector3>(); static List<float> kaymalar = new List<float>();
    public static async System.Threading.Tasks.Task<string> Olc(float sn)
    {
        ilk.Clear(); kaymalar.Clear(); yakin = 9; string yer = ""; float bit = Time.time + sn; int k0 = Time.frameCount; var icinde = new HashSet<string>();
        while (Time.time < bit)
        {
            var l = MusteriGorunumu.Hepsi; for (int i = 0; i < l.Count; i++)
            {
                var m = l[i]; if (m.SolBasiyor) { if (!ilk.ContainsKey(m.MusteriId)) ilk[m.MusteriId] = m.SolTaban; else son[m.MusteriId] = m.SolTaban; }
                else if (ilk.ContainsKey(m.MusteriId)) { if (son.ContainsKey(m.MusteriId)) kaymalar.Add(Vector3.Distance(ilk[m.MusteriId], son[m.MusteriId])); ilk.Remove(m.MusteriId); son.Remove(m.MusteriId); }
                for (int j = i + 1; j < l.Count; j++) { float d = Vector3.Distance(m.transform.position, l[j].transform.position); if (d < yakin) { yakin = d; yer = m.MusteriId + "-" + l[j].MusteriId + " " + m.transform.position + " " + m.Durum + "/" + l[j].Durum; } }
                if (m.Durum == MusteriGorunumu.Hal.Yuruyor) foreach (var c in Physics.OverlapCapsule(m.transform.position + Vector3.up * .4f, m.transform.position + Vector3.up * 1.4f, .16f, ~(1 << 8), QueryTriggerInteraction.Ignore)) if (c.GetComponentInParent<MusteriGorunumu>() != m && c.name != "Zemin" && c.name != "DuvarOn") icinde.Add(m.MusteriId + ">" + c.name + "@" + m.transform.position.ToString("F1"));
            }
            await System.Threading.Tasks.Task.Yield();
        }
        kaymalar.Sort(); return $"adim {kaymalar.Count} kayma orta {(kaymalar.Count > 0 ? kaymalar[kaymalar.Count / 2] : 0):F3} m en cok {(kaymalar.Count > 0 ? kaymalar[kaymalar.Count - 1] : 0):F3} m; en yakin iki kisi {yakin:F2} m {yer}; kare {Time.frameCount - k0}; ic ice: {string.Join(" ", icinde.Take(12))}";
    }
}
public static class Fare
{
    static UnityEngine.InputSystem.Mouse M => UnityEngine.InputSystem.Mouse.current;
    public static string Coz(int w, int h) { PlayModeWindow.SetCustomRenderingResolution((uint)w, (uint)h, "KafeTest"); return Screen.width + "x" + Screen.height; }
    public static async System.Threading.Tasks.Task Kare(int n) { for (int i = 0; i < n; i++) { int f = Time.frameCount; while (Time.frameCount == f) await System.Threading.Tasks.Task.Yield(); } }
    public static void Gonder(Vector2 p, bool sol, bool sag, Vector2 d) { var s = new UnityEngine.InputSystem.LowLevel.MouseState { position = p, delta = d }; if (sol) s = s.WithButton(UnityEngine.InputSystem.LowLevel.MouseButton.Left); if (sag) s = s.WithButton(UnityEngine.InputSystem.LowLevel.MouseButton.Right); UnityEngine.InputSystem.InputSystem.QueueStateEvent(M, s); }
    public static Vector2 Ekran(Vector3 d) => Oyuncu.Ben.kamera.WorldToScreenPoint(d);
    /// Gerçek fare olaylarıyla: gözdeki parçayı tut, PC'ye sürükle, bırak.
    public static async System.Threading.Tasks.Task<string> Surukle(string tur, float dx, float dy)
    {
        UnityEngine.InputSystem.InputSystem.settings.editorInputBehaviorInPlayMode = UnityEngine.InputSystem.InputSettings.EditorInputBehaviorInPlayMode.AllDeviceInputAlwaysGoesToGameView; UnityEngine.InputSystem.InputSystem.settings.backgroundBehavior = UnityEngine.InputSystem.InputSettings.BackgroundBehavior.IgnoreFocus;
        var goz = GameObject.Find("Goz_" + tur).transform; var a = Ekran(goz.position + Vector3.up * .02f); var b = Ekran(GameObject.Find("TezgahPcYeri").transform.position + Vector3.up * .2f) + new Vector2(dx, dy); float t0 = Time.time;
        Gonder(a, false, false, Vector2.zero); await Kare(3); string ip = OyunYonetici.Ben.IpucuMetni; int vurgu = OyunYonetici.Ben.VurgulananParcaId; Gonder(a, true, false, Vector2.zero); await Kare(2);
        for (int i = 1; i <= 20; i++) { Gonder(Vector2.Lerp(a, b, i / 20f), true, false, (b - a) / 20); await Kare(1); } await Kare(12); string ip2 = OyunYonetici.Ben.IpucuMetni; Gonder(b, false, false, Vector2.zero); await Kare(3);
        float bek = Time.time + 1; while (Time.time < bek) await System.Threading.Tasks.Task.Yield(); return $"{tur} ipucu '{ip}' vurgu {vurgu} / '{ip2}' sure {Time.time - t0:F2} pc {JsonUtility.ToJson(OyunYonetici.Ben.Oyun.TezgahtakiPc)?.Substring(0, 130)}";
    }
    public static async System.Threading.Tasks.Task<string> Tut(string tur) { var goz = GameObject.Find("Goz_" + tur).transform; var a = Ekran(goz.position + Vector3.up * .02f); var b = Ekran(GameObject.Find("TezgahPcYeri").transform.position + Vector3.up * .2f); Gonder(a, false, false, Vector2.zero); await Kare(3); Gonder(a, true, false, Vector2.zero); await Kare(2); for (int i = 1; i <= 20; i++) { Gonder(Vector2.Lerp(a, b, i / 20f), true, false, (b - a) / 20); await Kare(1); } await Kare(20); return OyunYonetici.Ben.IpucuMetni; }
    public static async System.Threading.Tasks.Task<string> CiftTik(string tur) { var a = Ekran(GameObject.Find("Goz_" + tur).transform.position + Vector3.up * .02f); Gonder(a, false, false, Vector2.zero); await Kare(3); for (int i = 0; i < 2; i++) { Gonder(a, true, false, Vector2.zero); await Kare(3); Gonder(a, false, false, Vector2.zero); await Kare(4); } float bek = Time.time + 1; while (Time.time < bek) await System.Threading.Tasks.Task.Yield(); return JsonUtility.ToJson(OyunYonetici.Ben.Oyun.TezgahtakiPc)?.Substring(0, 130); }
    public static async System.Threading.Tasks.Task<string> SagTik(string tur) { int i = (int)Enum.Parse(typeof(ParcaTuru), tur); var a = Ekran(TestKancasi.Sinir(DunyaKurucu.Ben.Tezgah.Pc.Parcalar[i]).center); Gonder(a, false, false, Vector2.zero); await Kare(3); string ip = OyunYonetici.Ben.IpucuMetni; Gonder(a, false, true, Vector2.zero); await Kare(3); Gonder(a, false, false, Vector2.zero); float bek = Time.time + .8f; while (Time.time < bek) await System.Threading.Tasks.Task.Yield(); return ip + " " + JsonUtility.ToJson(OyunYonetici.Ben.Oyun.TezgahtakiPc)?.Substring(0, 130); }
}
public static class Olcum
{
    public static async System.Threading.Tasks.Task<string> Kare(int w, int h, float sn)
    {
        Fare.Coz(w, h); int eski = Application.targetFrameRate, vs = QualitySettings.vSyncCount; Application.targetFrameRate = -1; QualitySettings.vSyncCount = 0; float b = Time.unscaledTime + 1.5f; while (Time.unscaledTime < b) await System.Threading.Tasks.Task.Yield();
        var g = new List<double>(); var c = new List<double>(); var d = new List<float>(); var ft = new FrameTiming[1]; int f = Time.frameCount; b = Time.unscaledTime + sn; int son = f;
        while (Time.unscaledTime < b) { await System.Threading.Tasks.Task.Yield(); if (Time.frameCount == son) continue; son = Time.frameCount; FrameTimingManager.CaptureFrameTimings(); if (FrameTimingManager.GetLatestTimings(1, ft) > 0 && ft[0].gpuFrameTime > 0) { g.Add(ft[0].gpuFrameTime); c.Add(ft[0].cpuMainThreadFrameTime); } d.Add(Time.unscaledDeltaTime * 1000); }
        Application.targetFrameRate = eski; QualitySettings.vSyncCount = vs; g.Sort(); c.Sort(); d.Sort(); double M(List<double> l, double o) => l.Count == 0 ? -1 : l[(int)((l.Count - 1) * o)];
        return $"{Screen.width}x{Screen.height} kare {son - f} / {sn}s; gpu orta {M(g, .5):F2} ms %95 {M(g, .95):F2}; cpu ana {M(c, .5):F2} ms; delta orta {d[d.Count / 2]:F2} ms %99 {d[(int)(d.Count * .99f)]:F2}; cizim {UnityStats.setPassCalls} setpass; gpu {SystemInfo.graphicsDeviceName}";
    }
}
public static class Kalabalik
{
    static OyunYonetici Y => OyunYonetici.Ben;
    /// 6 müşteri sırayla gelir, 3'ü oturur, sonra bekleyenler ve oturanlar ayrılır. Kayıt yalnız bu denemede elle dolar.
    public static async System.Threading.Tasks.Task<string> Alti()
    {
        var d = Y.Oyun.D; float son; async System.Threading.Tasks.Task Bekle(float s) { son = Time.time + s; while (Time.time < son) await System.Threading.Tasks.Task.Yield(); }
        d.musteriler.Clear(); foreach (var m in d.masalar) m.musteriId = 0; await Bekle(9);
        for (int i = 0; i < 6; i++) { d.musteriler.Add(new Musteri { id = Y.Oyun.YeniId(), ad = "Deneme " + i, gorunus = i, durum = MusteriDurumu.Kapida, sabir = 9999, istenenDakika = 60, kalanDakika = 60 }); await Bekle(i == 2 ? .2f : 1.2f); }
        await Bekle(5); for (int i = 0; i < 3; i++) { Kos.Oturt(i, i); await Bekle(.7f); } await Bekle(9); return Kos.Ozet();
    }
    public static string Dagil() { var d = Y.Oyun.D; foreach (var m in d.masalar) m.musteriId = 0; d.musteriler.Clear(); return "ok"; }
}
public static class Olaylar
{
    static OyunYonetici Y => OyunYonetici.Ben;
    public static string Sigorta(int w) { Y.Oyun.D.hatWatt = w; if (w < 1000) for (int i = 0; i < 30 && !Y.Oyun.D.sigortaAtik; i++) Y.Oyun.Ilerle(1); return "atik " + Y.Oyun.D.sigortaAtik; }
    public static string Ariza(int pc, string t) { Y.Oyun.D.pcler[pc].ariza = (ArizaTuru)Enum.Parse(typeof(ArizaTuru), t); return "ok"; }
    public static string SaatIlerle(int hedef) { for (int i = 0; i < 1500 && Y.Oyun.D.dakika < hedef; i++) Y.Oyun.Ilerle(1); return Gercek.D1(); }
    public static string Yuru(float x, float i, bool kos) { TestKancasi.Yuru(x, i, kos); return TestKancasi.Ozet().Split('\n')[0]; }
}
public static class Son
{
    static OyunYonetici Y => OyunYonetici.Ben;
    /// Sekiz yöne yürütür; sınırların dışına çıkıyor mu, takılıyor mu
    public static async System.Threading.Tasks.Task<string> Yuruyus()
    {
        var o = DunyaKurucu.Ben.oyuncu; var h = new List<string>(); var ilk = o.transform.position; float e = 0; float son;
        TestKancasi.Bak(new Vector3(-1.2f, 0, .6f), new Vector3(3, 1.2f, -.4f)); await System.Threading.Tasks.Task.Yield();
        foreach (var v in new[] { new Vector2(0, 1), new Vector2(1, 0), new Vector2(0, -1), new Vector2(-1, 0) }) foreach (var kos in new[] { false, true })
        { TestKancasi.Bak(new Vector3(-1.2f, 0, .6f), new Vector3(3, 1.2f, -.4f)); await System.Threading.Tasks.Task.Yield(); var a = o.transform.position; TestKancasi.Yuru(v.x, v.y, kos); son = Time.time + .5f; while (Time.time < son) await System.Threading.Tasks.Task.Yield(); float hiz = Vector3.Distance(a, o.transform.position) / .5f;
          son = Time.time + 3; while (Time.time < son) await System.Threading.Tasks.Task.Yield(); TestKancasi.Yuru(0, 0); var p = o.transform.position; e = Mathf.Max(e, Mathf.Abs(p.x) - 4, Mathf.Abs(p.z) - 3); h.Add($"{v} kos {kos} hiz {hiz:F2} son {p:F2}"); }
        return string.Join("\n", h) + $"\nduvari asma {e:F2} (eksi = iceride)";
    }
    public static string Kayit() { var once = Gercek.D1(); Y.Kaydet(); var s = Y.Yukle(); return (s.ok ? "ok " : "HATA " + s.neden) + (once == Gercek.D1() ? " ayni" : " FARKLI " + once + " / " + Gercek.D1()); }
    public static string MasaSeti() { var o = Y.Oyun; int n = o.D.masalar.Count; var m = Katalog.Parcalar.First(x => x.tur == ParcaTuru.MasaSeti); var s = o.SiparisVer(new List<string> { m.id }, true); for (int i = 0; i < 600 && !o.D.siparisler.Any(x => x.durum == SiparisDurumu.Kapida); i++) o.Ilerle(1); var k = o.D.siparisler.FirstOrDefault(x => x.durum == SiparisDurumu.Kapida); return $"{s.ok} {s.neden} masa {n} kargo {(k == null ? 0 : k.id)} masaseti {string.Join(",", UnityEngine.Object.FindObjectsByType<Etkilesimli>().Select(e => e.name))}"; }
}
public static class Klavye
{
    /// Gerçek klavye olayı: tuşa basılı tut, bırak
    public static async System.Threading.Tasks.Task<string> Bas(string tus, float sn)
    {
        var k = UnityEngine.InputSystem.Keyboard.current; var a = DunyaKurucu.Ben.oyuncu.transform.position; var t = tus.Split('+').Select(x => (UnityEngine.InputSystem.Key)Enum.Parse(typeof(UnityEngine.InputSystem.Key), x)).ToArray();
        UnityEngine.InputSystem.InputSystem.QueueStateEvent(k, new UnityEngine.InputSystem.LowLevel.KeyboardState(t)); float son = Time.time + sn; while (Time.time < son) await System.Threading.Tasks.Task.Yield();
        UnityEngine.InputSystem.InputSystem.QueueStateEvent(k, new UnityEngine.InputSystem.LowLevel.KeyboardState()); await System.Threading.Tasks.Task.Yield(); await System.Threading.Tasks.Task.Yield();
        return tus + " yol " + Vector3.Distance(a, DunyaKurucu.Ben.oyuncu.transform.position).ToString("F2") + " m, mod " + OyunYonetici.Ben.Mod + " ipucu '" + OyunYonetici.Ben.IpucuMetni + "'";
    }
    public static string Tezgaha() { var o = OyunYonetici.Ben.Oyun; var p = o.D.pcler[0]; var s = o.PcTasi(p.id, PcYeri.Tezgah, 0); return s.ok + s.neden + " " + string.Join(",", p.parcaIdler); }
    public static string Parcalar() => string.Join(",", OyunYonetici.Ben.Oyun.TezgahtakiPc.parcaIdler);
    public static string Egitim(int i) { OyunYonetici.Ben.Oyun.D.pcler[i].gunduzEgitimde = true; return "ok"; }
}
public static class Ayak
{
    /// Oturanların ayakları yerden kaç cm yukarıda, elleri masaya göre nerede
    public static string Olc() { var l = new List<string>(); foreach (var g in UnityEngine.Object.FindObjectsByType<MusteriGorunumu>()) { var b = g.GetComponentsInChildren<Renderer>().Select(r => $"{r.name}:{r.bounds.min.y:F3}").OrderBy(x => float.Parse(x.Split(':')[1])).Take(3); l.Add(g.name + " " + g.Durum + " " + string.Join(" ", b)); } return string.Join("\n", l); }
}
public static class Tur2
{
    static OyunYonetici Y => OyunYonetici.Ben;
    /// Altı kişi aynı anda çıkarken: en yakın çift, en uzun duraksama, kapıda kalan, sandalyeyle çakışma
    public static async System.Threading.Tasks.Task<string> Cikis(float sn)
    {
        var liste = MusteriGorunumu.Hepsi.ToList(); var on = new Dictionary<MusteriGorunumu, Vector3>(); var dur = new Dictionary<MusteriGorunumu, float>(); var enDur = new Dictionary<MusteriGorunumu, string>(); var enUzun = new Dictionary<MusteriGorunumu, float>();
        foreach (var m in liste) { on[m] = m.transform.position; dur[m] = 0; enUzun[m] = 0; enDur[m] = ""; }
        Kalabalik.Dagil(); float t0 = Time.time, yakin = 9; string yy = ""; var cift = new Dictionary<string, float>(); var ses = new List<string>(); float bitti = 0; var san = new Dictionary<string, float>();
        var sandalyeler = Enumerable.Range(1, 3).Select(i => GameObject.Find("Sandalye" + i)).Where(x => x).ToList();
        while (Time.time - t0 < sn)
        {
            await System.Threading.Tasks.Task.Yield(); if (MusteriGorunumu.Hepsi.Count == 0) { bitti = Time.time - t0; break; }
            foreach (var m in liste) { if (!m) continue; var p = m.transform.position; if (m.Durum == MusteriGorunumu.Hal.Yuruyor && (p - on[m]).magnitude < .02f * Time.deltaTime) { dur[m] += Time.deltaTime; if (dur[m] > enUzun[m]) { enUzun[m] = dur[m]; enDur[m] = $"{dur[m]:F1}s@{p:F1}"; } } else dur[m] = 0; on[m] = p;
              if (m.Durum == MusteriGorunumu.Hal.Yuruyor) foreach (var s in sandalyeler) { var f = s.transform.position - p; f.y = 0; string a = m.MusteriId + "-" + s.name; if (!san.TryGetValue(a, out var e) || f.magnitude < e) san[a] = f.magnitude; }
              foreach (var k in liste) if (k && k.MusteriId > m.MusteriId) { var f = k.transform.position - p; f.y = 0; string a = m.MusteriId + "-" + k.MusteriId; if (!cift.TryGetValue(a, out var e) || f.magnitude < e) cift[a] = f.magnitude; if (f.magnitude < yakin) { yakin = f.magnitude; yy = $"{a} {p:F1} t{Time.time - t0:F1}"; } } }
        }
        return $"bitti {bitti:F1}s kalan {MusteriGorunumu.Hepsi.Count}; en yakin {yakin:F2} {yy}; <0,55: {string.Join(" ", cift.Where(c => c.Value < .55f).Select(c => $"{c.Key}:{c.Value:F2}"))}; durma {string.Join(" ", enDur.Values)}; sandalye merkezine en yakin {string.Join(" ", san.Where(c => c.Value < 1).Select(c => $"{c.Key}:{c.Value:F2}"))}";
    }
    /// Kliplerin tepe, etkin düzey, DC, kırpılan örnek, tiz oranı (4 kHz üstü), süre ve döngü dikişi
    public static string SesOlc()
    {
        var l = new List<string>(); foreach (var kv in Ses.Ben.Klipler)
        {
            var d = new float[kv.Value.samples]; kv.Value.GetData(d, 0); float tepe = 0, top = 0, dc = 0, tiz = 0, a = 0; int kirp = 0; float al = 1 - Mathf.Exp(-2 * Mathf.PI * 4000 / 44100f), ortFark = 0;
            for (int i = 0; i < d.Length; i++) { float x = d[i]; tepe = Mathf.Max(tepe, Mathf.Abs(x)); top += x * x; dc += x; if (Mathf.Abs(x) >= .999f) kirp++; a += (x - a) * al; tiz += (x - a) * (x - a); if (i > 0) ortFark = Mathf.Max(ortFark, Mathf.Abs(x - d[i - 1])); }
            l.Add($"{kv.Key,-10} {d.Length / 44100f:F2}s tepe {tepe:F2} rms {Mathf.Sqrt(top / d.Length):F3} dc {dc / d.Length:F4} kirpik {kirp} tiz %{100 * tiz / top:F0} ilk {d[0]:F3} son {d[d.Length - 1]:F3} dikis {Mathf.Abs(d[0] - d[d.Length - 1]):F4} / en buyuk adim {ortFark:F3}");
        }
        return string.Join("\n", l);
    }
    public static string Gunluk(bool sil) { var s = string.Join("\n", Ses.Gunluk.Select(g => $"{g.an:F2} {g.ad} {g.guc:F2} {g.yer:F1}")); if (sil) Ses.Gunluk.Clear(); return s; }
}
public static class Tur3
{
    static OyunYonetici Y => OyunYonetici.Ben;
    /// Kargo kapıda (uzun koli) kalsın diye açmadan döner
    public static string MasaSiparis() { Gercek.Basla(); return Son.MasaSeti(); }
    public static string Yakin(int id, float uzak, float aci, float yuk, float bak) { var m = MusteriGorunumu.Hepsi.OrderBy(x => x.MusteriId).ElementAt(id); var y = m.transform.position + Quaternion.Euler(0, aci, 0) * m.transform.forward * uzak; TestKancasi.Kamera(new Vector3(y.x, yuk, y.z), m.transform.position + Vector3.up * bak, 45); return m.name; }
    /// Etkileşimlerin sesini, komutun verildiği ana göre gecikmesiyle yazar
    public static async System.Threading.Tasks.Task<string> SesDene()
    {
        var l = new List<string>(); async System.Threading.Tasks.Task Bekle(float s) { float b = Time.time + s; while (Time.time < b) await System.Threading.Tasks.Task.Yield(); }
        async System.Threading.Tasks.Task Bir(string ad, Action yap, float sn) { Ses.Gunluk.Clear(); float t = Time.time; try { yap(); } catch (Exception e) { l.Add(ad + " HATA " + e.Message); return; } await Bekle(sn); l.Add($"{ad,-22} {string.Join(", ", Ses.Gunluk.Select(g => $"{g.ad}@{g.an - t:F2}s"))}"); }
        var o = Y.Oyun; var p = o.D.pcler[0]; 
        await Bir("dukkan kapat", () => TestKancasi.Etkiles("tabela"), .5f); await Bir("dukkan ac", () => TestKancasi.Etkiles("tabela"), .5f);
        o.PcTasi(p.id, PcYeri.Tezgah, 0); Y.ModaGec(OyunModu.Toplama); await Bekle(1);
        await Bir("bellek sok", () => TestKancasi.ParcaSok(ParcaTuru.Bellek), .8f); await Bir("bellek tak", () => TestKancasi.ParcaTak(ParcaTuru.Bellek), 1.2f);
        await Bir("islemci sok (red)", () => TestKancasi.ParcaSok(ParcaTuru.Anakart), .8f); await Bir("disk sok", () => TestKancasi.ParcaSok(ParcaTuru.Disk), .8f); await Bir("disk tak", () => TestKancasi.ParcaTak(ParcaTuru.Disk), 1.2f); Y.ModaGec(OyunModu.Gezinti);
        await Bir("kargo gelisi", () => { o.SiparisVer(new List<string> { Katalog.Parcalar.First(x => x.tur == ParcaTuru.Disk).id }, true); for (int i = 0; i < 400 && !o.D.siparisler.Any(x => x.durum == SiparisDurumu.Kapida); i++) o.Ilerle(1); }, 1);
        await Bir("kargo ac", () => TestKancasi.Etkiles("Kargo_" + o.D.siparisler.First(x => x.durum == SiparisDurumu.Kapida).id), 1);
        await Bir("musteri gelisi", () => { o.D.musteriler.Clear(); foreach (var m in o.D.masalar) m.musteriId = 0; o.D.musteriler.Add(new Musteri { id = o.YeniId(), ad = "Deneme", gorunus = 5, durum = MusteriDurumu.Kapida, sabir = 9999, istenenDakika = 5, kalanDakika = 5 }); }, 4);
        await Bir("oturma", () => Kos.Oturt(0, 1), 9);
        await Bir("odeme ve kalkis", () => o.Ilerle(6), 3);
        await Bir("sigorta", () => { o.D.hatWatt = 50; for (int i = 0; i < 60 && !o.D.sigortaAtik; i++) o.Ilerle(1); }, 1.5f); o.D.hatWatt = 1500;
        await Bir("salter", () => TestKancasi.Etkiles("elektrik_panosu"), 1); return string.Join("\n", l);
    }
}
public static class Tur4
{
    /// Giriş, oturma, bekleme ve toplu çıkış boyunca tek ölçüm
    public static async System.Threading.Tasks.Task<string> Hepsi()
    {
        var a = Kalabalik.Alti(); var o = Izle.Olc(50); await a; var c = Tur2.Cikis(25); var s = await c; return "tum akis: " + await o + "\ncikis: " + s;
    }
    /// Oyuncu kapıya, kargo köşesine ve tabelaya bekleyenlerin arasından yürüyebiliyor mu
    public static async System.Threading.Tasks.Task<string> Yol()
    {
        var o = DunyaKurucu.Ben.oyuncu; var l = new List<string>(); foreach (var (ad, bas, son) in new[] { ("kapi", new Vector3(1.6f, 0, .4f), new Vector3(2.6f, 0, -2.4f)), ("kargo kosesi", new Vector3(1.6f, 0, .4f), new Vector3(2.95f, 0, -2.0f)), ("pano", new Vector3(-.6f, 0, .4f), new Vector3(-2.05f, 0, -2.3f)), ("tezgah", new Vector3(1.8f, 0, -1.3f), new Vector3(.4f, 0, 1.6f)) })
        { TestKancasi.Bak(bas, son + Vector3.up * 1.64f); await System.Threading.Tasks.Task.Yield(); TestKancasi.Yuru(0, 1); float t = Time.time, en = 9; while (Time.time - t < 2.6f) { await System.Threading.Tasks.Task.Yield(); var f = o.transform.position - son; f.y = 0; en = Mathf.Min(en, f.magnitude); } TestKancasi.Yuru(0, 0); l.Add($"{ad} {en:F2} m"); }
        return string.Join(", ", l);
    }
}
public static class Tur5
{
    /// Aynı anda gelen üçer kişilik iki grup: giriş, bekleme, sonra toplu çıkış
    public static async System.Threading.Tasks.Task<string> Grup()
    {
        var y = OyunYonetici.Ben; var d = y.Oyun.D; async System.Threading.Tasks.Task Bekle(float s) { float b = Time.time + s; while (Time.time < b) await System.Threading.Tasks.Task.Yield(); }
        d.musteriler.Clear(); foreach (var m in d.masalar) m.musteriId = 0; await Bekle(9); string s1 = "";
        for (int g = 0; g < 2; g++) { for (int i = 0; i < 3; i++) d.musteriler.Add(new Musteri { id = y.Oyun.YeniId(), ad = "Deneme", gorunus = g * 3 + i, durum = MusteriDurumu.Kapida, sabir = 9999, istenenDakika = 60, kalanDakika = 60 }); s1 += "\n grup " + g + ": " + await Izle.Olc(11); }
        return s1 + "\n cikis: " + await Tur2.Cikis(20);
    }
}
public static class Tur6
{
    public static string Baslat() { var d = OyunYonetici.Ben.Oyun.D; d.musteriler.Clear(); foreach (var m in d.masalar) m.musteriId = 0; for (int i = 0; i < 3; i++) d.musteriler.Add(new Musteri { id = OyunYonetici.Ben.Oyun.YeniId(), ad = "Deneme", gorunus = i, durum = MusteriDurumu.Kapida, sabir = 9999, istenenDakika = 60, kalanDakika = 60 }); return "ok"; }
    /// Bekleyenlerin 15 sn boyunca baş dönüşü ve kalça kayması aralığı
    public static async System.Threading.Tasks.Task<string> Bosta()
    {
        const System.Reflection.BindingFlags F = System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance; var a = typeof(MusteriGorunumu).GetField("bakSimdi", F); var g = typeof(MusteriGorunumu).GetField("agir", F);
        var k = new Dictionary<int, float[]>(); float b = Time.time + 15;
        while (Time.time < b) { foreach (var m in MusteriGorunumu.Hepsi) { float x = (float)a.GetValue(m), y = g == null ? 0 : (float)g.GetValue(m); if (!k.TryGetValue(m.MusteriId, out var v)) k[m.MusteriId] = v = new[] { x, x, y, y }; v[0] = Mathf.Min(v[0], x); v[1] = Mathf.Max(v[1], x); v[2] = Mathf.Min(v[2], y); v[3] = Mathf.Max(v[3], y); } await System.Threading.Tasks.Task.Yield(); }
        return string.Join("; ", k.Select(e => $"{e.Key}: bas {e.Value[0]:F0}..{e.Value[1]:F0} derece, agirlik {e.Value[2]:F2}..{e.Value[3]:F2}"));
    }
}
public static class Tur7
{
    static OyunYonetici Y => OyunYonetici.Ben;
    /// Kapıya bir görünüş/tip koyar
    public static string Kapiya(int gorunus, int tip) { var d = Y.Oyun.D; d.musteriler.RemoveAll(x => x.durum == MusteriDurumu.Kapida); d.musteriler.Add(new Musteri { id = Y.Oyun.YeniId(), ad = "Deneme " + gorunus, gorunus = gorunus, tip = (MusteriTipi)tip, durum = MusteriDurumu.Kapida, sabir = 9999, istenenDakika = 90, kalanDakika = 90, replik = "Deneme" }); return "ok"; }
    public static string Konus() { TestKancasi.KameraBirak(); var m = Y.Oyun.D.musteriler.Last(x => x.durum == MusteriDurumu.Kapida); Y.ModaGec(OyunModu.MusteriKonusma, 0, m.id); return m.ad; }
    public static string Incele(int masa) { TestKancasi.KameraBirak(); Y.ModaGec(OyunModu.PcInceleme, Y.Oyun.D.masalar[masa].pcId); return "ok"; }
    public static string Gezin() { Y.ModaGec(OyunModu.Gezinti); return "ok"; }
    public static string Ekranlar() => string.Join(" ", UnityEngine.Object.FindObjectsByType<EkranYuzeyi>(FindObjectsSortMode.None).Select(e => e.transform.root.name + "/" + e.transform.parent.parent.name + ":" + e.Simdiki)) + " | " + string.Join(" ", MusteriGorunumu.Hepsi.Select(m => m.name + ":" + m.Durum));
    /// Müşterinin tipini seçip oturtur
    public static string Oturt(int gorunus, int tip, int masa) { Kapiya(gorunus, tip); var d = Y.Oyun.D; return Kos.Oturt(d.musteriler.Count - 1, masa); }
    /// Ekrana dik yakın bakış
    public static string EkranaBak(int masa) { var e = UnityEngine.Object.FindObjectsByType<EkranYuzeyi>(FindObjectsSortMode.None).First(x => x.transform.parent.parent.name == "Masa" + (masa + 1)).transform; TestKancasi.Kamera(e.position - e.forward * .34f, e.position, 50); return e.transform.parent.parent.name; }
}
public static class Tur8
{
    static OyunYonetici Y => OyunYonetici.Ben;
    /// Gerçek komutlarla: müşteri gelir, konuşulur, oturtulur, süresi dolunca kalkar; ekran ne zaman ne gösteriyor
    public static async System.Threading.Tasks.Task<string> Akis()
    {
        var o = Y.Oyun; var l = new List<string>(); float t0 = Time.time; string once = "";
        o.D.musteriler.Clear(); foreach (var k in o.D.masalar) k.musteriId = 0; for (int i = 0; i < 900 && !o.D.musteriler.Any(x => x.durum == MusteriDurumu.Kapida); i++) o.Ilerle(1);
        var m = o.D.musteriler.FirstOrDefault(x => x.durum == MusteriDurumu.Kapida); if (m == null) return "gelen yok"; l.Add($"{m.ad} tip {m.tip} gorunus {m.gorunus}"); 
        async System.Threading.Tasks.Task Izle(float s, Func<bool> dur) { float b = Time.time + s; while (Time.time < b && !dur()) { var g = MusteriGorunumu.Hepsi.FirstOrDefault(x => x.MusteriId == m.id); var e = UnityEngine.Object.FindObjectsByType<EkranYuzeyi>(FindObjectsSortMode.None).FirstOrDefault(x => x.transform.parent.parent.name == "Masa1"); string z = (g ? g.Durum.ToString() : "yok") + "/" + (e ? e.Simdiki.ToString() : "-") + "/" + Y.Mod; if (z != once) { l.Add($"{Time.time - t0:F1}s {z}"); once = z; } await System.Threading.Tasks.Task.Yield(); } }
        await Izle(4, () => false); Y.ModaGec(OyunModu.MusteriKonusma, 0, m.id); await Izle(1.5f, () => false);
        var r = o.MusteriOturt(m.id, o.D.masalar[0].id); l.Add("oturt " + r.ok + " " + r.neden); Y.ModaGec(OyunModu.PcInceleme, o.D.masalar[0].pcId); await Izle(14, () => false); Y.ModaGec(OyunModu.Gezinti);
        for (int i = 0; i < 400 && o.D.musteriler.Contains(m) && m.durum == MusteriDurumu.Oturuyor; i++) o.Ilerle(1); l.Add("sure doldu"); await Izle(8, () => false); return string.Join("\n", l);
    }
}
public static class Tur9
{
    static OyunYonetici Y => OyunYonetici.Ben;
    /// Kapıyı boşaltıp tek kişi koyar
    public static string Yuz(int gorunus, int tip) { Tur7.Gezin(); Y.Oyun.D.musteriler.Clear(); foreach (var m in Y.Oyun.D.masalar) m.musteriId = 0; return Tur7.Kapiya(gorunus, tip); }
    public static string Prob(bool acik) { QualitySettings.realtimeReflectionProbes = acik; DunyaKurucu.Ben.isik.ProbYenile(); return "prob " + QualitySettings.realtimeReflectionProbes; }
    public static string ProbSiddet(float x) { foreach (var p in UnityEngine.Object.FindObjectsByType<ReflectionProbe>(FindObjectsSortMode.None)) p.intensity = x; return "ok"; }
    static string SesDurum() { var fan = UnityEngine.Object.FindObjectsByType<AudioSource>(FindObjectsSortMode.None).Where(s => s.name == "FanSesi").ToList(); var o = UnityEngine.Object.FindObjectsByType<AudioSource>(FindObjectsSortMode.None).First(s => s.name == "Ortam"); float T(AudioClip c) { var d = new float[c.samples]; c.GetData(d, 0); return d.Max(Mathf.Abs); } return $"ortam calar {o.isPlaying} tepe {T(o.clip):F2}; fan {fan.Count(f => f.isPlaying)}/{fan.Count}; klip {Ses.Ben.Klipler.Count} en az tepe {Ses.Ben.Klipler.Values.Min(T):F2}"; }
    /// Aygıt değişimini ses sistemini yeniden kurarak canlandırır
    public static async System.Threading.Tasks.Task<string> SesSifirla() { string a = SesDurum(); var e = Ses.Ben.Klipler["tik"]; bool ok = AudioSettings.Reset(AudioSettings.GetConfiguration()); float b = Time.time + 1.5f; while (Time.time < b) await System.Threading.Tasks.Task.Yield(); return "once: " + a + "\nsifirla " + ok + " yeni klip " + (e != Ses.Ben.Klipler["tik"]) + "\nsonra: " + SesDurum(); }
    public static string Tus() { var k = UnityEngine.InputSystem.Keyboard.current; return (k != null ? k.eKey.displayName + " " + k.keyboardLayout : "klavye yok") + " | ipucu '" + Y.IpucuMetni + "'"; }
    public static string Kamera() { var c = Oyuncu.Ben.kamera; return $"oran {c.aspect:F2} fov {c.fieldOfView:F1}"; }
}
public static class Tur10
{
    static OyunYonetici Y => OyunYonetici.Ben;
    static async System.Threading.Tasks.Task Bekle(float s) { float b = Time.time + s; while (Time.time < b) await System.Threading.Tasks.Task.Yield(); }
    /// Sağ tuş basılıyken tezgâhtan çık, dışarıda bırak, fare takılı parçanın üstündeyken dön: parça yerinde kalmalı
    public static async System.Threading.Tasks.Task<string> SagTus()
    {
        var o = Y.Oyun; var p = o.D.pcler[0]; o.PcTasi(p.id, PcYeri.Tezgah, 0); Y.ModaGec(OyunModu.Toplama); await Bekle(1.2f);
        UnityEngine.InputSystem.InputSystem.settings.editorInputBehaviorInPlayMode = UnityEngine.InputSystem.InputSettings.EditorInputBehaviorInPlayMode.AllDeviceInputAlwaysGoesToGameView; UnityEngine.InputSystem.InputSystem.settings.backgroundBehavior = UnityEngine.InputSystem.InputSettings.BackgroundBehavior.IgnoreFocus;
        string Dizi() => string.Join(",", p.parcaIdler); string ilk = Dizi(); var g = DunyaKurucu.Ben.Tezgah.Pc.Parcalar[(int)ParcaTuru.EkranKarti]; var a = Fare.Ekran(TestKancasi.Sinir(g).center);
        Fare.Gonder(a, false, false, Vector2.zero); await Fare.Kare(3); Fare.Gonder(a, false, true, Vector2.zero); await Fare.Kare(4); Y.ModaGec(OyunModu.Gezinti); await Bekle(.6f); Fare.Gonder(a, false, false, Vector2.zero); await Fare.Kare(4);
        Y.ModaGec(OyunModu.Toplama); await Bekle(1.5f); string sonra = Dizi();
        // Karşı deneme: aynı noktaya gerçek sağ tık sökmeli
        Fare.Gonder(a, false, true, Vector2.zero); await Fare.Kare(4); Fare.Gonder(a, false, false, Vector2.zero); await Bekle(1f); string tik = Dizi(); Y.ModaGec(OyunModu.Gezinti);
        return "donuste parca yerinde " + (ilk == sonra) + ", gercek sag tik soktu " + (tik != sonra);
    }
}
public static class Tur11
{
    /// Prob dokusunun ortalama rengi (hiç çizilmediyse siyah ya da yok)
    public static string ProbRenk()
    {
        var p = UnityEngine.Object.FindObjectsByType<ReflectionProbe>(FindObjectsSortMode.None).First(); var t = p.texture as RenderTexture; if (t == null) return "doku yok: " + p.texture; var s = "";
        var g = new Texture2D(t.width, t.height, TextureFormat.RGBAFloat, false); for (int f = 0; f < 6; f++) { Graphics.SetRenderTarget(t, 0, (CubemapFace)f); g.ReadPixels(new Rect(0, 0, t.width, t.height), 0, 0); g.Apply(); var c = g.GetPixels(); s += $" {c.Average(x => x.r):F2}/{c.Average(x => x.g):F2}/{c.Average(x => x.b):F2}"; }
        Graphics.SetRenderTarget(null); return t.width + "px" + s;
    }
    /// Prob sürekli yenilenirken kare süreleri: en kötü durumdaki sıçrama
    public static async System.Threading.Tasks.Task<string> Sicrama(float sn, bool yenile)
    {
        var l = new List<float>(); float b = Time.time + sn; int n = 0; while (Time.time < b) { if (yenile && n % 60 == 0) DunyaKurucu.Ben.isik.ProbYenile(); int f = Time.frameCount; while (Time.frameCount == f) await System.Threading.Tasks.Task.Yield(); l.Add(Time.unscaledDeltaTime * 1000); n++; }
        l.Sort(); return $"yenile {yenile}: kare {l.Count} ortanca {l[l.Count / 2]:F2} ms %99 {l[(int)(l.Count * .99f)]:F2} en kotu {l[l.Count - 1]:F2}";
    }
}
