using System; using System.IO; using System.Linq; using System.Reflection; using System.Threading.Tasks; using Kafe.Motor; using Kafe.Ortak; using Kafe.Dunya; using UnityEngine;
/// Tanıtım kareleri: Play'deyken hazır bir kafeyi 12. günden açar. Yalnız ekran görüntüsü içindir.
public static class Tanitim
{
    static OyunYonetici Y => OyunYonetici.Ben; static Durum D => Y.Oyun.D;
    public static string Kur()
    {
        var t = Type.GetType("Kafe.Olcum.HizOlcumu, Kafe.Olcum") ?? AppDomain.CurrentDomain.GetAssemblies().SelectMany(a => a.GetTypes()).First(x => x.Name == "HizOlcumu");
        var d = (Durum)t.GetMethod("Kafe", BindingFlags.NonPublic | BindingFlags.Static).Invoke(null, null);
        d.gun = 12; d.para = 6480; d.borc = 0; d.yorgunluk = 22; d.dukkanAcik = true; d.dakika = 840;
        var ad = new[] { "Kaan", "Elif", "Burak", "Rüzgâr", "Defne", "Şükrü Usta" }; int i = 0;
        foreach (var m in d.musteriler) { m.ad = ad[i++ % ad.Length]; m.sabir = 45; m.istenenDakika = 120; m.kalanDakika = m.durum == MusteriDurumu.Oturuyor ? 100 : 120; m.enAzFps = 40; m.replik = "Yayın açacağım, ışığı güzel bir masa var mı?"; }
        PlayerPrefs.SetInt("yonlendirme", 0); File.WriteAllText(Y.KayitYolu, JsonUtility.ToJson(d)); var s = Y.Yukle(); Y.ElleZaman = true;
        return s.ok + s.neden + " masa " + D.masalar.Count + " pc " + D.pcler.Count;
    }
    public static string Bak(float x, float z, float hx, float hy, float hz) { var yer = new Vector3(x, 0, z); var f = new Vector3(hx, hy, hz) - (yer + Vector3.up * 1.64f); Oyuncu.Ben.Yerlestir(yer, Mathf.Atan2(f.x, f.z) * Mathf.Rad2Deg, -Mathf.Atan2(f.y, new Vector2(f.x, f.z).magnitude) * Mathf.Rad2Deg); return "ok"; }
    public static string Saat(float dk) { D.dakika = dk; return "ok"; }
    public static string Tezgah() { Y.ModaGec(OyunModu.Toplama, Y.Oyun.TezgahtakiPc.id); return "ok"; }
    public static string Konus(int gorunus) { Y.ModaGec(OyunModu.MusteriKonusma, 0, D.musteriler.First(m => m.durum == MusteriDurumu.Kapida && m.gorunus == gorunus).id); return "ok"; }
    /// Performans araştırmasını başlatır ve saat saat ilerletir; eğri gerçek kurallarla çizilir.
    public static string Egit(float dk)
    {
        for (int i = 0; i < D.yz.vakalar.Length; i++) D.yz.vakalar[i] = Math.Max(D.yz.vakalar[i], 15);
        D.dakika = 600; D.musteriler.Clear(); foreach (var m in D.masalar) m.musteriId = 0; var ayar = (EgitimAyari)1; var s = Y.Oyun.EgitimBaslat("performans", ayar, 10);
        for (int i = 0; i < 60 && D.yz.egitim.aktif && D.yz.egitim.yapilanKS < D.yz.egitim.gerekenKS * dk; i++) Y.Oyun.Ilerle(10); D.para = 6480;
        return s.ok + s.neden + $" {D.yz.egitim.yapilanKS}/{D.yz.egitim.gerekenKS} saat {D.dakika} gun {D.gun}";
    }
    public static string Bitir() { PlayerPrefs.DeleteKey("yonlendirme"); PlayerPrefs.Save(); return "ok"; }
}
