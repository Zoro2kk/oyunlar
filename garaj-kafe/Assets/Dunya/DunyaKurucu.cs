using System;
using System.Collections.Generic;
using Kafe.Motor;
using Kafe.Ortak;
using UnityEngine;
using Y = Kafe.Dunya.Yerlesim;

namespace Kafe.Dunya
{
    /// Garajı kurar ve Durum'daki değişiklikleri (masa, PC, kargo, müşteri) 3B dünyaya yansıtır.
    public sealed class DunyaKurucu : MonoBehaviour
    {
        public static DunyaKurucu Ben { get; private set; }
        public Oyuncu oyuncu; public Isik isik; public Ses ses;
        public ToplamaTezgahi Tezgah { get; private set; }
        public Transform Garaj { get; private set; }

        sealed class MasaGorunumu { public int masaId, ekranId, klavyeId, pcId; public Transform kok, sandalye; public GameObject ekran, klavye; public EkranYuzeyi yuzey; public PcGorunumu pc; public float ustY = .75f; }
        readonly MasaGorunumu[] masalar = new MasaGorunumu[3]; readonly GameObject[] bosYerler = new GameObject[3];
        readonly Dictionary<int, GameObject> kargolar = new Dictionary<int, GameObject>(); readonly Dictionary<int, PcGorunumu> raftakiler = new Dictionary<int, PcGorunumu>();
        readonly List<GameObject> rafParcalari = new List<GameObject>(); string rafImza = "";
        readonly Dictionary<int, MusteriGorunumu> musteriler = new Dictionary<int, MusteriGorunumu>();
        Transform dinamik, kisiselMasa, raf, kapi, salter; Quaternion kapiIlk, salterIlk; EkranYuzeyi kisiselEkran; float kapiAci, bak; bool uyuyor; OyunYonetici y; readonly List<Material> tabelaIsik = new List<Material>(); readonly List<(Material m, Color renk)> sobaIsik = new List<(Material, Color)>();

        void Awake() { Ben = this; }

        void Start()
        {
            y = OyunYonetici.Ben; dinamik = new GameObject("Dinamik").transform; dinamik.SetParent(transform, false);
            GarajKur(); EsyaKur(); isik.Kur(transform, Garaj);
            // Arayüz kökü sahnede yoksa ve derlenmişse tip adıyla eklenir
            var tip = Type.GetType("Kafe.Arayuz.ArayuzKoku, Kafe.Arayuz"); if (tip != null && FindAnyObjectByType(tip) == null) new GameObject("Arayuz").AddComponent(tip);
            y.OyunBasladi += SifirdanKur; y.ModDegisti += ModDegisti; y.OlayGeldi += Olay;
            oyuncu.Yerlestir(Y.OyuncuBaslangic, 0, 8); if (y.Oyun != null) SifirdanKur(); ModDegisti(y.Mod, y.Mod);
            StartCoroutine(OnYukle());
        }
        /// Oyunda sonradan görünen modelleri menüdeyken arka planda okur; ilk müşteri ya da kargo gelince takılma olmasın.
        readonly List<UnityEngine.Object> hazir = new List<UnityEngine.Object>();
        System.Collections.IEnumerator OnYukle()
        {
            yield return null; yield return null;
            foreach (var ad in ("masa sandalye kargo_kutu ekran_1 ekran_2 klavyefare_1 klavyefare_2 kasa_1 kasa_2 kasa_3 anakart_1 anakart_2 islemci_1 sogutucu_1 sogutucu_2 bellek_1 bellek_2 " +
                "ekrankarti_1 ekrankarti_2 ekrankarti_3 disk_1 guckaynagi_1 insan_1 insan_2 insan_3 insan_4 insan_5 insan_6").Split(' '))
            { var i = Resources.LoadAsync<GameObject>("Modeller/" + ad); yield return i; if (i.asset != null) hazir.Add(i.asset); }
        }
        void OnDestroy() { if (y == null) return; y.OyunBasladi -= SifirdanKur; y.ModDegisti -= ModDegisti; y.OlayGeldi -= Olay; }

        // --- Sabit dünya ---
        void GarajKur()
        {
            if (Modeller.Var("garaj")) Garaj = Modeller.Olustur("garaj", Vector3.one, Color.gray, transform).transform;
            else { Garaj = new GameObject("garaj").transform; Garaj.SetParent(transform, false); YedekGaraj(Garaj); }
            DuvarlariSonaAl();
            Arkada("AltZemin", transform, new Vector3(0, -.03f, 0), new Vector3(8.6f, .03f, 6.6f), new Color(.2f, .18f, .16f));   // zemin ile duvar arasındaki kıl payı aralık siyah görünmesin
            // Kepenk kutusunun altından ve pencere çerçevesinin kenarından dışarısı görünmesin
            var koyu = new Color(.05f, .045f, .04f); Arkada("KepenkArkasi", transform, new Vector3(0, 1.45f, -3.165f), new Vector3(4.1f, 2.9f, .02f), koyu);
            Arkada("KepenkYani", transform, new Vector3(1.6f, 1.45f, -3.12f), new Vector3(.2f, 2.9f, .1f), koyu); Arkada("KepenkYani", transform, new Vector3(-1.6f, 1.45f, -3.12f), new Vector3(.2f, 2.9f, .1f), koyu);
            var harc = new Color(.42f, .37f, .30f);
            Arkada("PencereHarci", transform, new Vector3(4.1f, 2.06f, 0), new Vector3(.08f, .1f, 1.6f), harc); Arkada("PencereHarci", transform, new Vector3(4.1f, 1.11f, 0), new Vector3(.08f, .1f, 1.6f), harc);
            Arkada("PencereHarci", transform, new Vector3(4.1f, 1.6f, -.74f), new Vector3(.08f, 1.05f, .1f), harc); Arkada("PencereHarci", transform, new Vector3(4.1f, 1.6f, .74f), new Vector3(.08f, 1.05f, .1f), harc);
            // Çarpışma: model ne olursa olsun düz duvarlar
            var c = new GameObject("Carpisma").transform; c.SetParent(transform, false);
            Yardim.Engel("Zemin", c, new Vector3(0, -.1f, 0), new Vector3(8.4f, .2f, 6.4f)); Yardim.Engel("DuvarSol", c, new Vector3(-4.1f, 1.5f, 0), new Vector3(.2f, 3, 6.4f));
            Yardim.Engel("DuvarSag", c, new Vector3(4.1f, 1.5f, 0), new Vector3(.2f, 3, 6.4f)); Yardim.Engel("DuvarArka", c, new Vector3(0, 1.5f, 3.1f), new Vector3(8.4f, 3, .2f)); Yardim.Engel("DuvarOn", c, new Vector3(0, 1.5f, -3.1f), new Vector3(8.4f, 3, .2f));
            // Güneş yalnız pencereden girsin: dışarıda, görünmeyen gölge perdeleri
            Perde(c, new Vector3(0, 3.05f, 0), new Vector3(8.8f, .1f, 6.8f)); Perde(c, new Vector3(-4.2f, 1.5f, 0), new Vector3(.1f, 3.1f, 6.8f)); Perde(c, new Vector3(0, 1.5f, 3.2f), new Vector3(8.8f, 3.1f, .1f)); Perde(c, new Vector3(0, 1.5f, -3.2f), new Vector3(8.8f, 3.1f, .1f));
            var p = PencereSiniri(); float x = 4.2f;
            Perde(c, new Vector3(x, p.min.y / 2, 0), new Vector3(.1f, p.min.y, 6.8f)); Perde(c, new Vector3(x, (p.max.y + 3.1f) / 2, 0), new Vector3(.1f, 3.1f - p.max.y, 6.8f));
            Perde(c, new Vector3(x, 1.5f, (p.min.z - 3.4f) / 2), new Vector3(.1f, 3.1f, p.min.z + 3.4f)); Perde(c, new Vector3(x, 1.5f, (p.max.z + 3.4f) / 2), new Vector3(.1f, 3.1f, 3.4f - p.max.z));
            kapi = Yardim.Bul(Garaj, "Kapi"); if (kapi != null) kapiIlk = kapi.localRotation;
        }
        /// Duvar, tavan ve zemin eşyalardan sonra çizilir: eşyanın örttüğü yer boşa boyanmaz, görüntü aynı kalır.
        void DuvarlariSonaAl()
        {
            var esler = new Dictionary<Material, Material>();
            foreach (var r in Garaj.GetComponentsInChildren<Renderer>(true))
            {
                var l = r.sharedMaterials;
                for (int i = 0; i < l.Length; i++) if (l[i] != null && l[i].renderQueue < 2500) { if (!esler.TryGetValue(l[i], out var e)) esler[l[i]] = e = new Material(l[i]) { name = l[i].name, renderQueue = 2100 }; l[i] = e; }
                r.sharedMaterials = l;
            }
        }
        /// Duvarın ya da zeminin arkasında kalan dolgu: en son çizilir ki örtülen yeri boşa boyanmasın.
        static void Arkada(string ad, Transform ata, Vector3 merkez, Vector3 olcu, Color renk) => Yardim.Kutu(ad, ata, merkez, olcu, renk).GetComponent<Renderer>().sharedMaterial.renderQueue = 2200;
        public Bounds PencereSiniri()
        {
            var t = Yardim.Bul(Garaj, "Pencere") ?? Yardim.Bul(Garaj, "PencereCam"); if (t != null) { var b = Yardim.YerelSinir(transform, t); if (b.size.z > .5f && b.size.z < 2) return b; }
            return new Bounds(new Vector3(4.07f, 1.6f, 0), new Vector3(.15f, .9f, 1.4f));
        }
        static void Perde(Transform ata, Vector3 m, Vector3 o) { var k = Yardim.Kutu("GolgePerdesi", ata, m, o, Color.black); k.GetComponent<Renderer>().shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.ShadowsOnly; }

        static void YedekGaraj(Transform g)
        {
            Color d = new Color(.62f, .56f, .47f), z = new Color(.34f, .33f, .32f), m = new Color(.42f, .45f, .46f);
            Yardim.Kutu("Zemin", g, new Vector3(0, -.05f, 0), new Vector3(8.3f, .1f, 6.3f), z); Yardim.Kutu("Tavan", g, new Vector3(0, 2.95f, 0), new Vector3(8.3f, .1f, 6.3f), new Color(.36f, .27f, .19f));
            Yardim.Kutu("Sol", g, new Vector3(-4.075f, 1.45f, 0), new Vector3(.15f, 2.9f, 6.3f), d); Yardim.Kutu("Arka", g, new Vector3(0, 1.45f, 3.075f), new Vector3(8.3f, 2.9f, .15f), d);
            Yardim.Kutu("SagAlt", g, new Vector3(4.075f, .575f, 0), new Vector3(.15f, 1.15f, 6.3f), d); Yardim.Kutu("SagUst", g, new Vector3(4.075f, 2.475f, 0), new Vector3(.15f, .85f, 6.3f), d);
            Yardim.Kutu("Sag1", g, new Vector3(4.075f, 1.6f, -1.925f), new Vector3(.15f, .9f, 2.45f), d); Yardim.Kutu("Sag2", g, new Vector3(4.075f, 1.6f, 1.925f), new Vector3(.15f, .9f, 2.45f), d);
            Yardim.Kutu("On", g, new Vector3(0, 1.45f, -3.075f), new Vector3(8.3f, 2.9f, .15f), d); Yardim.Kutu("GarajKapisi", g, new Vector3(0, 1.15f, -2.985f), new Vector3(3, 2.3f, .03f), m);
            for (int i = 0; i < 4; i++) Yardim.Kutu("Kiris", g, new Vector3(-3 + i * 2, 2.82f, 0), new Vector3(.12f, .16f, 6), new Color(.3f, .2f, .13f));
            var k = new GameObject("Kapi").transform; k.SetParent(g, false); k.localPosition = new Vector3(3.05f, 0, -2.985f); Yardim.Kutu("KapiKanat", k, new Vector3(-.45f, 1.03f, 0), new Vector3(.9f, 2.06f, .04f), new Color(.3f, .4f, .38f));
        }

        /// Oturan müşterinin oynadığı PC
        Bilgisayar MusteriPc(Musteri k) { var m = k.durum == MusteriDurumu.Oturuyor ? y.Oyun.D.masalar.Find(x => x.musteriId == k.id) : null; return m != null ? y.Oyun.PcBul(m.pcId) : null; }
        /// Önde duran nesne, arkasındakinin işini yapar.
        static void AyniIs(GameObject on, GameObject arka) { var e = arka.GetComponent<Etkilesimli>(); Etkilesimli.Kur(on, e.Ipucu, e.Yap); }
        Transform Esya(string ad, Y.Yer yer, Vector3 olcu, Color renk, bool carpan = true)
        {
            var g = Modeller.Olustur(ad, olcu, renk, transform); g.transform.SetPositionAndRotation(yer.konum, yer.Donus); if (carpan) Yardim.KutuCarpan(g); return g.transform;
        }

        void EsyaKur()
        {
            Color ahsap = new Color(.45f, .31f, .2f), metal = new Color(.4f, .42f, .44f);
            var yatak = Esya("yatak", Y.Yatak, new Vector3(.95f, .55f, 2f), new Color(.35f, .42f, .55f)); Etkilesimli.Kur(yatak.gameObject, () => "Yatağa gir", YatagaGir);
            kisiselMasa = Esya("kisisel_masa", Y.KisiselMasa, new Vector3(1.4f, .75f, .7f), ahsap); Etkilesimli.Kur(kisiselMasa.gameObject, () => "Bilgisayarının başına otur", () => y.ModaGec(OyunModu.KisiselPc));
            kisiselEkran = EkranYuzeyi.Kur(kisiselMasa, 3); kisiselEkran.Ayarla(EkranYuzeyi.Kip.Masaustu);
            var ks = Esya("sandalye", new Y.Yer(Y.KisiselMasa.konum.x + .1f, 0, Y.KisiselMasa.konum.z - .85f, 25), new Vector3(.5f, .95f, .5f), new Color(.2f, .2f, .23f)); ks.name = "KisiselSandalye"; AyniIs(ks.gameObject, kisiselMasa.gameObject);   // sandalye önde durur, ışını kesmesin
            var tezgah = Esya("tezgah", Y.Tezgah, new Vector3(1.8f, .9f, .75f), ahsap); Etkilesimli.Kur(tezgah.gameObject, () => y.Oyun?.TezgahtakiPc != null ? "Tezgâhtaki PC'ye bak" : "Tezgâhta PC topla", () => y.ModaGec(OyunModu.Toplama, y.Oyun.TezgahtakiPc?.id ?? 0));
            Tezgah = new GameObject("ToplamaTezgahi").AddComponent<ToplamaTezgahi>(); Tezgah.transform.SetParent(transform, false); Tezgah.Kur(tezgah, UstYukseklik(tezgah, .9f));
            raf = Esya("raf", Y.Raf, new Vector3(1.2f, 2f, .45f), metal);
            var pano = Esya("elektrik_panosu", Y.Pano, new Vector3(.35f, .5f, .12f), metal); salter = Yardim.Bul(pano, "Salter"); if (salter != null) salterIlk = salter.localRotation;
            Etkilesimli.Kur(pano.gameObject, () => y.Oyun == null ? "" : y.Oyun.D.sigortaAtik ? "Sigortayı kaldır" : "Elektrik panosu: " + y.Oyun.ToplamWatt + " / " + y.Oyun.D.hatWatt + " W",
                () => { if (!y.Oyun.D.sigortaAtik) { y.Mesaj("Sigorta yerinde. Şu an " + y.Oyun.ToplamWatt + " W çekiliyor."); return; } if (y.Dene(y.Oyun.SigortaKaldir())) Ses.Cal("salter", Y.Pano.konum, .9f); });
            var tabela = Esya("tabela", Y.Tabela, new Vector3(.9f, .35f, .03f), new Color(.85f, .75f, .5f)); Etkilesimli.Kur(tabela.gameObject, () => y.Oyun == null ? "" : y.Oyun.D.dukkanAcik ? "Dükkânı kapat" : "Dükkânı aç",
                () => { if (y.Dene(y.Oyun.DukkanAcKapa(!y.Oyun.D.dukkanAcik))) { Ses.Cal("salter", tabela.position, .4f); y.Mesaj(y.Oyun.D.dukkanAcik ? "Dükkân açık." : "Dükkân kapalı. İçerideki müşteriler kalır, yenisi gelmez."); } });
            foreach (var r in tabela.GetComponentsInChildren<Renderer>()) foreach (var m in r.materials) if (m.name.Contains("_isik")) tabelaIsik.Add(m);
            Esya("buzdolabi", Y.Buzdolabi, new Vector3(.6f, 1.5f, .6f), new Color(.8f, .8f, .74f)); Esya("hali", Y.Hali, new Vector3(2f, .01f, 1.4f), new Color(.45f, .16f, .14f), false); var soba = Esya("soba", Y.Soba, new Vector3(.45f, .5f, .2f), metal);
            foreach (var r in soba.GetComponentsInChildren<Renderer>()) foreach (var m in r.materials) if (m.HasProperty("_EmissionColor") && m.GetColor("_EmissionColor").maxColorComponent > 0) sobaIsik.Add((m, m.GetColor("_EmissionColor")));
            Esya("bisiklet", Y.Bisiklet, new Vector3(.45f, 1f, 1.6f), new Color(.5f, .15f, .12f)); Esya("lastikler", Y.Lastikler, new Vector3(.6f, .7f, .6f), new Color(.08f, .08f, .08f));
            Esya("boya_kutulari", Y.Boya, new Vector3(.4f, .3f, .3f), new Color(.7f, .7f, .65f)); Esya("kablo_yigini", Y.Kablo, new Vector3(.45f, .12f, .4f), new Color(.1f, .1f, .12f), false);
            Esya("poster_1", Y.Poster1, new Vector3(.5f, .7f, .005f), new Color(.2f, .35f, .55f), false); Esya("poster_2", Y.Poster2, new Vector3(.5f, .7f, .005f), new Color(.55f, .25f, .3f), false);
            for (int i = 0; i < 3; i++)
            {
                int no = i; var g = new GameObject("BosMasaYeri" + (i + 1)); g.transform.SetParent(transform, false); g.transform.SetPositionAndRotation(Y.Masalar[i].konum, Y.Masalar[i].Donus); bosYerler[i] = g;
                // Yerde bant çizgisi: buraya masa kurulabilir
                foreach (var (m, o) in new[] { (new Vector3(0, .003f, .3f), new Vector3(1.2f, .004f, .04f)), (new Vector3(0, .003f, -.3f), new Vector3(1.2f, .004f, .04f)), (new Vector3(.58f, .003f, 0), new Vector3(.04f, .004f, .56f)), (new Vector3(-.58f, .003f, 0), new Vector3(.04f, .004f, .56f)) })
                    Yardim.Kutu("Bant", g.transform, m, o, new Color(.8f, .65f, .2f));
                var c = g.AddComponent<BoxCollider>(); c.size = new Vector3(1.2f, .06f, .65f); c.center = new Vector3(0, .03f, 0);
                Etkilesimli.Kur(g, () => y.Oyun != null && y.Oyun.Depo(ParcaTuru.MasaSeti).Count > 0 ? "Masa setini kur" : "", () => { var l = y.Oyun.Depo(ParcaTuru.MasaSeti); if (l.Count > 0 && y.Dene(y.Oyun.MasaEkle(l[0].id))) { Ses.Cal("vur", g.transform.position, .7f); Esitle(); } });
            }
        }

        /// Masa ya da tezgâhın iş yüzeyi: arkasındaki pano sayılmasın diye ön ortadan aşağı bakılır, model kutu değilse sözleşme ölçüsü.
        static float UstYukseklik(Transform t, float sozlesme) { var b = Yardim.YerelSinir(t); return b.max.y < sozlesme + .05f ? t.position.y + b.max.y : t.position.y + sozlesme; }

        void YatagaGir()
        {
            if (uyuyor) return; if (y.Oyun.D.dakika < Oyun.UykuBasi) { y.Dene(y.Uyu()); return; }
            uyuyor = true; Ses.Cal("kumas", Y.Yatak.konum, .6f); StartCoroutine(isik.Karart(() => { try { y.Dene(y.Uyu()); } catch (System.Exception e) { Debug.LogException(e); } finally { uyuyor = false; } }));
        }

        // --- Kip kameraları ---
        void ModDegisti(OyunModu eski, OyunModu yeni)
        {
            if (eski == OyunModu.Toplama && yeni != OyunModu.Toplama) Tezgah.Bitir();
            foreach (var g in musteriler.Values) g.KonusmaBitti();
            oyuncu.kamera.enabled = yeni != OyunModu.KisiselPc;   // Pervaz ekranı bütün görüntüyü örter: arkasındaki garajı boşa çizme
            switch (yeni)
            {
                case OyunModu.Toplama: TezgahaBak(); if (eski != OyunModu.Toplama) Tezgah.Baslat(); break;
                case OyunModu.KisiselPc: { var e = kisiselEkran.transform; oyuncu.KamerayiGonder(e.position - e.forward * (e.lossyScale.y * .5f / Mathf.Tan(22 * Mathf.Deg2Rad)), Quaternion.LookRotation(e.forward), 42, .7f); break; }
                case OyunModu.PcInceleme: PcyeBak(y.SeciliPcId); break;
                case OyunModu.MusteriKonusma: if (musteriler.TryGetValue(y.SeciliMusteriId, out var m)) MusteriyeBak(m); break;
                case OyunModu.AnaMenu: oyuncu.KamerayiGonder(new Vector3(2.7f, 1.75f, -1.9f), Quaternion.LookRotation(new Vector3(-4.6f, -.75f, 3.9f)), 60, 0); break;
                case OyunModu.Gezinti: oyuncu.KamerayiGeriAl(); break;
            }
        }

        /// Göz göze, yüz karenin üst ortasında: alttaki konuşma paneli çeneye değmez.
        void MusteriyeBak(MusteriGorunumu m)
        {
            var goz = m.GozYeri; goz.x = m.transform.position.x; goz.z = m.transform.position.z; var yon = oyuncu.transform.position - goz; yon.y = 0; yon = yon.sqrMagnitude < .01f ? Vector3.forward : yon.normalized;
            var yer = goz + yon * 1.12f + Vector3.up * .02f; oyuncu.KamerayiGonder(yer, Quaternion.LookRotation(-yon) * Quaternion.Euler(7.5f, 0, 0), 46); m.Konus(yer);
        }

        float sonOran;
        void TezgahaBak(float sure = .55f) { sonOran = oyuncu.kamera.aspect; Tezgah.KameraYeri(sonOran, out var p, out var q, out float f); oyuncu.KamerayiGonder(p, q, f, sure); }
        /// Pencere oranı değişince panelin yanında kalan alana yeniden sığdır. (Konuşma kamerası yalnız yüksekliğe bağlı.)
        void OraniIzle()
        {
            if (y.Mod is not (OyunModu.Toplama or OyunModu.PcInceleme) || Mathf.Approximately(sonOran, oyuncu.kamera.aspect)) return;
            if (y.Mod == OyunModu.Toplama) TezgahaBak(0); else PcyeBak(y.SeciliPcId, 0);
        }

        void PcyeBak(int pcId, float sure = .55f)
        {
            sonOran = oyuncu.kamera.aspect;
            foreach (var m in masalar) if (m != null && m.pcId == pcId && m.pc != null)
            {
                // Oturanın yanından masaya eğilir: ekran ve kasa sağdaki panelin solunda kalır, oturan kareye girmez
                var yer = m.kok.TransformPoint(new Vector3(.55f, 1.50f, .50f)); yer.x = Mathf.Clamp(yer.x, -3.7f, 3.7f); yer.z = Mathf.Clamp(yer.z, -2.7f, 2.7f); // Sağdaki panel yaklaşık 0,43 x yükseklik; dar oranda görüş açısı büyür, ekran ve kasa yine sığar
                float fov = Mathf.Clamp(2 * Mathf.Atan(.688f / (sonOran - .428f)) * Mathf.Rad2Deg, 54, 80);
                // Panelin sol kenarı her oranda aynı yöne düşer: geniş ekranda oturanın yüzü panelin yanından görünmez
                float kenar = Mathf.Atan(Mathf.Tan(fov / 2 * Mathf.Deg2Rad) * (sonOran - .856f)) * Mathf.Rad2Deg;
                oyuncu.KamerayiGonder(yer, Quaternion.AngleAxis(35.2f - kenar, Vector3.up) * Quaternion.LookRotation(m.kok.TransformPoint(new Vector3(-.16f, .93f, -.10f)) - yer), fov, sure); return;
            }
            if (raftakiler.TryGetValue(pcId, out var r)) { var h = r.transform.position + Vector3.up * .2f; var yer = h + new Vector3(-.5f, .35f, -1.1f); oyuncu.KamerayiGonder(yer, Quaternion.AngleAxis(10, Vector3.up) * Quaternion.LookRotation(h - yer), 50, sure); }
        }

        void Olay(OyunOlayi o) { ses.Olay(o); bak = 0; }

        // --- Durum eşitleme ---
        void SifirdanKur()
        {
            foreach (Transform c in dinamik) Destroy(c.gameObject);
            for (int i = 0; i < 3; i++) masalar[i] = null; kargolar.Clear(); raftakiler.Clear(); rafParcalari.Clear(); rafImza = ""; musteriler.Clear(); uzunKoliler.Clear();
            Tezgah.SifirdanKur(); oyuncu.Yerlestir(Y.OyuncuBaslangic, 0, 8); Esitle(true); isik.ProbYenile();
        }

        void Update()
        {
            float hedef = 0; foreach (var m in MusteriGorunumu.Hepsi) { var p = m.transform.position; if (Mathf.Abs(p.x - 2.6f) < .8f && p.z < -1.95f && m.Durum == MusteriGorunumu.Hal.Yuruyor) hedef = 1; }
            if (hedef > 0 && kapiAci <= 0) Ses.Cal("kapi", Y.KapiIci + Vector3.up, .5f);
            kapiAci = Mathf.MoveTowards(kapiAci, hedef, Time.deltaTime * 2.4f); if (kapi != null) kapi.localRotation = Quaternion.AngleAxis(95 * Yardim.Yumusak(kapiAci), Vector3.up) * kapiIlk;
            if (y.Oyun == null) return;
            OraniIzle();
            if (salter != null) salter.localRotation = Quaternion.Slerp(salter.localRotation, salterIlk * Quaternion.Euler(y.Oyun.D.sigortaAtik ? 110 : 0, 0, 0), Time.deltaTime * 12);
            foreach (var i in sobaIsik) i.m.SetColor("_EmissionColor", y.Oyun.D.sigortaAtik ? Color.black : i.renk);   // elektrikli soba
            foreach (var m in tabelaIsik) m.SetColor("_EmissionColor", y.Oyun.D.dukkanAcik && !y.Oyun.D.sigortaAtik ? new Color(2.4f, 1.3f, .5f) : Color.black);
            if ((bak -= Time.deltaTime) <= 0) { bak = .25f; Esitle(); }
        }

        void Esitle(bool aninda = false) { MasalariEsitle(); PaketEsitle(); KargoEsitle(); RafEsitle(); MusterileriEsitle(aninda); EkranlariEsitle(); }

        /// Depodaki masa seti, kurulacağı boş yerde paketli bekler: bantlı uzun yassı koli, bağlı ayaklar, üstüne yatırılmış sandalye.
        readonly GameObject[] paketler = new GameObject[3];
        void PaketEsitle()
        {
            int kalan = y.Oyun.Depo(ParcaTuru.MasaSeti).Count;
            for (int i = 0; i < 3; i++)
            {
                bool olsun = i >= y.Oyun.D.masalar.Count && kalan-- > 0; if (olsun == (paketler[i] != null)) continue;
                if (!olsun) { Destroy(paketler[i]); paketler[i] = null; continue; }
                var g = paketler[i] = new GameObject("MasaPaketi" + (i + 1)); g.transform.SetParent(bosYerler[i].transform, false); YassiKoli(g.transform);
                var s = Modeller.Olustur("sandalye", new Vector3(.5f, .95f, .5f), new Color(.17f, .17f, .2f), g.transform); s.transform.localRotation = Quaternion.Euler(0, 0, 90) * Quaternion.Euler(0, 90, 0);
                var b = Yardim.YerelSinir(g.transform, s.transform); s.transform.localPosition = new Vector3(-b.center.x, .125f - b.min.y, .03f - b.center.z);
                var c = g.AddComponent<BoxCollider>(); c.size = new Vector3(1.2f, .5f, .62f); c.center = new Vector3(0, .25f, 0);
            }
        }
        /// Masa tablasının kolisi: 1,2 x 0,6 m, 12 cm kalın; iki plastik çember, üstte masa resmi, yanda bağlı iki ayak.
        static void YassiKoli(Transform ata)
        {
            Color karton = new Color(.66f, .47f, .29f), bant = new Color(.86f, .74f, .52f), cember = new Color(.06f, .06f, .07f), murekkep = new Color(.20f, .12f, .07f), demir = new Color(.12f, .12f, .13f);
            Yardim.Kutu("Koli", ata, new Vector3(0, .06f, 0), new Vector3(1.2f, .115f, .54f), karton); Yardim.Kutu("KoliBandi", ata, new Vector3(0, .06f, 0), new Vector3(1.203f, .118f, .06f), bant);
            foreach (float x in new[] { -.4f, .4f }) Yardim.Kutu("Cember", ata, new Vector3(x, .06f, 0), new Vector3(.022f, .121f, .546f), cember);
            // Ön yüzde masa simgesi ve yukarı oku
            Yardim.Kutu("Simge", ata, new Vector3(0, .082f, .2705f), new Vector3(.20f, .012f, .002f), murekkep); foreach (float x in new[] { -.085f, .085f }) Yardim.Kutu("Simge", ata, new Vector3(x, .052f, .2705f), new Vector3(.012f, .05f, .002f), murekkep);
            foreach (float z in new[] { .30f, .345f }) Yardim.Kutu("Ayak", ata, new Vector3(0, .02f, z), new Vector3(.72f, .04f, .04f), demir); foreach (float x in new[] { -.25f, .25f }) Yardim.Kutu("AyakBagi", ata, new Vector3(x, .021f, .3225f), new Vector3(.03f, .046f, .09f), bant);
        }

        void MasalariEsitle()
        {
            var o = y.Oyun;
            for (int i = 0; i < 3; i++)
            {
                var k = i < o.D.masalar.Count ? o.D.masalar[i] : null; bosYerler[i].SetActive(k == null);
                if (k == null) { if (masalar[i] != null) { Destroy(masalar[i].kok.gameObject); masalar[i] = null; } continue; }
                var m = masalar[i];
                if (m == null)
                {
                    m = masalar[i] = new MasaGorunumu { masaId = k.id }; m.kok = new GameObject("Masa" + (i + 1)).transform; m.kok.SetParent(dinamik, false); m.kok.SetPositionAndRotation(Y.Masalar[i].konum, Y.Masalar[i].Donus);
                    var g = Modeller.Olustur("masa", new Vector3(1.2f, .75f, .65f), new Color(.38f, .27f, .19f), m.kok); m.ustY = UstYukseklik(g.transform, .75f); Yardim.KutuCarpan(g);
                    int no = i; Etkilesimli.Kur(g, () => { var pc = MasaPc(no); return pc != null ? pc.ad == "" ? "PC'ye bak" : pc.ad + ": bak" : "Masa " + (no + 1) + " (PC yok: tezgâhta toplayıp buraya taşı)"; }, () => { var pc = MasaPc(no); if (pc != null) y.ModaGec(OyunModu.PcInceleme, pc.id); else y.Mesaj("Bu masada PC yok. Tezgâhta topla, sonra buraya taşı."); });
                    var s = Modeller.Olustur("sandalye", new Vector3(.5f, .95f, .5f), new Color(.17f, .17f, .2f), m.kok); s.name = "Sandalye" + (i + 1); s.transform.SetPositionAndRotation(Y.SandalyeYeri(i) - Quaternion.Euler(0, BinisAcisi(i), 0) * Vector3.forward * Y.SandalyeGeri, Quaternion.Euler(0, BinisAcisi(i), 0)); Yardim.KutuCarpan(s); m.sandalye = s.transform; AyniIs(s, g);
                }
                if (m.ekranId != k.ekranId)
                {
                    m.ekranId = k.ekranId; if (m.ekran) Destroy(m.ekran); m.ekran = null; m.yuzey = null; var p = o.ParcaBul(k.ekranId);
                    if (p != null && (m.ekran = Yardim.ParcaOlustur(p, m.kok)) != null) { m.ekran.transform.localPosition = new Vector3(.10f, m.ustY, -.14f); m.yuzey = EkranYuzeyi.Kur(m.ekran.transform, i * 7 + 2); isikBak = true; }
                }
                if (m.klavyeId != k.klavyeId)
                {
                    m.klavyeId = k.klavyeId; if (m.klavye) Destroy(m.klavye); m.klavye = null; var p = o.ParcaBul(k.klavyeId);
                    if (p != null && (m.klavye = Yardim.ParcaOlustur(p, m.kok)) != null) { m.klavye.transform.localPosition = new Vector3(.10f, m.ustY, .17f); isikBak = true; }
                }
                if (m.pcId != k.pcId)
                {
                    m.pcId = k.pcId; if (m.pc) Destroy(m.pc.gameObject); m.pc = null;
                    if (k.pcId != 0) { m.pc = PcGorunumu.Kur(k.pcId, m.kok, false); m.pc.transform.localPosition = new Vector3(-.44f, m.ustY, -.03f); }
                }
            }
        }
        /// Boş sandalye koridora yarım dönük durur; müşteri önünden oturur.
        static float BinisAcisi(int masa) => Y.Masalar[masa].aci + (masa == 2 ? -50 : masa == 0 ? 55 : -55);
        Bilgisayar MasaPc(int i) => y.Oyun == null || i >= y.Oyun.D.masalar.Count ? null : y.Oyun.PcBul(y.Oyun.D.masalar[i].pcId);

        readonly Dictionary<int, GameObject> uzunKoliler = new Dictionary<int, GameObject>();
        void KargoEsitle()
        {
            var o = y.Oyun; int n = 0;
            foreach (var s in o.D.siparisler)
            {
                if (s.durum != SiparisDurumu.Kapida) continue; n++; if (kargolar.ContainsKey(s.id)) continue;
                int id = s.id; var g = Modeller.Olustur("kargo_kutu", new Vector3(.45f, .35f, .35f), new Color(.65f, .48f, .3f), dinamik); g.name = "Kargo_" + id; g.transform.SetPositionAndRotation(Y.Kargo(n - 1), Quaternion.Euler(0, 8 * (id % 3 - 1), 0));
                Yardim.KutuCarpan(g, .02f); kargolar[id] = g; Etkilesimli.Kur(g, () => "Kargoyu aç", () => KargoAc(id));
                // Masa seti siparişi: duvara dayalı uzun yassı koli de gelir
                if (s.modelIdler.Exists(x => Katalog.Bul(x)?.tur == ParcaTuru.MasaSeti)) { var k = new GameObject("UzunKoli_" + id).transform; k.SetParent(dinamik, false); k.SetPositionAndRotation(new Vector3(3.90f, .28f, -2.32f), Quaternion.Euler(0, 90, 0) * Quaternion.Euler(-83, 0, 0)); YassiKoli(k); uzunKoliler[id] = k.gameObject; }
            }
        }
        void KargoAc(int id)
        {
            if (!y.Dene(y.Oyun.KargoAc(id)) || !kargolar.TryGetValue(id, out var g)) return; Destroy(g.GetComponent<Etkilesimli>()); StartCoroutine(KutuAc(id, g)); if (uzunKoliler.Remove(id, out var u)) Destroy(u); Tezgah.Esitle();
        }
        System.Collections.IEnumerator KutuAc(int id, GameObject g)
        {
            Ses.Cal("karton", g.transform.position, .8f); var kanat = new List<(Transform t, Quaternion ilk, Vector3 eksen)>();
            for (int i = 1; i <= 4; i++)
            {
                var t = Yardim.Bul(g.transform, "Kanat" + i); if (t == null) continue; var d = g.transform.InverseTransformPoint(t.position); d.y = 0; d = Mathf.Abs(d.x) > Mathf.Abs(d.z) ? new Vector3(Mathf.Sign(d.x), 0, 0) : new Vector3(0, 0, Mathf.Sign(d.z));
                kanat.Add((t, t.rotation, g.transform.TransformDirection(Vector3.Cross(-d, Vector3.up))));
            }
            for (float s = 0; s < 1; s += Time.deltaTime / .7f) { for (int i = 0; i < kanat.Count; i++) { float a = Yardim.Yumusak(s * 1.5f - (i > 1 ? .4f : 0)); kanat[i].t.rotation = Quaternion.AngleAxis(-215 * a, kanat[i].eksen) * kanat[i].ilk; } yield return null; }
            y.Mesaj("Parçalar depoya, tezgâhın üstüne kondu."); yield return new WaitForSeconds(1.1f);
            for (float s = 0; s < 1; s += Time.deltaTime / .3f) { g.transform.localScale = Vector3.one * (1 - Yardim.Yumusak(s)); yield return null; }
            kargolar.Remove(id); Destroy(g); int n = 0; foreach (var k in kargolar.Values) k.transform.position = Y.Kargo(n++);
        }

        /// Rafta: bekleyen PC'ler altta, ekran ve klavyeler ortada, masa seti kurulacağı yerde (PaketEsitle).
        void RafEsitle()
        {
            var o = y.Oyun; var im = new System.Text.StringBuilder(); foreach (var p in o.D.pcler) if (p.yer == PcYeri.Raf) im.Append(p.id).Append(','); im.Append('|');
            foreach (var p in o.D.parcalar) if (p.yer == ParcaYeri.Depo && (int)Tur(p) >= 8) im.Append(p.id).Append(',');
            if (im.ToString() == rafImza) return; rafImza = im.ToString();
            foreach (var p in raftakiler.Values) Destroy(p.gameObject); raftakiler.Clear(); foreach (var g in rafParcalari) Destroy(g); rafParcalari.Clear();
            int n = 0; foreach (var p in o.D.pcler) if (p.yer == PcYeri.Raf && n < 4)
            {
                var g = PcGorunumu.Kur(p.id, dinamik, false); g.transform.SetPositionAndRotation(raf.TransformPoint(new Vector3(.42f - n * .28f, RafKat(0), 0)), raf.rotation); int id = p.id; Yardim.KutuCarpan(g.gameObject); Etkilesimli.Kur(g.gameObject, () => "Raftaki PC'ye bak", () => y.ModaGec(OyunModu.PcInceleme, id)); raftakiler[p.id] = g; n++;
            }
            int e = 0, k = 0;
            foreach (var p in o.D.parcalar)
            {
                if (p.yer != ParcaYeri.Depo) continue; var t = Tur(p); Vector3 yer;
                if (t == ParcaTuru.Ekran && e < 2) yer = new Vector3(.3f - .6f * e++, RafKat(1), -.02f); else if (t == ParcaTuru.KlavyeFare && k < 4) yer = new Vector3(.29f - .58f * (k % 2), RafKat(2) + .04f * (k++ / 2), 0); else continue;   // masa seti kurulacağı yerde paketli durur
                var g = Yardim.ParcaOlustur(p, dinamik); if (g == null) continue; g.transform.SetPositionAndRotation(raf.TransformPoint(yer), raf.rotation); rafParcalari.Add(g);
            }
        }
        static ParcaTuru Tur(Parca p) => Katalog.Bul(p.modelId)?.tur ?? ParcaTuru.Kasa;
        /// Raf katlarının yüksekliği.
        static float RafKat(int i) => new[] { .12f, .58f, 1.04f, 1.50f }[i];

        bool isikKesik, isikBak;
        void EkranlariEsitle()
        {
            var o = y.Oyun; bool kesik = o.D.sigortaAtik;
            if (kesik != isikKesik || isikBak)
            {
                // Elektrik gidince ekran, klavye ve kişisel PC'nin güç ışıkları da söner (kasalarınkini PcGorunumu yönetir)
                isikKesik = kesik; isikBak = false; Yardim.IsikYak(kisiselMasa.gameObject, !kesik);
                foreach (var m in masalar) { if (m?.ekran != null) Yardim.IsikYak(m.ekran, !kesik); if (m?.klavye != null) Yardim.IsikYak(m.klavye, !kesik); }
            }
            var eg = o.D.yz.egitim; float il = eg.gerekenKS > 0 ? eg.yapilanKS / eg.gerekenKS : 0;
            kisiselEkran.Ayarla(kesik ? EkranYuzeyi.Kip.Kapali : eg.aktif && !eg.durduruldu ? EkranYuzeyi.Kip.Egitim : EkranYuzeyi.Kip.Masaustu, il);
            foreach (var m in masalar)
            {
                int tur = 0; if (m?.yuzey == null) continue; var pc = o.PcBul(m.pcId); var kip = EkranYuzeyi.Kip.Kapali;
                if (pc != null && !kesik && pc.sistemKurulu)
                {
                    var k = o.D.masalar.Find(x => x.id == m.masaId); var mus = k != null ? o.MusteriBul(k.musteriId) : null;
                    kip = pc.ariza != ArizaTuru.Yok ? EkranYuzeyi.Kip.Ariza : pc.gunduzEgitimde ? EkranYuzeyi.Kip.Egitim : mus != null && mus.durum == MusteriDurumu.Oturuyor ? EkranYuzeyi.Kip.Oyun : EkranYuzeyi.Kip.Masaustu;
                    if (kip == EkranYuzeyi.Kip.Oyun) { tur = EkranOyunu(mus.tip); if (musteriler.TryGetValue(mus.id, out var mg) && !mg.EkranBasinda) kip = EkranYuzeyi.Kip.Masaustu; }
                }
                m.yuzey.Ayarla(kip, il, tur);
            }
        }
        /// Ekran.shader'daki hayalî oyunlar: 0 koşu, 1 araba yarışı, 2 kuş bakışı arena, 3 okey.
        static int EkranOyunu(MusteriTipi t) => t switch { MusteriTipi.Mudavim => 1, MusteriTipi.Rekabetci => 2, MusteriTipi.Yayinci => 2, MusteriTipi.Emekli => 3, _ => 0 };

        void MusterileriEsitle(bool aninda)
        {
            var o = y.Oyun;
            foreach (var m in o.D.musteriler)
            {
                if (m.durum == MusteriDurumu.Cikiyor) continue; int masa = m.durum == MusteriDurumu.Oturuyor ? o.D.masalar.FindIndex(x => x.id == m.masaId) : -1;
                if (!musteriler.TryGetValue(m.id, out var g))
                {
                    g = MusteriGorunumu.Kur(m, dinamik); g.name = "Musteri_" + m.id; musteriler[m.id] = g; int id = m.id;
                    Etkilesimli.Kur(g.gameObject, () => { var k = y.Oyun?.MusteriBul(id); if (k == null) return ""; if (k.durum == MusteriDurumu.Kapida) return k.ad + " ile konuş"; var pc = MusteriPc(k); return pc != null ? pc.ad + ": bak" : ""; },
                        () => { var k = y.Oyun?.MusteriBul(id); if (k == null) return; var pc = MusteriPc(k); if (k.durum == MusteriDurumu.Kapida) y.ModaGec(OyunModu.MusteriKonusma, 0, id); else if (pc != null) y.ModaGec(OyunModu.PcInceleme, pc.id); });
                    // Grup aynı anda gelir: dışarıda üst üste değil, arka arkaya dizilsinler
                    float z = Y.KapiDisi.z; foreach (var d in musteriler.Values) if (d != g && d.transform.position.z < Y.KapiDisi.z + .8f) z = Mathf.Min(z, d.transform.position.z - .8f);
                    g.Isinla(aninda ? Y.KapiIci : new Vector3(Y.KapiDisi.x, 0, z), Quaternion.identity);
                }
                if (masa >= 0 && masa < 3 && masalar[masa] != null) { if (g.MasaSira != masa) { g.BeklemeSira = -1; g.Otur(masa, masalar[masa].sandalye, BinisAcisi(masa), aninda); } }
                else if (g.BeklemeSira < 0 && g.MasaSira < 0)
                {
                    int s = 0; while (s < Y.Bekleme.Length - 1 && Dolu(s)) s++; g.BeklemeSira = s;
                    var b = Y.Bekleme[s]; if (aninda) g.Isinla(b.konum, b.Donus); else g.Git(b.konum.x < 1.4f ? new[] { Y.KapiIci, new Vector3(2.15f, 0, Y.BeklemeYolu), new Vector3(b.konum.x + .2f, 0, Y.BeklemeYolu), b.konum } : b.konum.z > -1 ? new[] { Y.KapiIci, Y.BeklemeDonus, b.konum } : new[] { Y.KapiIci, b.konum }, b.Donus);
                }
            }
            List<int> giden = null;
            foreach (var kv in musteriler) { var k = o.MusteriBul(kv.Key); if (k == null || k.durum == MusteriDurumu.Cikiyor) (giden ??= new List<int>()).Add(kv.Key); }
            if (giden != null) foreach (var id in giden) { var g = musteriler[id]; musteriler.Remove(id); g.Cik(() => Destroy(g.gameObject)); }
        }
        bool Dolu(int s) { foreach (var g in musteriler.Values) if (g.BeklemeSira == s) return true; return false; }
    }
}
