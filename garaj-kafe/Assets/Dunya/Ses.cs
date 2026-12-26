using System;
using System.Collections.Generic;
using Kafe.Motor;
using Kafe.Ortak;
using UnityEngine;

namespace Kafe.Dunya
{
    /// Bütün sesler kodla üretilir; dosya yok.
    public sealed class Ses : MonoBehaviour
    {
        public static Ses Ben { get; private set; }
        const int Hz = 44100;
        readonly Dictionary<string, AudioClip> klipler = new Dictionary<string, AudioClip>();
        readonly Dictionary<string, float[]> veriler = new Dictionary<string, float[]>();
        readonly List<AudioSource> havuz = new List<AudioSource>(); int sira; AudioSource ortam;

#if UNITY_EDITOR
        /// Yalnız deneme: ne zaman hangi ses çaldı
        public static readonly List<(string ad, float an, Vector3 yer, float guc)> Gunluk = new List<(string, float, Vector3, float)>();
        public IReadOnlyDictionary<string, AudioClip> Klipler => klipler;
#endif

        void Awake()
        {
            Ben = this;
            var r = new System.Random(7); float G() => (float)r.NextDouble() * 2 - 1;
            // Tık: kısa tok vuruş ve metalik kilit
            Uret("tik", .14f, (t, i) => (Sin(1900, t) * .35f + G() * .3f) * Us(t, 160) + (Sin(240, t) * .7f) * Us(t, 55) + (t > .045f ? (Sin(2600, t) * .22f + G() * .12f) * Us(t - .045f, 110) : 0));
            Uret("sok", .16f, (t, i) => (Sin(1300, t) * .25f + G() * .2f) * Us(t, 120) + Sin(180, t) * .4f * Us(t, 45));
            Uret("al", .09f, (t, i) => (Sin(520 + 900 * t, t) * .3f + G() * .08f) * Us(t, 55));
            Uret("red", .26f, (t, i) => (Sin(196, t) + .5f * Sin(147, t)) * .35f * Zarf(t, .26f, .01f) * (Mathf.Repeat(t, .13f) < .09f ? 1 : .15f));
            for (int k = 0; k < 4; k++)
            {
                float f = 85 + k * 9, son = 0;
                Uret("adim" + k, .13f, (t, i) => { son += (G() - son) * .16f; return Sin(f - 160 * t, t) * .45f * Us(t, 48) + son * 1.1f * Us(t, 38); });
            }
            float s1 = 0;
            Uret("kapi", .75f, (t, i) => { s1 += (G() - s1) * .1f; float gic = Sin(310 + 70 * Mathf.Sin(t * 19), t) * .06f * Mathf.Sin(Mathf.Clamp01(t / .5f) * Mathf.PI); return gic + s1 * .25f * Zarf(t, .5f, .1f) + (t > .56f ? (Sin(95, t) * .7f + G() * .15f) * Us(t - .56f, 32) : 0); });
            Uret("para", .6f, (t, i) => (Sin(1318, t) * Us(t, 11) * .28f) + (t > .09f ? (Sin(1760, t) + .3f * Sin(3520, t)) * Us(t - .09f, 8) * .28f : 0));
            Uret("bildirim", .5f, (t, i) => Sin(660, t) * Us(t, 10) * .28f + (t > .12f ? Sin(880, t) * Us(t - .12f, 9) * .28f : 0));
            Uret("uyari", .55f, (t, i) => (Sin(440, t) * (t < .2f ? 1 : 0) + Sin(349, t) * (t >= .2f ? 1 : 0)) * .28f * Zarf(Mathf.Repeat(t, .2f), .2f, .02f) * (t < .4f ? 1 : 0));
            Uret("sigorta", 1.1f, (t, i) => (G() * .5f + Sin(120, t) * .5f) * Us(t, 40) + Sin(Mathf.Max(30, 190 - 150 * t), t) * .22f * Us(t, 3.2f));
            Uret("salter", .3f, (t, i) => (G() * .4f + Sin(800, t) * .3f) * Us(t, 90) + Sin(130, t) * .6f * Us(t, 30));
            Uret("vur", .75f, (t, i) => { float u = Mathf.Repeat(t, .22f); return t < .66f ? (Sin(150, u) * .7f + G() * .12f) * Us(u, 42) : 0; });
            float s2 = 0;
            Uret("karton", .5f, (t, i) => { s2 += (G() - s2) * .35f; return s2 * .6f * Zarf(t, .5f, .04f) * (.5f + .5f * Mathf.Abs(Mathf.Sin(t * 34))); });
            float s3 = 0;
            Uret("kumas", .4f, (t, i) => { s3 += (G() - s3) * .12f; return s3 * .55f * Zarf(t, .4f, .1f); });
            Uret("tus", .05f, (t, i) => (G() * .25f + Sin(1500, t) * .12f) * Us(t, 130));
            Dongu("fan", 2f, 220, .045f, .5f); Dongu("ortam", 4f, 0, .012f, .9f);

            for (int k = 0; k < 14; k++) havuz.Add(Kaynak("Ses" + k, transform));
            ortam = Kaynak("Ortam", transform); ortam.spatialBlend = 0; ortam.clip = klipler["ortam"]; ortam.loop = true; ortam.volume = .10f; ortam.Play();
            AudioSettings.OnAudioConfigurationChanged += SesYenile;
        }
        void OnDestroy() => AudioSettings.OnAudioConfigurationChanged -= SesYenile;

        /// Kulaklık takılınca Unity ses sistemini yeniden kurar ve kodla üretilen klipler boşalır: örneklerden yeniden yap.
        void SesYenile(bool aygitDegisti)
        {
            var eski = new List<AudioClip>(klipler.Values);
            foreach (var v in veriler) Klip(v.Key, v.Value);
            foreach (var s in FindObjectsByType<AudioSource>(FindObjectsInactive.Include, FindObjectsSortMode.None))
                if (s.clip != null && eski.Contains(s.clip)) { var ad = s.clip.name; s.Stop(); s.clip = klipler[ad]; }
            foreach (var c in eski) Destroy(c);
            ortam.Play();   // fan sesini PcGorunumu kendisi yeniden başlatır
        }
        void Klip(string ad, float[] d) { var c = AudioClip.Create(ad, d.Length, 1, Hz, false); c.SetData(d, 0); klipler[ad] = c; }

        static float Sin(float f, float t) => Mathf.Sin(2 * Mathf.PI * f * t);
        static float Us(float t, float hiz) => Mathf.Exp(-t * hiz) * Mathf.Clamp01(t * 1500);
        static float Zarf(float t, float sure, float kenar) => Mathf.Clamp01(t / kenar) * Mathf.Clamp01((sure - t) / kenar);

        void Uret(string ad, float sure, Func<float, int, float> f)
        {
            var d = new float[(int)(sure * Hz)];
            float tepe = 0; for (int i = 0; i < d.Length; i++) { d[i] = f(i / (float)Hz, i) * Mathf.Clamp01((d.Length - i) / 200f); tepe = Mathf.Max(tepe, Mathf.Abs(d[i])); }
            if (tepe > .89f) for (int i = 0; i < d.Length; i++) d[i] *= .89f / tepe;   // kırpmak yerine bütünü kıs (-1 dB)
            veriler[ad] = d; Klip(ad, d);
        }

        /// Süzülmüş gürültü; başı ile sonu çapraz geçişle birleşir, dikiş duyulmaz.
        void Dongu(string ad, float sure, float ton, float suzgec, float guc)
        {
            var r = new System.Random(ad.Length * 31); int n = (int)(sure * Hz), gec = Hz / 4; var h = new float[n + gec]; float a = 0, b = 0;
            for (int i = 0; i < h.Length; i++) { a += ((float)r.NextDouble() * 2 - 1 - a) * suzgec; b += (a - b) * .3f; h[i] = b; }
            float tepe = 1e-4f; foreach (var x in h) tepe = Mathf.Max(tepe, Mathf.Abs(x));
            var d = new float[n];
            for (int i = 0; i < n; i++)
            {
                float v = i < gec ? Mathf.Lerp(h[n + i], h[i], i / (float)gec) : h[i];
                d[i] = v / tepe * guc + (ton > 0 ? (Sin(ton, i / (float)Hz) * .035f + Sin(ton * .5f, i / (float)Hz) * .05f) : 0);
            }
            veriler[ad] = d; Klip(ad, d);
        }

        static AudioSource Kaynak(string ad, Transform ata)
        {
            var g = new GameObject(ad); g.transform.SetParent(ata, false); var s = g.AddComponent<AudioSource>(); s.playOnAwake = false;
            s.spatialBlend = 1; s.minDistance = 1.2f; s.maxDistance = 14; s.rolloffMode = AudioRolloffMode.Linear; s.dopplerLevel = 0; return s;
        }

        public static void Cal(string ad, Vector3 yer, float guc = .7f, float oynama = .05f)
        {
            if (Ben == null || !Ben.klipler.TryGetValue(ad, out var k)) return;
#if UNITY_EDITOR
            Gunluk.Add((ad, Time.time, yer, guc)); if (Gunluk.Count > 400) Gunluk.RemoveAt(0);
#endif
            var s = Ben.havuz[Ben.sira = (Ben.sira + 1) % Ben.havuz.Count]; s.transform.position = yer; s.spatialBlend = 1;
            s.pitch = 1 + UnityEngine.Random.Range(-oynama, oynama); s.volume = guc; s.clip = k; s.Play();
        }
        static string son2B; static float son2Ban = -1;
        /// Aynı ses aynı anda iki olaydan gelirse bir kez çalar (ödeme hem Para hem MusteriOdedi yollar).
        public static void Cal2B(string ad, float guc = .5f) { if (Ben == null || ad == son2B && Mathf.Abs(Time.unscaledTime - son2Ban) < .06f) return; son2B = ad; son2Ban = Time.unscaledTime; Cal(ad, Vector3.zero, guc, 0); Ben.havuz[Ben.sira].spatialBlend = 0; }

        public static AudioSource FanSesi(Transform ata)
        {
            var s = Kaynak("FanSesi", ata); if (Ben == null) return s;
            s.clip = Ben.klipler["fan"]; s.loop = true; s.volume = 0; s.maxDistance = 5; s.minDistance = .5f; s.pitch = UnityEngine.Random.Range(.92f, 1.08f); return s;
        }

        public void Olay(OyunOlayi o)
        {
            switch (o.tur)
            {
                case OlayTuru.MusteriOdedi: case OlayTuru.Para: case OlayTuru.IsBitti: Cal2B("para", .45f); break;
                case OlayTuru.KargoGeldi: Cal("vur", Yerlesim.KapiIci + Vector3.up * 1.3f, .9f); break;
                case OlayTuru.SigortaAtti: Cal("sigorta", Yerlesim.Pano.konum, 1f); break;
                case OlayTuru.PcArizalandi: case OlayTuru.EgitimPatladi: case OlayTuru.Haciz: case OlayTuru.Uyari: Cal2B("uyari", .4f); break;
                case OlayTuru.YeniIs: case OlayTuru.YeniOneri: case OlayTuru.EgitimBitti: case OlayTuru.PcOnarildi: Cal2B("bildirim", .4f); break;
            }
        }
    }
}
