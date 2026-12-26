using System.Collections;
using System.Collections.Generic;
using Kafe.Motor;
using Kafe.Ortak;
using UnityEngine;
using UnityEngine.InputSystem;

namespace Kafe.Dunya
{
    /// Tezgâhtaki PC toplama. Her parça türünün tezgâhta sabit bir yeri vardır; aynı türden birkaç parça varsa tekerlek ya da oklar çevirir.
    /// Yerel eksen: +Z oyuncuya bakar, -X oyuncunun sağıdır, y=0 tezgâh yüzeyi.
    public sealed class ToplamaTezgahi : MonoBehaviour
    {
        sealed class Goz
        {
            public ParcaTuru tur; public Vector3 yer; public Vector2 alan; public Transform kok; public GameObject parca; public int parcaId, dizin, adet;
            public Material mat; public TextMesh yazi; public GameObject sol, sag; public Vector3 evYer; public Quaternion evYon;
        }
        readonly Goz[] gozler = new Goz[8]; PcGorunumu pc; Transform pcYeri; OyunYonetici y;
        // Eldeki parça
        Goz tutulan; GameObject eldeki; bool suruklendi; Vector2 basim; float sonTik; Goz sonTikGoz;
        GameObject hayalet; Material hayaletMat; int hayaletGoz = -1; Sonuc uyum;
        // PC'yi çevirme
        float cevir, cevirHedef; bool sagBasili, sagSurukledi; Vector2 sagBasim; Vector3 titreme;
        ParticleSystem toz; bool mesgul; float bak;
        static readonly Vector3 PcYerel = new Vector3(-.36f, .004f, .02f);

        public PcGorunumu Pc => pc;
        public bool Mesgul => mesgul;

        public void Kur(Transform tezgah, float ustY)
        {
            y = OyunYonetici.Ben; transform.SetPositionAndRotation(new Vector3(tezgah.position.x, ustY, tezgah.position.z), tezgah.rotation);
            pcYeri = new GameObject("TezgahPcYeri").transform; pcYeri.SetParent(transform, false); pcYeri.localPosition = PcYerel;
            var paspas = Yardim.Kutu("Paspas", transform, new Vector3(PcYerel.x, .002f, PcYerel.z), new Vector3(.56f, .004f, .5f), new Color(.09f, .16f, .17f));
            paspas.GetComponent<Renderer>().material.SetFloat("_Smoothness", .15f);
            var yerler = new (ParcaTuru t, float x, float z, float gx, float gz)[]
            {
                (ParcaTuru.Kasa, .755f, .0f, .25f, .56f), (ParcaTuru.Anakart, .475f, -.13f, .27f, .27f), (ParcaTuru.GucKaynagi, .235f, -.13f, .2f, .27f), (ParcaTuru.Disk, .025f, -.13f, .2f, .27f),
                (ParcaTuru.Islemci, .555f, .165f, .115f, .25f), (ParcaTuru.Bellek, .444f, .165f, .1f, .25f), (ParcaTuru.Sogutucu, .325f, .165f, .13f, .25f), (ParcaTuru.EkranKarti, .0925f, .165f, .33f, .25f)
            };
            foreach (var g in yerler)
            {
                var z = new Goz { tur = g.t, yer = new Vector3(g.x, 0, g.z), alan = new Vector2(g.gx, g.gz) }; gozler[(int)g.t] = z;
                z.kok = new GameObject("Goz_" + g.t).transform; z.kok.SetParent(transform, false); z.kok.localPosition = z.yer; z.kok.gameObject.layer = Yardim.TiklamaKatmani;
                var c = z.kok.gameObject.AddComponent<BoxCollider>(); c.isTrigger = true; c.size = new Vector3(g.gx, .012f, g.gz); c.center = new Vector3(0, .006f, 0);   // yassı: arkadaki gözün önünü kapatmasın
                var k = Yardim.Kutu("Altlik", z.kok, new Vector3(0, .0015f, 0), new Vector3(g.gx - .012f, .003f, g.gz - .012f), new Color(.16f, .15f, .14f)); z.mat = k.GetComponent<Renderer>().sharedMaterial;
                z.mat.EnableKeyword("_EMISSION"); z.yazi = Yazi("Yazi", z.kok, new Vector3(0, .006f, g.gz / 2 - .022f), .0044f);
                if (g.t == ParcaTuru.Kasa) z.yazi.transform.localPosition = new Vector3(0, .006f, g.gz / 2 - .018f);
                z.sol = Ok(z, "‹", 1); z.sag = Ok(z, "›", -1);
            }
            hayaletMat = new Material(Yardim.Malzeme("Hayalet")); TozKur(); Goster(false);
        }

        TextMesh Yazi(string ad, Transform ata, Vector3 yer, float boy)
        {
            var g = new GameObject(ad); g.transform.SetParent(ata, false); g.transform.localPosition = yer; g.transform.localRotation = Quaternion.Euler(50, 180, 0);
            var t = g.AddComponent<TextMesh>(); t.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf"); t.fontSize = 48; t.characterSize = boy; t.anchor = TextAnchor.MiddleCenter; t.color = new Color(.95f, .9f, .8f);
            g.GetComponent<MeshRenderer>().sharedMaterial = t.font.material; return t;
        }

        GameObject Ok(Goz z, string yazi, int yon)
        {
            var t = Yazi(yon > 0 ? "OncekiOk" : "SonrakiOk", z.kok, new Vector3(yon * (z.alan.x / 2 - .02f), z.tur == ParcaTuru.Kasa ? .5f : .055f, 0), .011f); t.text = yazi; t.color = new Color(1, .75f, .35f);
            var c = t.gameObject.AddComponent<BoxCollider>(); c.isTrigger = true; c.size = new Vector3(.05f, .07f, .03f); t.gameObject.layer = Yardim.TiklamaKatmani; return t.gameObject;
        }

        void Goster(bool acik) { foreach (var g in gozler) { g.yazi.gameObject.SetActive(acik); g.sol.SetActive(acik && g.adet > 1); g.sag.SetActive(acik && g.adet > 1); } }

        /// Kamera noktası: tezgâhın önünde, hafif yukarıdan.
        public void KameraYeri(float oran, out Vector3 yer, out Quaternion yon, out float fov)
        {
            // Sağdaki arayüz paneli ekranın yaklaşık 0,40 x yüksekliğini kaplar; tezgâhın bütünü kalan alana sığar
            const float en = 1.86f, uzak = 1.12f; float bos = Mathf.Clamp(1 - .40f / oran, .5f, 1), tam = en / bos, orta = 1.05f - tam / 2;
            fov = Mathf.Clamp(2 * Mathf.Atan(tam / oran / 2 / uzak) * Mathf.Rad2Deg, 40, 84);
            yer = transform.TransformPoint(new Vector3(orta, .68f, .98f)); yon = Quaternion.LookRotation(transform.TransformPoint(new Vector3(orta, .10f, 0)) - yer);
        }

        public void Baslat() { cevirHedef = 0; Esitle(); Goster(true); }
        public void Bitir() { sagBasili = sagSurukledi = false; BirakGeri(); Goster(false); y.VurgulananParcaId = 0; cevirHedef = 0; }

        // --- Durum'u izle ---
        public void SifirdanKur() { if (pc != null) Destroy(pc.gameObject); pc = null; foreach (var g in gozler) { if (g.parca) Destroy(g.parca); g.parca = null; g.parcaId = 0; g.dizin = 0; } BirakGeri(); Esitle(); }

        /// Tezgâh gözünde gösterilen, takılabilecek parçalar. Tek kaynak burası.
        List<Parca> GozParcalari(ParcaTuru tur) => y.Oyun.TakilabilirParcalar(tur);

        public void Esitle()
        {
            var o = y.Oyun; if (o == null || tutulan != null) return;
            var t = o.TezgahtakiPc; int id = t?.id ?? 0;
            if ((pc != null ? pc.PcId : 0) != id) { if (pc != null) Destroy(pc.gameObject); pc = id == 0 ? null : PcGorunumu.Kur(id, pcYeri, true); if (pc) pc.transform.localRotation = Quaternion.Euler(0, -90, 0); }
            else if (pc != null) pc.Esitle();
            foreach (var g in gozler)
            {
                var l = GozParcalari(g.tur); g.adet = l.Count; g.dizin = l.Count == 0 ? 0 : (g.dizin % l.Count + l.Count) % l.Count; int yeni = l.Count == 0 ? 0 : l[g.dizin].id;
                if (g.parcaId != yeni || (yeni != 0 && g.parca == null))
                {
                    if (g.parca) Destroy(g.parca); g.parca = null; g.parcaId = yeni;
                    if (yeni != 0) { g.parca = Yardim.ParcaOlustur(l[g.dizin], g.kok); Yatir(g); }
                }
                g.yazi.text = Yardim.TurAdi(g.tur) + (g.adet > 1 ? $" {g.dizin + 1}/{g.adet}" : "");
                bool acik = y.Mod == OyunModu.Toplama; g.sol.SetActive(acik && g.adet > 1); g.sag.SetActive(acik && g.adet > 1);
            }
        }

        /// Parçayı yere yatırır ve gözün ortasına, tabanı tezgâha değecek şekilde koyar.
        static readonly Quaternion[] yatis =
        {
            Quaternion.identity, Quaternion.Euler(0, 0, 90), Quaternion.Euler(0, 0, 90), Quaternion.Euler(0, 0, 90), Quaternion.Euler(-90, 0, 0),
            Quaternion.Euler(0, 90, 0) * Quaternion.Euler(0, 0, 180), Quaternion.identity, Quaternion.identity
        };
        void Yatir(Goz g)
        {
            if (g.parca == null) return; var t = g.parca.transform; t.localPosition = Vector3.zero; t.localRotation = yatis[(int)g.tur];
            var b = Yardim.YerelSinir(g.kok, t);
            t.localPosition = new Vector3(-b.center.x, .003f - b.min.y, -.02f - b.center.z); g.evYer = t.localPosition; g.evYon = t.localRotation;
            Yardim.KutuCarpan(g.parca, .012f, true); Yardim.Katman(g.parca, Yardim.TiklamaKatmani);
        }

        // --- Komutlar (fare ve test kancası buradan geçer) ---
        public bool Tut(ParcaTuru tur)
        {
            var g = gozler[(int)tur]; if (mesgul || tutulan != null || g.parca == null) return false;
            tutulan = g; eldeki = g.parca; suruklendi = false; HayaletKur(g); return true;
        }

        void HayaletKur(Goz g)
        {
            var o = y.Oyun; uyum = g.tur == ParcaTuru.Kasa ? (pc != null ? Sonuc.Hata("Tezgâhta zaten bir PC var. Önce onu masaya ya da rafa taşı.") : Sonuc.Tamam) : pc == null ? Sonuc.Hata("Önce tezgâha bir kasa koy.") : o.UyumKontrol(pc.PcId, g.parcaId);
            if (hayalet) Destroy(hayalet); hayalet = null;
            if (g.tur != ParcaTuru.Kasa && pc == null) return;
            if (g.tur == ParcaTuru.Kasa && pc != null) return;
            hayalet = Yardim.ParcaOlustur(o.ParcaBul(g.parcaId), g.tur == ParcaTuru.Kasa ? pcYeri : pc.transform); hayalet.name = "Hayalet";
            foreach (var r in hayalet.GetComponentsInChildren<Renderer>()) { var ms = new Material[r.sharedMaterials.Length]; for (int i = 0; i < ms.Length; i++) ms[i] = hayaletMat; r.sharedMaterials = ms; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; }
            HedefPoz(g, out var p, out var q, 0); hayalet.transform.SetPositionAndRotation(p, q);
        }

        void HedefPoz(Goz g, out Vector3 p, out Quaternion q, float disari)
        {
            if (g.tur == ParcaTuru.Kasa) { p = pcYeri.position + Vector3.up * disari; q = pcYeri.rotation * Quaternion.Euler(0, -90, 0); return; }
            p = pc.transform.TransformPoint(pc.YuvaYerel(g.tur) + Vector3.right * disari); q = pc.transform.rotation;
        }

        /// Eldeki parçayı yuvaya bırakmayı dener; olmazsa nedeni söylenir ve parça yerine döner.
        public bool Yerlestir()
        {
            var g = tutulan; if (g == null) return false; var o = y.Oyun; var poz = (eldeki.transform.position, eldeki.transform.rotation);
            Sonuc s = uyum.ok ? g.tur == ParcaTuru.Kasa ? o.YeniPcBaslat(g.parcaId) : o.ParcaTak(pc.PcId, g.parcaId) : uyum;
            if (!s.ok) { y.Mesaj(s.neden, true); Ses.Cal("red", poz.position, .45f); BirakGeri(); return false; }
            HayaletSil(); tutulan = null; eldeki = null; g.parca.SetActive(false); Destroy(g.parca); g.parca = null; g.parcaId = 0; Esitle();
            var yeni = pc != null ? pc.Parcalar[(int)g.tur] : null; if (yeni != null) StartCoroutine(Otur(yeni.transform, poz.position, poz.rotation, g.tur));
            return true;
        }

        IEnumerator Otur(Transform t, Vector3 p0, Quaternion q0, ParcaTuru tur)
        {
            mesgul = true; var y1 = t.localPosition; var r1 = t.localRotation; Vector3 onde = tur == ParcaTuru.Kasa ? y1 + Vector3.up * .06f : y1 + Vector3.right * .075f; var ata = t.parent;
            float mes = Vector3.Distance(p0, ata.TransformPoint(onde)); float sure = Mathf.Clamp(mes * .45f, .05f, .28f);
            for (float s = 0; s < 1 && t; s += Time.deltaTime / sure) { float k = Yardim.Yumusak(s); t.SetPositionAndRotation(Vector3.Lerp(p0, ata.TransformPoint(onde), k), Quaternion.Slerp(q0, ata.rotation * r1, k)); yield return null; }
            for (float s = 0; s < 1 && t; s += Time.deltaTime / .11f) { t.localRotation = r1; t.localPosition = Vector3.Lerp(onde, y1, s * s); yield return null; }
            if (t) { t.localPosition = y1; t.localRotation = r1; Ses.Cal(tur == ParcaTuru.Kasa ? "vur" : "tik", t.position, tur == ParcaTuru.Kasa ? .35f : .75f); toz.transform.position = t.position; toz.Emit(tur == ParcaTuru.Kasa ? 22 : 12); }
            mesgul = false;
            for (float s = 0; s < 1; s += Time.deltaTime / .22f) { titreme = new Vector3(0, 0, Mathf.Sin(s * 26) * (1 - s) * .9f); yield return null; }
            titreme = Vector3.zero;
        }

        /// Çift tık: parça kendisi gider.
        public bool OtomatikTak(ParcaTuru tur) => Tut(tur) && Yerlestir();

        public bool Sok(ParcaTuru tur)
        {
            if (pc == null || mesgul || tutulan != null || tur == ParcaTuru.Kasa) return false;
            var es = pc.Parcalar[(int)tur]; if (es == null) return false; var p = es.transform.position; var q = es.transform.rotation; int id = y.Oyun.PcBul(pc.PcId).parcaIdler[(int)tur];
            if (!y.Dene(y.Oyun.ParcaCikar(pc.PcId, tur))) { Ses.Cal("red", p, .4f); return false; }
            var g = gozler[(int)tur]; int d = GozParcalari(tur).FindIndex(x => x.id == id); if (d >= 0) g.dizin = d; Esitle(); Ses.Cal("sok", p, .6f);
            if (g.parca != null) StartCoroutine(Don(g, g.parca, p, q)); return true;
        }

        IEnumerator Don(Goz g, GameObject n, Vector3 p0, Quaternion q0)
        {
            for (float s = 0; s < 1 && n; s += Time.deltaTime / .26f)
            {
                float k = Yardim.Yumusak(s); n.transform.SetPositionAndRotation(Vector3.Lerp(p0, g.kok.TransformPoint(g.evYer), k) + Vector3.up * Mathf.Sin(k * Mathf.PI) * .08f, Quaternion.Slerp(q0, g.kok.rotation * g.evYon, k)); yield return null;
            }
            if (n) { n.transform.localPosition = g.evYer; n.transform.localRotation = g.evYon; }
        }

        public void BirakGeri()
        {
            HayaletSil(); if (tutulan == null) return; var g = tutulan; tutulan = null; var e = eldeki; eldeki = null;
            if (e != null) StartCoroutine(Don(g, e, e.transform.position, e.transform.rotation));
        }
        void HayaletSil() { if (hayalet) Destroy(hayalet); hayalet = null; }

        public void Cevir(ParcaTuru tur, int yon) { var g = gozler[(int)tur]; if (g.adet < 2) return; g.dizin += yon; Ses.Cal("al", g.kok.position, .3f); Esitle(); }

        // --- Fare ---
        void Update()
        {
            if (y == null || y.Oyun == null) return;
            if ((bak -= Time.deltaTime) <= 0) { bak = .25f; if (!mesgul) Esitle(); }
            cevir = Mathf.Lerp(cevir, cevirHedef, 1 - Mathf.Exp(-12 * Time.deltaTime)); pcYeri.localRotation = Quaternion.Euler(titreme) * Quaternion.Euler(0, cevir, 0);
            float nab = .5f + .5f * Mathf.Sin(Time.time * 6);
            hayaletMat.SetColor("_BaseColor", uyum.ok ? new Color(.25f, 1f, .65f, .28f + .22f * nab) : new Color(1f, .25f, .2f, .25f + .2f * nab));
            bool mod = y.Mod == OyunModu.Toplama;
            foreach (var g in gozler) g.mat.SetColor("_EmissionColor", mod && g.parca != null && Siradaki(g.tur) ? new Color(.05f, .22f, .15f) * (.6f + .4f * nab) : Color.black);
            if (mod) FareIsle();
        }

        bool Siradaki(ParcaTuru t)
        {
            if (t == ParcaTuru.Kasa) return pc == null; if (pc == null || pc.Parcalar[(int)t] != null) return false;
            if (t == ParcaTuru.Islemci || t == ParcaTuru.Bellek || t == ParcaTuru.EkranKarti) return pc.Parcalar[1] != null;
            return t != ParcaTuru.Sogutucu || pc.Parcalar[2] != null;
        }

        /// Fare PC'nin üstünde mi: kasanın ekran sınırı, biraz payla. Hedef kocaman, piksel avı yok.
        bool PcUstunde(Vector2 fare)
        {
            var kam = Oyuncu.Ben.kamera; Vector2 a = Vector2.one * 9999, b = -a; var c = pcYeri.position + Vector3.up * .23f;
            for (int i = 0; i < 8; i++) { Vector2 p = kam.WorldToScreenPoint(c + pcYeri.rotation * new Vector3(((i & 1) * 2 - 1) * .235f, ((i >> 1 & 1) * 2 - 1) * .24f, ((i >> 2 & 1) * 2 - 1) * .11f)); a = Vector2.Min(a, p); b = Vector2.Max(b, p); }
            float pay = Screen.height * .05f; return fare.x > a.x - pay && fare.x < b.x + pay && fare.y > a.y - pay && fare.y < b.y + pay;
        }

        void FareIsle()
        {
            var m = Mouse.current; if (m == null || !Oyuncu.Ben.KameraYerinde) return; var fare = m.position.ReadValue(); var kam = Oyuncu.Ben.kamera; var isin = kam.ScreenPointToRay(fare);
            if (tutulan != null)
            {
                if ((fare - basim).magnitude > Screen.height * .008f) suruklendi = true;
                if (suruklendi) { Tasi(isin, fare); y.VurgulananParcaId = tutulan.parcaId; }
                if (!m.leftButton.isPressed)
                {
                    if (suruklendi && PcUstunde(fare)) Yerlestir();
                    else if (!suruklendi && sonTikGoz == tutulan && Time.unscaledTime - sonTik < .4f) { sonTikGoz = null; Yerlestir(); }
                    else { if (!suruklendi) { sonTikGoz = tutulan; sonTik = Time.unscaledTime; } BirakGeri(); }
                }
                return;
            }
            Goz g = null; int takili = 0; float enYakin = 99; GameObject ok = null;
            if (!y.FareArayuzde && Physics.Raycast(isin, out var v, 4, 1 << Yardim.TiklamaKatmani, QueryTriggerInteraction.Collide))
            {
                if (v.collider.name.EndsWith("Ok")) ok = v.collider.gameObject;
                foreach (var z in gozler) if (v.collider.transform.IsChildOf(z.kok)) g = z;
                // Anakartın kutusu üstündekileri de sarar: başka parça da ışının altındaysa o seçilir
                if (g == null && pc != null) foreach (var h in Physics.RaycastAll(isin, 4, 1 << Yardim.TiklamaKatmani, QueryTriggerInteraction.Collide))
                    for (int i = 1; i < 8; i++) if (pc.Parcalar[i] != null && h.collider.transform.IsChildOf(pc.Parcalar[i].transform) && (takili == 0 || takili == 1 || i != 1 && h.distance < enYakin)) { takili = i; enYakin = h.distance; }
            }
            y.VurgulananParcaId = g != null ? g.parcaId : takili > 0 ? y.Oyun.PcBul(pc.PcId)?.parcaIdler[takili] ?? 0 : 0;
            y.IpucuMetni = g != null && g.parca != null ? "Sürükle ya da çift tıkla: tak" + (g.adet > 1 ? "   Tekerlek: diğerleri" : "") : takili > 0 ? "Sağ tık: sök" : "";
            foreach (var z in gozler) if (z.parca != null && !mesgul) z.parca.transform.localPosition = Vector3.Lerp(z.parca.transform.localPosition, z.evYer + (z == g ? Vector3.up * .014f : Vector3.zero), 1 - Mathf.Exp(-18 * Time.deltaTime));
            float tek = m.scroll.ReadValue().y; if (g != null && Mathf.Abs(tek) > .01f) Cevir(g.tur, tek > 0 ? -1 : 1);
            if (m.leftButton.wasPressedThisFrame && !y.FareArayuzde)
            {
                if (ok != null) Cevir(g.tur, ok.name == "OncekiOk" ? -1 : 1);
                else if (g != null && Tut(g.tur)) { basim = fare; Ses.Cal("al", g.kok.position, .4f); }
            }
            if (m.rightButton.wasPressedThisFrame && !y.FareArayuzde) { sagBasili = true; sagSurukledi = false; sagBasim = fare; }
            if (sagBasili && m.rightButton.isPressed) { if ((fare - sagBasim).magnitude > Screen.height * .01f) sagSurukledi = true; if (sagSurukledi) cevirHedef = Mathf.Clamp(cevirHedef - m.delta.ReadValue().x * .25f, -60, 60); }
            if (sagBasili && !m.rightButton.isPressed) { sagBasili = false; if (!sagSurukledi && takili > 0) Sok((ParcaTuru)takili); }
        }

        /// Eldeki parça fareyi izler; PC'ye yaklaşınca yuvanın önüne yumuşakça çekilir.
        void Tasi(Ray isin, Vector2 fare)
        {
            var t = eldeki.transform; Vector3 p; Quaternion q; bool yakin = PcUstunde(fare) && (hayalet != null);
            if (yakin) HedefPoz(tutulan, out p, out q, tutulan.tur == ParcaTuru.Kasa ? .07f : .1f);
            else
            {
                var duz = new Plane(Quaternion.AngleAxis(-20, transform.right) * transform.forward, transform.TransformPoint(new Vector3(0, .12f, .12f))); p = duz.Raycast(isin, out float d) ? isin.GetPoint(d) : t.position;
                p.y = Mathf.Max(p.y, transform.position.y + .04f); q = pcYeri.rotation * Quaternion.Euler(0, -90, 0); var b = Yardim.YerelSinir(t); p -= q * b.center;
            }
            float k = 1 - Mathf.Exp(-20 * Time.deltaTime); t.SetPositionAndRotation(Vector3.Lerp(t.position, p, k), Quaternion.Slerp(t.rotation, q, k));
            y.IpucuMetni = yakin ? uyum.ok ? "Bırak: takılsın" : uyum.neden : "Kasanın üstüne getir";
        }

        void TozKur()
        {
            var g = new GameObject("Toz"); g.transform.SetParent(transform, false); toz = g.AddComponent<ParticleSystem>(); toz.Stop(); var m = toz.main; m.playOnAwake = false; m.loop = false; m.startLifetime = new ParticleSystem.MinMaxCurve(.35f, .9f);
            m.startSpeed = new ParticleSystem.MinMaxCurve(.05f, .28f); m.startSize = new ParticleSystem.MinMaxCurve(.004f, .016f); m.startColor = new Color(.9f, .85f, .75f, .35f); m.simulationSpace = ParticleSystemSimulationSpace.World; m.gravityModifier = -.01f; m.maxParticles = 80;
            var e = toz.emission; e.enabled = false; var s = toz.shape; s.shapeType = ParticleSystemShapeType.Sphere; s.radius = .04f;
            var c = toz.colorOverLifetime; c.enabled = true; var gr = new Gradient(); gr.SetKeys(new[] { new GradientColorKey(Color.white, 0), new GradientColorKey(Color.white, 1) }, new[] { new GradientAlphaKey(1, 0), new GradientAlphaKey(0, 1) }); c.color = gr;
            g.GetComponent<ParticleSystemRenderer>().sharedMaterial = Yardim.Malzeme("Toz");
        }
    }
}
