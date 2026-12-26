#if UNITY_EDITOR
using System.Text;
using Kafe.Motor;
using Kafe.Ortak;
using UnityEngine;

namespace Kafe.Dunya
{
    /// Yalnız editörde: komut satırından oyunu sürmek için.
    public static class TestKancasi
    {
        static Oyuncu O => Oyuncu.Ben; static OyunYonetici Yon => OyunYonetici.Ben;

        /// Adı verilen nesnenin 'uzak' metre önüne (açı derecesinden) geçer ve ona bakar.
        public static string Isinla(string ad, float uzak = 1.5f, float aci = float.NaN)
        {
            var g = GameObject.Find(ad); if (g == null) return "yok: " + ad; var b = Sinir(g); var on = float.IsNaN(aci) ? g.transform.forward : Quaternion.Euler(0, aci, 0) * Vector3.forward;
            var p = b.center + on * uzak; p.y = 0; Bak(p, b.center); return ad + " " + b.center + " bakan " + (O.Bakilan != null ? O.Bakilan.name : "-");
        }
        public static void Bak(Vector3 yer, Vector3 hedef)
        {
            var f = hedef - (yer + Vector3.up * 1.64f); O.Yerlestir(yer, Mathf.Atan2(f.x, f.z) * Mathf.Rad2Deg, -Mathf.Atan2(f.y, new Vector2(f.x, f.z).magnitude) * Mathf.Rad2Deg);
        }
        public static void Kamera(Vector3 yer, Vector3 hedef, float fov = 65) => O.KamerayiGonder(yer, Quaternion.LookRotation(hedef - yer), fov, 0);
        public static void KameraBirak() => O.KamerayiGeriAl(0);
        /// Nesnenin kendi etkileşimini çağırır (E tuşu ile aynı kod yolu).
        public static string Etkiles(string ad)
        {
            var g = GameObject.Find(ad); var e = g ? g.GetComponentInParent<Etkilesimli>() : null; if (e == null) e = g ? g.GetComponentInChildren<Etkilesimli>() : null; if (e == null) return "etkileşim yok: " + ad;
            string i = e.Ipucu(); if (string.IsNullOrEmpty(i)) return "ipucu boş: " + ad; e.Yap(); return i;
        }
        public static bool ParcaTak(ParcaTuru t) => DunyaKurucu.Ben.Tezgah.OtomatikTak(t);
        public static bool ParcaSok(ParcaTuru t) => DunyaKurucu.Ben.Tezgah.Sok(t);
        public static void Yuru(float x, float ileri, bool kos = false) { O.TestYuru = new Vector2(x, ileri); O.TestKos = kos; }
        public static void Saat(float dakika) => DunyaKurucu.Ben.isik.ZorlaDakika = dakika;
        public static Bounds Sinir(GameObject g) { var r = g.GetComponentsInChildren<Renderer>(); if (r.Length == 0) return new Bounds(g.transform.position, Vector3.zero); var b = r[0].bounds; foreach (var x in r) b.Encapsulate(x.bounds); return b; }
        public static string Ozet()
        {
            var s = new StringBuilder($"kare {Time.frameCount} mod {Yon.Mod} oyuncu {O.transform.position} ipucu '{Yon.IpucuMetni}'");
            foreach (var m in MusteriGorunumu.Hepsi) s.Append($"\nmusteri {m.MusteriId} {m.Durum} masa {m.MasaSira} yer {m.transform.position}"); return s.ToString();
        }
    }
}
#endif
