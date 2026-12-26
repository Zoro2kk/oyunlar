using System.Collections.Generic;
using Kafe.Motor;
using Kafe.Ortak;
using UnityEngine;

namespace Kafe.Dunya
{
    /// Bir Bilgisayar kaydının 3B hali. Durum'u izler: parça takılınca ya da sökülünce kendini eşitler.
    public sealed class PcGorunumu : MonoBehaviour
    {
        // MODELLER.md'deki yuva noktaları; kasada alt nesne yoksa buradan okunur. Dizin = ParcaTuru.
        static readonly Vector3[] yuvalar =
        {
            Vector3.zero, new Vector3(-.085f, .27f, -.03f), new Vector3(-.078f, .33f, -.05f), new Vector3(-.072f, .33f, -.05f), new Vector3(-.078f, .33f, .035f),
            new Vector3(-.075f, .21f, -.04f), new Vector3(0, .08f, .14f), new Vector3(0, .075f, -.13f)
        };
        public int PcId { get; private set; }
        public bool Calisiyor { get; private set; }
        public readonly GameObject[] Parcalar = new GameObject[8];
        readonly int[] gorunen = new int[8];
        readonly List<(Transform t, Vector3 eksen)> fanlar = new List<(Transform, Vector3)>();
        readonly List<Material> isiklar = new List<Material>();
        Transform kapak; bool tezgahta; float hiz, bak; AudioSource ses; bool rgb;

        public static PcGorunumu Kur(int pcId, Transform ata, bool tezgahta)
        {
            var g = new GameObject("Pc_" + pcId); g.transform.SetParent(ata, false);
            var p = g.AddComponent<PcGorunumu>(); p.PcId = pcId; p.tezgahta = tezgahta; p.ses = Ses.FanSesi(g.transform); p.Esitle(); return p;
        }

        public Vector3 YuvaYerel(ParcaTuru t)
        {
            var kasa = Parcalar[0]; var y = kasa != null ? Yardim.Bul(kasa.transform, "yuva_" + t) : null;
            return y != null ? transform.InverseTransformPoint(y.position) : yuvalar[(int)t];
        }

        /// Kayıttaki parçalarla görünen parçaları karşılaştırır, farkı kurar.
        public void Esitle()
        {
            var o = OyunYonetici.Ben.Oyun; var pc = o?.PcBul(PcId); if (pc == null) return;
            bool degisti = false;
            for (int i = 0; i < 8; i++)
            {
                if (gorunen[i] == pc.parcaIdler[i]) continue;
                degisti = true; gorunen[i] = pc.parcaIdler[i];
                if (Parcalar[i] != null) { Parcalar[i].SetActive(false); Destroy(Parcalar[i]); Parcalar[i] = null; }
                var parca = o.ParcaBul(gorunen[i]); if (parca == null) continue;
                var g = Yardim.ParcaOlustur(parca, transform); if (g == null) continue;
                Parcalar[i] = g; if (i > 0) g.transform.localPosition = YuvaYerel((ParcaTuru)i);
                if (i == 0) { kapak = Yardim.Bul(g.transform, "YanKapak"); rgb = g.name == "kasa_3"; }
                else if (tezgahta) { Yardim.KutuCarpan(g, .012f, true); Yardim.Katman(g, Yardim.TiklamaKatmani); }
            }
            if (kapak != null) kapak.gameObject.SetActive(!tezgahta && pc.sistemKurulu);
            if (!degisti) return;
            fanlar.Clear(); isiklar.Clear();
            foreach (var t in GetComponentsInChildren<Transform>())
            {
                if (!t.name.StartsWith("Fan") || t.name == "FanSesi") continue;
                var mf = t.GetComponentInChildren<MeshFilter>(); if (mf == null) continue;
                var s = mf.sharedMesh.bounds.size; var e = s.x <= s.y && s.x <= s.z ? Vector3.right : s.y <= s.z ? Vector3.up : Vector3.forward;
                fanlar.Add((t, t.InverseTransformDirection(mf.transform.TransformDirection(e))));
            }
            // Yalnız yanıp sönen malzeme kopyalanır; ötekiler bütün PC'lerde ortak kalır
            foreach (var r in GetComponentsInChildren<Renderer>())
            {
                var l = r.sharedMaterials; bool yeni = false;
                for (int i = 0; i < l.Length; i++)
                {
                    if (l[i] == null || !l[i].name.Contains("_isik")) continue;
                    if (!kopyalar.Contains(l[i])) { l[i] = new Material(l[i]) { name = l[i].name }; kopyalar.Add(l[i]); yeni = true; }
                    isiklar.Add(l[i]);
                }
                if (yeni) r.sharedMaterials = l;
            }
        }
        readonly HashSet<Material> kopyalar = new HashSet<Material>();
        void OnDestroy() { foreach (var m in kopyalar) Destroy(m); }

        void Update()
        {
            if ((bak -= Time.deltaTime) <= 0)
            {
                bak = .4f; Esitle();
                var o = OyunYonetici.Ben.Oyun; var pc = o?.PcBul(PcId);
                Calisiyor = pc != null && pc.sistemKurulu && !o.D.sigortaAtik && o.Olc(PcId).calisir;
            }
            hiz = Mathf.MoveTowards(hiz, Calisiyor ? 1f : 0f, Time.deltaTime * .8f);
            if (hiz > .001f) foreach (var f in fanlar) if (f.t != null) f.t.Rotate(f.eksen, hiz * 1100 * Time.deltaTime, Space.Self);
            for (int i = 0; i < isiklar.Count; i++)
            {
                var c = rgb ? Color.HSVToRGB(Mathf.Repeat(Time.time * .06f + i * .13f, 1), .85f, 1) : new Color(.2f, .8f, 1f);
                if (isiklar[i] != null) isiklar[i].SetColor("_EmissionColor", c * (2.4f * hiz));
            }
            if (hiz > .05f) { if (!ses.isPlaying) ses.Play(); ses.volume = .16f * hiz; } else if (ses.isPlaying) ses.Stop();
        }
    }

    /// Modeldeki EkranYuzu'nün önüne oturan, kodla çizilen görüntü.
    public sealed class EkranYuzeyi : MonoBehaviour
    {
        public enum Kip { Kapali, Masaustu, Oyun, Ariza, Egitim }
        Material m; Kip kip = (Kip)(-1); Light parilti; float guc;
        static readonly Color[] renkler = { Color.black, new Color(.42f, .66f, .74f), new Color(.7f, .8f, .9f), new Color(.25f, .4f, 1f), new Color(.3f, .9f, .8f) };

        /// ekran: ekran ya da kişisel masa kökü. Ön yüz ekran kökünün +Z'si.
        public static EkranYuzeyi Kur(Transform ekran, int tohum)
        {
            var yuz = Yardim.Bul(ekran, "EkranYuzu");
            Vector3 orta, n = Vector3.forward; float en, boy; var mf = yuz != null ? yuz.GetComponentInChildren<MeshFilter>() : null;
            if (mf != null && mf.sharedMesh.isReadable)
            {
                // Yüzey modelde geriye yatık olabilir: eğimi köşe normallerinden bul
                var mt = ekran.worldToLocalMatrix * mf.transform.localToWorldMatrix; n = Vector3.zero; foreach (var x in mf.sharedMesh.normals) { var v = mt.MultiplyVector(x); if (v.z > .5f) n += v; }
                n = n.sqrMagnitude < .01f ? Vector3.forward : n.normalized; var ters = Quaternion.Inverse(Quaternion.LookRotation(n)); var b = new Bounds(); bool ilk = true;
                foreach (var x in mf.sharedMesh.vertices) { var p = ters * mt.MultiplyPoint3x4(x); if (ilk) { b = new Bounds(p, Vector3.zero); ilk = false; } else b.Encapsulate(p); }
                en = b.size.x; boy = b.size.y; orta = Quaternion.LookRotation(n) * new Vector3(b.center.x, b.center.y, b.max.z);
            }
            else { var s = Yardim.YerelSinir(ekran); orta = new Vector3(s.center.x, s.center.y + s.size.y * .1f, s.max.z); en = s.size.x * .9f; boy = s.size.y * .7f; }
            var q = GameObject.CreatePrimitive(PrimitiveType.Quad); q.name = "EkranGoruntusu"; Destroy(q.GetComponent<Collider>());
            q.transform.SetParent(ekran, false); q.transform.localPosition = orta + n * .0015f;
            q.transform.localRotation = Quaternion.LookRotation(-n); q.transform.localScale = new Vector3(en, boy, 1);
            var e = q.AddComponent<EkranYuzeyi>(); e.m = new Material(Resources.Load<Shader>("Ekran")); e.m.SetFloat("_Tohum", tohum);
            var rd = q.GetComponent<Renderer>(); rd.sharedMaterial = e.m; rd.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            var lg = new GameObject("EkranPariltisi"); lg.transform.SetParent(q.transform, false); lg.transform.localPosition = new Vector3(0, 0, -.35f);
            e.parilti = lg.AddComponent<Light>(); e.parilti.type = LightType.Point; e.parilti.range = 2.2f; e.parilti.intensity = 0; e.parilti.shadows = LightShadows.None;
            e.Ayarla(Kip.Kapali); return e;
        }

        public void Ayarla(Kip k, float ilerleme = 0, int oyunTuru = 0)
        {
            m.SetFloat("_Ilerleme", ilerleme); m.SetFloat("_Oyun", oyunTuru); if (k == kip) return;
            kip = k; m.SetFloat("_Kip", (float)k); parilti.color = renkler[(int)k]; }
        /// Ekran ışığı gündüz belli belirsiz, gece yüzü ve masayı aydınlatır; oyunda ve arızada hafif oynar.
        void Update()
        {
            float g = kip == Kip.Kapali ? 0 : Mathf.Lerp(.08f, kip == Kip.Masaustu ? .30f : .6f, Isik.Gece) * (kip == Kip.Oyun ? .8f + .4f * Mathf.PerlinNoise(Time.time * 2.2f, GetHashCode() % 97) : 1);
            guc = Mathf.MoveTowards(guc, g, Time.deltaTime * 2); parilti.intensity = guc;
        }
        public Kip Simdiki => kip;
        void OnDestroy() => Destroy(m);
    }
}
