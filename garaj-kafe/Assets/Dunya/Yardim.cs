using System;
using System.Collections.Generic;
using Kafe.Motor;
using UnityEngine;

namespace Kafe.Dunya
{
    /// Dünya katmanının küçük ortak yardımcıları.
    public static class Yardim
    {
        /// Tezgâhtaki tıklama kutuları; oyuncunun nişangâhı ve gövdesi bu katmanı görmez.
        public const int TiklamaKatmani = 8;

        public static Material Malzeme(string ad) => Resources.Load<Material>("DunyaMalzeme/" + ad);

        /// Verilen köke göre çizilen her şeyin sınırı.
        public static Bounds YerelSinir(Transform kok) => YerelSinir(kok, kok);
        /// kapsam altındaki çizimlerin, eksen'in yerel uzayındaki sınırı.
        public static Bounds YerelSinir(Transform eksen, Transform kapsam)
        {
            var b = new Bounds(); bool ilk = true; var tersi = eksen.worldToLocalMatrix;
            foreach (var r in kapsam.GetComponentsInChildren<Renderer>())
            {
                if (r is ParticleSystemRenderer) continue;
                var m = tersi * r.localToWorldMatrix; var l = r.localBounds;
                for (int i = 0; i < 8; i++)
                {
                    var p = m.MultiplyPoint3x4(l.center + Vector3.Scale(l.extents, new Vector3((i & 1) * 2 - 1, (i >> 1 & 1) * 2 - 1, (i >> 2 & 1) * 2 - 1)));
                    if (ilk) { b = new Bounds(p, Vector3.zero); ilk = false; } else b.Encapsulate(p);
                }
            }
            return b;
        }

        public static BoxCollider KutuCarpan(GameObject g, float pay = 0f, bool tetik = false)
        {
            var b = YerelSinir(g.transform); var c = g.AddComponent<BoxCollider>();
            c.center = b.center; c.size = b.size + Vector3.one * pay; c.isTrigger = tetik; return c;
        }

        public static Transform Bul(Transform kok, string ad)
        {
            if (kok.name == ad) return kok;
            foreach (Transform c in kok) { var s = Bul(c, ad); if (s != null) return s; }
            return null;
        }

        public static GameObject Kutu(string ad, Transform ata, Vector3 merkez, Vector3 olcu, Color renk, bool carpan = false)
        {
            var k = GameObject.CreatePrimitive(PrimitiveType.Cube); k.name = ad; k.transform.SetParent(ata, false);
            k.transform.localPosition = merkez; k.transform.localScale = olcu;
            if (!carpan) UnityEngine.Object.Destroy(k.GetComponent<Collider>());
            var m = new Material(Malzeme("Duz")); m.SetColor("_BaseColor", renk); k.GetComponent<Renderer>().sharedMaterial = m;
            return k;
        }

        /// Görünmez çarpışma kutusu.
        public static void Engel(string ad, Transform ata, Vector3 merkez, Vector3 olcu)
        {
            var g = new GameObject(ad); g.transform.SetParent(ata, false); g.transform.localPosition = merkez;
            g.AddComponent<BoxCollider>().size = olcu;
        }

        static readonly Dictionary<Material, Material> sonukler = new Dictionary<Material, Material>(), asillar = new Dictionary<Material, Material>();
        /// Güç ışıklarını ("_isik" malzemeleri) söndürür ya da yakar. Her malzemenin tek sönük eşi vardır, bütün eşyalar onu paylaşır.
        public static void IsikYak(GameObject g, bool yansin)
        {
            foreach (var r in g.GetComponentsInChildren<Renderer>(true))
            {
                var l = r.sharedMaterials; bool degisti = false;
                for (int i = 0; i < l.Length; i++)
                {
                    var m = l[i]; if (m == null || !m.name.Contains("_isik")) continue;
                    if (yansin) { if (asillar.TryGetValue(m, out var a)) { l[i] = a; degisti = true; } continue; }
                    if (asillar.ContainsKey(m)) continue;
                    if (!sonukler.TryGetValue(m, out var s) || s == null) { s = new Material(m) { name = m.name + "_sonuk" }; s.SetColor("_EmissionColor", Color.black); sonukler[m] = s; asillar[s] = m; }
                    l[i] = s; degisti = true;
                }
                if (degisti) r.sharedMaterials = l;
            }
        }

        public static void Katman(GameObject g, int katman) { foreach (var t in g.GetComponentsInChildren<Transform>(true)) t.gameObject.layer = katman; }

        public static float Yumusak(float t) { t = Mathf.Clamp01(t); return t * t * (3 - 2 * t); }

        // --- Katalog satırından model adı ve yedek ölçü ---
        public static string ModelAdi(ParcaModeli m)
        {
            int k = Mathf.Max(1, m.kademe);
            switch (m.tur)
            {
                case ParcaTuru.Kasa: return "kasa_" + Mathf.Min(k, 3);
                case ParcaTuru.Anakart: return k <= 2 ? "anakart_1" : "anakart_2";
                case ParcaTuru.Islemci: return "islemci_1";
                case ParcaTuru.Sogutucu: return k <= 1 ? "sogutucu_1" : "sogutucu_2";
                case ParcaTuru.Bellek: return k <= 2 ? "bellek_1" : "bellek_2";
                case ParcaTuru.EkranKarti: return k <= 2 ? "ekrankarti_1" : k <= 4 ? "ekrankarti_2" : "ekrankarti_3";
                case ParcaTuru.Disk: return "disk_1";
                case ParcaTuru.GucKaynagi: return "guckaynagi_1";
                case ParcaTuru.Ekran: return k <= 1 ? "ekran_1" : "ekran_2";
                case ParcaTuru.KlavyeFare: return k <= 1 ? "klavyefare_1" : "klavyefare_2";
                default: return "kargo_kutu";
            }
        }

        public static Vector3 Olcu(ParcaTuru t)
        {
            switch (t)
            {
                case ParcaTuru.Kasa: return new Vector3(0.21f, 0.46f, 0.45f);
                case ParcaTuru.Anakart: return new Vector3(0.02f, 0.24f, 0.24f);
                case ParcaTuru.Islemci: return new Vector3(0.006f, 0.04f, 0.04f);
                case ParcaTuru.Sogutucu: return new Vector3(0.06f, 0.09f, 0.09f);
                case ParcaTuru.Bellek: return new Vector3(0.035f, 0.13f, 0.02f);
                case ParcaTuru.EkranKarti: return new Vector3(0.11f, 0.04f, 0.2f);
                case ParcaTuru.Disk: return new Vector3(0.07f, 0.01f, 0.1f);
                case ParcaTuru.GucKaynagi: return new Vector3(0.15f, 0.086f, 0.14f);
                case ParcaTuru.Ekran: return new Vector3(0.45f, 0.42f, 0.18f);
                case ParcaTuru.KlavyeFare: return new Vector3(0.55f, 0.03f, 0.16f);
                default: return new Vector3(0.45f, 0.35f, 0.35f);
            }
        }

        static readonly Dictionary<ParcaTuru, string> turAdlari = new Dictionary<ParcaTuru, string>
        {
            { ParcaTuru.Kasa, "Kasa" }, { ParcaTuru.Anakart, "Anakart" }, { ParcaTuru.Islemci, "İşlemci" }, { ParcaTuru.Sogutucu, "Soğutucu" },
            { ParcaTuru.Bellek, "Bellek" }, { ParcaTuru.EkranKarti, "Ekran kartı" }, { ParcaTuru.Disk, "Disk" }, { ParcaTuru.GucKaynagi, "Güç kaynağı" },
            { ParcaTuru.Ekran, "Ekran" }, { ParcaTuru.KlavyeFare, "Klavye ve fare" }, { ParcaTuru.MasaSeti, "Masa seti" }
        };
        public static string TurAdi(ParcaTuru t) => turAdlari[t];

        public static GameObject ParcaOlustur(Parca p, Transform ata)
        {
            var m = Katalog.Bul(p.modelId); if (m == null) return null;
            return Ortak.Modeller.Olustur(ModelAdi(m), Olcu(m.tur), RenkCoz(m.renk), ata);
        }
        public static Color RenkCoz(string s) => ColorUtility.TryParseHtmlString(s, out var c) ? c : Color.gray;
    }

    /// Nişangâhla bakılan nesne. İpucu boşsa etkileşim yoktur.
    public sealed class Etkilesimli : MonoBehaviour
    {
        public Func<string> Ipucu; public Action Yap;
        public static Etkilesimli Kur(GameObject g, Func<string> ipucu, Action yap)
        {
            var e = g.AddComponent<Etkilesimli>(); e.Ipucu = ipucu; e.Yap = yap;
            if (g.GetComponentInChildren<Collider>() == null) Yardim.KutuCarpan(g);
            return e;
        }
    }
}
