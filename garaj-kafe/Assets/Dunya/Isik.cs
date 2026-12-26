using System.Collections;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using Kafe.Ortak;

namespace Kafe.Dunya
{
    /// Günün saatine göre güneş, ortam ışığı, ampuller, pencere dışı ve renk ayarı.
    public sealed class Isik : MonoBehaviour
    {
        public Volume hacim;
        /// 0 gündüz, 1 gece: ekranların odaya yaydığı ışık buna göre artar.
        public static float Gece { get; private set; }
        Light gunes, pencere, sekme, sigortaIsigi, tezgah; Material isin; Vector3 pencereOrta; readonly System.Collections.Generic.List<Light> ampuller = new System.Collections.Generic.List<Light>();
        readonly System.Collections.Generic.HashSet<Light> dolgular = new System.Collections.Generic.HashSet<Light>();
        readonly System.Collections.Generic.List<Material> ampulMalzemeleri = new System.Collections.Generic.List<Material>();
        ColorAdjustments renk; WhiteBalance beyaz; Material disari; ReflectionProbe prob; float sonProbDakika = -999, ampulGuc = 1f;
        /// Menüde ve testte saat buradan okunur; 0'dan küçükse oyunun saati.
        public float ZorlaDakika = -1;
        float kararma; bool probKaranlik;

        struct An { public float dk; public Color gunes, ust, alt, bina, ortamUst, ortamAlt; public float guc, pencere, gece, isi, lamba; }
        static Color R(float r, float g, float b) => new Color(r, g, b);
        // Gündüz: lambalar kısık, ışık pencereden. Akşam: turuncu. Gece: sıcak lambalar, mavi gölgeler, parlayan ekranlar.
        static readonly An[] anlar =
        {
            new An { dk = 480,  gunes = R(1f,.84f,.62f),  guc = 5.5f, ust = R(.38f,.58f,.90f), alt = R(.98f,.86f,.68f), bina = R(.62f,.50f,.42f), ortamUst = R(.54f,.56f,.60f), ortamAlt = R(.36f,.31f,.26f), pencere = 11f, gece = 0, isi = 1, lamba = .42f },
            new An { dk = 780,  gunes = R(1f,.95f,.86f),  guc = 4.4f, ust = R(.30f,.55f,.95f), alt = R(.80f,.88f,.95f), bina = R(.74f,.64f,.55f), ortamUst = R(.66f,.70f,.76f), ortamAlt = R(.44f,.42f,.39f), pencere = 14f, gece = 0, isi = -2, lamba = .26f },
            new An { dk = 1000, gunes = R(1f,.72f,.42f),  guc = 6.0f, ust = R(.36f,.46f,.76f), alt = R(1f,.72f,.42f),   bina = R(.62f,.43f,.32f), ortamUst = R(.52f,.47f,.45f), ortamAlt = R(.36f,.27f,.20f), pencere = 11f, gece = .1f, isi = 7, lamba = .40f },
            new An { dk = 1110, gunes = R(1f,.46f,.16f),  guc = 7.0f, ust = R(.30f,.28f,.52f), alt = R(1f,.45f,.18f),   bina = R(.40f,.24f,.20f), ortamUst = R(.36f,.27f,.27f), ortamAlt = R(.27f,.15f,.09f), pencere = 16f,  gece = .45f, isi = 13, lamba = .45f },
            new An { dk = 1200, gunes = R(.45f,.52f,.85f), guc = .3f, ust = R(.05f,.07f,.17f), alt = R(.22f,.17f,.24f), bina = R(.08f,.07f,.09f), ortamUst = R(.10f,.115f,.19f), ortamAlt = R(.065f,.055f,.065f), pencere = 1.2f, gece = 1, isi = 5, lamba = .95f },
            new An { dk = 1700, gunes = R(.40f,.50f,.90f), guc = .3f, ust = R(.02f,.03f,.08f), alt = R(.09f,.09f,.15f), bina = R(.04f,.04f,.06f), ortamUst = R(.085f,.10f,.18f), ortamAlt = R(.055f,.05f,.06f), pencere = 1.0f, gece = 1, isi = 4, lamba = .85f }
        };

        public void Kur(Transform kok, Transform garaj)
        {
            RenderSettings.ambientMode = AmbientMode.Trilight; RenderSettings.fog = false; RenderSettings.skybox = null;
            gunes = YeniIsik("Gunes", kok, LightType.Directional, LightShadows.Soft); gunes.transform.rotation = Quaternion.Euler(30, -72, 0); RenderSettings.sun = gunes;
            gunes.shadowStrength = 1f;
            // Pencereden giren gök ışığı: dışarıdan içeri bakan geniş, gölgesiz konik ışık
            pencere = YeniIsik("PencereIsigi", kok, LightType.Spot, LightShadows.None); pencere.transform.localPosition = new Vector3(4.05f, 1.75f, 0);
            pencere.transform.rotation = Quaternion.LookRotation(new Vector3(-1, -.35f, 0)); pencere.spotAngle = 150; pencere.innerSpotAngle = 60; pencere.range = 8;
            // Güneş lekesinin zeminden odaya sekmesi
            sekme = YeniIsik("GunesSekmesi", kok, LightType.Point, LightShadows.None); sekme.range = 5.5f;
            var ps = DunyaKurucu.Ben.PencereSiniri(); pencereOrta = new Vector3(4.02f, ps.center.y, ps.center.z); IsinKur(kok, ps);
            for (int i = 0; i < Yerlesim.Lambalar.Length; i++)
            {
                var y = Yerlesim.Lambalar[i];
                var g = Modeller.Olustur("lamba", new Vector3(.3f, .25f, .3f), new Color(.2f, .25f, .22f), kok); g.name = "Lamba" + (i + 1);
                g.transform.localScale = Vector3.one * Yerlesim.LambaOlcegi; var b = Yardim.YerelSinir(kok, g.transform); g.transform.localPosition = new Vector3(y.x, y.y - b.max.y, y.z);
                float alt = y.y - b.size.y;
                foreach (var r in g.GetComponentsInChildren<Renderer>())
                {
                    r.shadowCastingMode = ShadowCastingMode.Off;
                    foreach (var m in r.materials) if (m.name.Contains("_isik")) ampulMalzemeleri.Add(m);
                }
                var s = YeniIsik("Ampul" + (i + 1), g.transform, LightType.Spot, LightShadows.Soft); s.transform.position = new Vector3(y.x, alt + .04f, y.z);
                s.transform.rotation = Quaternion.Euler(90, 0, 0); s.spotAngle = 155; s.innerSpotAngle = 70; s.range = 8; s.color = R(1f, .83f, .62f); s.intensity = 8.5f;
                s.shadowStrength = .8f; ampuller.Add(s);
                var d = YeniIsik("AmpulDolgu" + (i + 1), g.transform, LightType.Point, LightShadows.None); d.transform.position = new Vector3(y.x, alt - .25f, y.z);
                d.range = 7; d.color = R(1f, .80f, .60f); d.intensity = 1.8f; ampuller.Add(d); dolgular.Add(d);
            }
            // Tezgâh lambası: iş yaparken parçalar net görünsün
            var t = YeniIsik("TezgahIsigi", kok, LightType.Spot, LightShadows.Soft); t.transform.position = new Vector3(Yerlesim.Tezgah.konum.x - .1f, 2.3f, 1.75f);
            t.transform.LookAt(new Vector3(Yerlesim.Tezgah.konum.x, .95f, 2.55f)); t.spotAngle = 75; t.innerSpotAngle = 45; t.range = 4; t.color = R(1f, .96f, .90f); t.intensity = 4.5f; tezgah = t; ampuller.Add(t);
            sigortaIsigi = YeniIsik("SigortaIsigi", kok, LightType.Point, LightShadows.None); sigortaIsigi.transform.position = Yerlesim.Pano.konum + new Vector3(0, .5f, .6f);
            sigortaIsigi.color = R(1f, .25f, .15f); sigortaIsigi.range = 5; sigortaIsigi.intensity = 0;

            var dis = GameObject.CreatePrimitive(PrimitiveType.Quad); dis.name = "DisManzara"; Destroy(dis.GetComponent<Collider>()); dis.transform.SetParent(kok, false);
            dis.transform.localPosition = new Vector3(12, 3.2f, 0); dis.transform.rotation = Quaternion.Euler(0, 90, 0); dis.transform.localScale = new Vector3(26, 12, 1);
            disari = new Material(Resources.Load<Shader>("Disari")) { renderQueue = 2200 }; var dr = dis.GetComponent<Renderer>(); dr.sharedMaterial = disari; dr.shadowCastingMode = ShadowCastingMode.Off;
            // Kapı açılınca karanlık boşluk değil karşı sokak görünsün
            var sokak = Instantiate(dis, kok); sokak.name = "SokakManzara"; sokak.transform.localPosition = new Vector3(2.6f, 1.6f, -9.5f); sokak.transform.rotation = Quaternion.Euler(0, 180, 0); sokak.transform.localScale = new Vector3(18, 9, 1);
            var yer = GameObject.CreatePrimitive(PrimitiveType.Quad); yer.name = "SokakZemini"; Destroy(yer.GetComponent<Collider>()); yer.transform.SetParent(kok, false); yer.transform.localPosition = new Vector3(2.6f, -.03f, -6.35f);
            yer.transform.rotation = Quaternion.Euler(90, 0, 0); yer.transform.localScale = new Vector3(18, 6.4f, 1); var yr = yer.GetComponent<Renderer>(); yr.shadowCastingMode = ShadowCastingMode.Off;
            yr.sharedMaterial = new Material(Shader.Find("Universal Render Pipeline/Lit")) { color = R(.34f, .33f, .32f), renderQueue = 2200 }; yr.sharedMaterial.SetFloat("_Smoothness", .08f);

            var p = new GameObject("YansimaProbu"); p.transform.SetParent(kok, false); p.transform.localPosition = new Vector3(0, 1.5f, 0);
            prob = p.AddComponent<ReflectionProbe>(); prob.mode = ReflectionProbeMode.Realtime; prob.refreshMode = ReflectionProbeRefreshMode.ViaScripting;
            prob.timeSlicingMode = ReflectionProbeTimeSlicingMode.IndividualFaces; prob.size = new Vector3(8.1f, 3.1f, 6.1f); prob.boxProjection = true; prob.resolution = 128;
            prob.clearFlags = ReflectionProbeClearFlags.SolidColor; prob.backgroundColor = Color.black; prob.nearClipPlane = .05f; prob.farClipPlane = 20; prob.hdr = true;
            hacim.profile.TryGet(out renk); hacim.profile.TryGet(out beyaz);
            Uygula(true);
        }

        /// Pencerenin camlarından içeri uzanan ince ışık düzlemleri; yön shader'da güneşten gelir.
        void IsinKur(Transform kok, Bounds p)
        {
            const int n = 6; var v = new Vector3[n * 4]; var uv = new Vector2[n * 4]; var ucgen = new int[n * 6];
            for (int i = 0; i < n; i++)
            {
                float z = Mathf.Lerp(p.min.z + .12f, p.max.z - .12f, i / (n - 1f)); int a = i * 4, k = i * 6;
                for (int j = 0; j < 4; j++) { v[a + j] = new Vector3(3.98f, j < 2 ? p.min.y + .06f : p.max.y - .06f, z); uv[a + j] = new Vector2(j % 2, j < 2 ? 0 : 1); }
                ucgen[k] = a; ucgen[k + 1] = a + 1; ucgen[k + 2] = a + 2; ucgen[k + 3] = a + 1; ucgen[k + 4] = a + 3; ucgen[k + 5] = a + 2;
            }
            var m = new Mesh { name = "GunIsini", vertices = v, uv = uv, triangles = ucgen, bounds = new Bounds(new Vector3(2, 1, 0), new Vector3(5, 3, 5)) };
            var g = new GameObject("GunIsini"); g.transform.SetParent(kok, false); g.AddComponent<MeshFilter>().sharedMesh = m; var r = g.AddComponent<MeshRenderer>();
            isin = new Material(Resources.Load<Shader>("GunIsini")); r.sharedMaterial = isin; r.shadowCastingMode = ShadowCastingMode.Off; r.receiveShadows = false;
        }

        Light YeniIsik(string ad, Transform ata, LightType tur, LightShadows golge)
        {
            var g = new GameObject(ad); g.transform.SetParent(ata, false); var l = g.AddComponent<Light>(); l.type = tur; l.shadows = golge;
            l.shadowBias = .02f; l.shadowNormalBias = .4f; l.shadowNearPlane = .1f; g.AddComponent<UniversalAdditionalLightData>(); temel[l] = -1; return l;
        }
        readonly System.Collections.Generic.Dictionary<Light, float> temel = new System.Collections.Generic.Dictionary<Light, float>();

        void Update() { if (gunes != null) Uygula(false); }

        void Uygula(bool ilk)
        {
            var y = OyunYonetici.Ben; var o = y != null ? y.Oyun : null;
            float dk = ZorlaDakika >= 0 ? ZorlaDakika : o != null ? o.D.dakika : 1050f;
            int i = 0; while (i < anlar.Length - 2 && dk > anlar[i + 1].dk) i++;
            var a = anlar[i]; var b = anlar[i + 1]; float t = Mathf.Clamp01(Mathf.InverseLerp(a.dk, b.dk, dk));
            bool sigorta = o != null && o.D.sigortaAtik;
            ampulGuc = ilk ? 1 : Mathf.MoveTowards(ampulGuc, sigorta ? 0f : 1f, Time.deltaTime * (sigorta ? 12 : 3));
            float gece = Mathf.Lerp(a.gece, b.gece, t), lamba = Mathf.Lerp(a.lamba, b.lamba, t); Gece = gece;
            gunes.color = Color.Lerp(a.gunes, b.gunes, t); gunes.intensity = Mathf.Lerp(a.guc, b.guc, t);
            // Sabah alçak, öğlen yüksek, akşam yine alçak
            float yuksek = Mathf.Lerp(24, 46, Mathf.Sin(Mathf.InverseLerp(420, 1140, dk) * Mathf.PI)); gunes.transform.rotation = Quaternion.Euler(yuksek, -90 + Mathf.Lerp(28, -30, Mathf.InverseLerp(480, 1140, dk)), 0);
            var yon = gunes.transform.forward; float gunluk = gunes.intensity / 6f; var leke = pencereOrta + yon * (pencereOrta.y / Mathf.Max(.2f, -yon.y)); leke.x = Mathf.Max(leke.x, -2.5f);
            sekme.transform.position = new Vector3(leke.x, .55f, Mathf.Clamp(leke.z, -2.3f, 2.3f)); sekme.color = gunes.color; sekme.intensity = Mathf.Lerp(1.5f, 4f, gece) * gunluk;
            isin.SetVector("_Yon", yon); isin.SetFloat("_Boy", Mathf.Min(3.4f, pencereOrta.y / Mathf.Max(.2f, -yon.y))); isin.SetColor("_Renk", gunes.color.linear * (.40f * gunluk));
            pencere.color = Color.Lerp(Color.Lerp(a.alt, b.alt, t), Color.white, Mathf.Lerp(.3f, .05f, gece)); pencere.intensity = Mathf.Lerp(a.pencere, b.pencere, t);
            var ust = Color.Lerp(a.ortamUst, b.ortamUst, t); var alt = Color.Lerp(a.ortamAlt, b.ortamAlt, t); float ort = Mathf.Lerp(.55f, 1f, ampulGuc);
            RenderSettings.ambientSkyColor = ust * ort; RenderSettings.ambientEquatorColor = Color.Lerp(ust, alt, .5f) * ort * 1.1f; RenderSettings.ambientGroundColor = alt * ort * 1.9f;
            foreach (var l in ampuller) { if (temel[l] < 0) temel[l] = l.intensity; l.intensity = temel[l] * ampulGuc * (l == tezgah ? Mathf.Max(.8f, lamba) : dolgular.Contains(l) ? lamba * Mathf.Lerp(1, .42f, gece) : lamba); }
            foreach (var m in ampulMalzemeleri) m.SetColor("_EmissionColor", R(1f, .78f, .5f) * (6f * ampulGuc * Mathf.Lerp(.6f, 1.1f, lamba)));
            sigortaIsigi.intensity = sigorta ? 1.6f + .5f * Mathf.Sin(Time.time * 4) : 0;
            disari.SetColor("_Ust", Color.Lerp(a.ust, b.ust, t)); disari.SetColor("_Alt", Color.Lerp(a.alt, b.alt, t)); disari.SetColor("_Bina", Color.Lerp(a.bina, b.bina, t)); disari.SetFloat("_Gece", gece);
            if (beyaz != null) beyaz.temperature.value = Mathf.Lerp(a.isi, b.isi, t);
            if (renk != null) renk.colorFilter.value = Color.Lerp(Color.white, Color.black, kararma);
            // Lambalar sönünce ya da yanınca parlak yüzeylerdeki yansıma da değişsin
            bool karanlik = ampulGuc < .02f; if (karanlik != probKaranlik && (karanlik || ampulGuc > .98f)) { probKaranlik = karanlik; ProbYenile(); }
            if (Mathf.Abs(dk - sonProbDakika) > 20) { sonProbDakika = dk; prob.RenderProbe(); }
        }

        public void ProbYenile() => sonProbDakika = -999;

        /// Ekran yavaşça kararır, ortada iş yapılır, geri açılır.
        public IEnumerator Karart(System.Action ortada)
        {
            for (float t = 0; t < 1; t += Time.deltaTime / .7f) { kararma = Yardim.Yumusak(t); yield return null; }
            kararma = 1; ortada?.Invoke(); yield return new WaitForSeconds(.25f);
            for (float t = 0; t < 1; t += Time.deltaTime / .8f) { kararma = 1 - Yardim.Yumusak(t); yield return null; }
            kararma = 0;
        }
    }
}
