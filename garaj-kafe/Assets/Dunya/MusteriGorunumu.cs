using System.Collections.Generic;
using Kafe.Motor;
using UnityEngine;

namespace Kafe.Dunya
{
    /// Bir müşterinin bedeni: yol izler, ayakları yere basarak yürür, oturur, oynar. Bütün hareket kodla, iskelet yok.
    public sealed class MusteriGorunumu : MonoBehaviour
    {
        public enum Hal { Yuruyor, Bekliyor, Oturuyor, Oynuyor, Kalkiyor, Bitti }
        public int MusteriId; public Hal Durum { get; private set; } = Hal.Bekliyor;
        public int MasaSira { get; private set; } = -1;
        public int BeklemeSira = -1;
        /// Basan ayağın dünyadaki yeri (kayma ölçümü için).
        public Vector3 SolTaban { get; private set; }
        public bool SolBasiyor { get; private set; }

        struct Eklem { public Transform t; public Quaternion ilk; }
        Eklem kalca, govde, kafa, kolU1, kolA1, kolU2, kolA2, bacU1, bacA1, bacU2, bacA2;
        float uyluk, baldir, ustKol, altKol, kalcaY, bacakX, bacakIlkX, faz, adim, otur, oynat, tohum, bekle;
        readonly List<Vector3> yol = new List<Vector3>(); System.Action varinca; Transform sandalye; float sandalyeAci; Vector3 oturYeri; Quaternion hedefYon;
        const float Hiz = 1.15f, AdimBoyu = .52f;
        static readonly List<MusteriGorunumu> hepsi = new List<MusteriGorunumu>();
        public static IReadOnlyList<MusteriGorunumu> Hepsi => hepsi;

        public static MusteriGorunumu Kur(Musteri m, Transform ata)
        {
            int no = Mathf.Abs(m.gorunus) % 6 + 1;
            var g = new GameObject("Musteri_" + m.id); g.transform.SetParent(ata, false);
            var beden = Ortak.Modeller.Olustur("insan_" + no, new Vector3(.45f, 1.7f, .3f), Color.HSVToRGB(no / 6f, .4f, .6f), g.transform);
            var b = g.AddComponent<MusteriGorunumu>(); b.MusteriId = m.id; b.tohum = m.id * 1.7f; b.Eklemler(beden.transform); hepsi.Add(b);
            var c = g.AddComponent<CapsuleCollider>(); c.radius = .25f; c.height = 1.7f; c.center = new Vector3(0, .85f, 0);
            var r = g.AddComponent<Rigidbody>(); r.isKinematic = true;
            return b;
        }
        void OnDestroy() => hepsi.Remove(this);

        void Eklemler(Transform kok)
        {
            Eklem E(string ad) { var t = Yardim.Bul(kok, ad); return new Eklem { t = t, ilk = t != null ? Quaternion.Inverse(transform.rotation) * t.rotation : Quaternion.identity }; }
            kalca = E("Kalca"); govde = E("Govde"); kafa = E("Kafa"); kolU1 = E("UstKolSol"); kolA1 = E("AltKolSol"); kolU2 = E("UstKolSag"); kolA2 = E("AltKolSag");
            bacU1 = E("UstBacakSol"); bacA1 = E("AltBacakSol"); bacU2 = E("UstBacakSag"); bacA2 = E("AltBacakSag");
            if (bacU1.t == null || bacA1.t == null || kolU1.t == null || kolA1.t == null) { kalca.t = null; return; }
            var u = transform.InverseTransformPoint(bacU1.t.position); var a = transform.InverseTransformPoint(bacA1.t.position);
            uyluk = Vector3.Distance(u, a); baldir = a.y; kalcaY = u.y; bacakX = Mathf.Abs(u.x); bacakIlkX = u.x;
            var k = transform.InverseTransformPoint(kolU1.t.position); var d = transform.InverseTransformPoint(kolA1.t.position); ustKol = Vector3.Distance(k, d);
            float el = 9; foreach (var r in kolA1.t.GetComponentsInChildren<Renderer>()) el = Mathf.Min(el, transform.InverseTransformPoint(r.bounds.min).y);
            altKol = Mathf.Clamp(d.y - el - .06f, .15f, .35f);
        }

        // --- Komutlar ---
        public void Isinla(Vector3 yer, Quaternion yon) { transform.SetPositionAndRotation(yer, yon); hedefYon = yon; yol.Clear(); Durum = Hal.Bekliyor; }

        public void Git(IEnumerable<Vector3> noktalar, Quaternion sonYon, System.Action bitince = null)
        { yol.Clear(); yol.AddRange(noktalar); hedefYon = sonYon; varinca = bitince; Durum = Hal.Yuruyor; }

        /// Sandalyeye indi, masaya dönüyor ya da oynuyor: ekranda oyun görünür.
        public bool EkranBasinda => Durum == Hal.Oynuyor || Durum == Hal.Oturuyor && otur > .5f;
        // Konuşurken durur, bedeniyle oyuncuya döner, gözünü kameradan ayırmaz
        bool konusuyor; Vector3 gozHedefi; float konus;
        public Vector3 GozYeri => kafa.t != null ? kafa.t.position + Vector3.up * .155f : transform.position + Vector3.up * 1.6f;
        public void Konus(Vector3 kameraYeri) { konusuyor = true; gozHedefi = kameraYeri; }
        public void KonusmaBitti() => konusuyor = false;

        public void Bak(Vector3 yer) { if (Durum != Hal.Bekliyor) return; var f = yer - transform.position; f.y = 0; if (f.sqrMagnitude > .01f) hedefYon = Quaternion.LookRotation(f); }

        /// Sandalye koridora döner, müşteri önüne gelir, sırtını döner, oturur, birlikte masaya dönerler.
        public void Otur(int masa, Transform sandalyeT, float binis, bool aninda)
        {
            MasaSira = masa; sandalye = sandalyeT; sandalyeAci = binis; var m = Yerlesim.Masalar[masa];
            oturYeri = Yerlesim.SandalyeYeri(masa);
            if (aninda) { otur = 1; Durum = Hal.Oynuyor; oynat = 1; var d = m.Donus * Quaternion.Euler(0, 180, 0); transform.SetPositionAndRotation(oturYeri, d); sandalyeT.SetPositionAndRotation(oturYeri, d); return; }
            var onde = Quaternion.Euler(0, sandalyeAci, 0) * Vector3.forward;
            var p = transform.position; float k = Yerlesim.GirisKoridoru; float tx = Mathf.Clamp(oturYeri.x, -2.0f, 2.0f);
            var l = new List<Vector3> { new Vector3(p.x, 0, k) };
            if (Mathf.Abs(oturYeri.z - k) > .25f || Mathf.Abs(tx - p.x) > .3f) l.Add(new Vector3(tx, 0, k));
            l.Add(oturYeri + onde * .42f);
            Git(l, Quaternion.LookRotation(onde), () => { Durum = Hal.Oturuyor; Ses.Cal("kumas", transform.position, .35f); });
        }

        public void Cik(System.Action bitince)
        {
            System.Action yuru = () =>
            {
                var p = transform.position; float k = Yerlesim.CikisKoridoru; var l = new List<Vector3>();
                if (MasaSira >= 0) { if (p.x < 0) l.Add(new Vector3(-2.0f, 0, k)); l.Add(new Vector3(Yerlesim.KapiIci.x, 0, k)); }
                else if (p.x < 1.4f) { l.Add(new Vector3(p.x + .2f, 0, Yerlesim.BeklemeYolu)); l.Add(new Vector3(2.15f, 0, Yerlesim.BeklemeYolu)); }
                else if (p.z > -1) l.Add(Yerlesim.BeklemeDonus);
                l.Add(Yerlesim.KapiIci); l.Add(Yerlesim.KapiDisi); MasaSira = -1; BeklemeSira = -1;
                Git(l, Quaternion.Euler(0, 180, 0), () => { Durum = Hal.Bitti; bitince(); });
            };
            if (Durum == Hal.Oynuyor || Durum == Hal.Oturuyor) { kalkinca = yuru; Durum = Hal.Kalkiyor; Ses.Cal("kumas", transform.position, .35f); } else yuru();
        }
        System.Action kalkinca;

        // --- Beklerken: ağırlık değiştirme, etrafa ve oyuncuya bakma, saate bakma ---
        float bakAci, bakSimdi, bakHiz, bakSure, saat;
        void Bosta(float dt)
        {
            if (dt < 1e-5f) return;   // SmoothDamp sıfır sürede NaN verir
            bool bos = Durum == Hal.Bekliyor && !konusuyor; konus = Mathf.MoveTowards(konus, konusuyor ? 1 : 0, dt * 3);
            if ((bakSure -= dt) <= 0)
            {
                bakSure = Random.Range(1.8f, 5f); float s = Random.value; var oy = Oyuncu.Ben; bakAci = s < .35f ? 0 : Random.Range(-48f, 48f);
                if (oy != null && s > .5f) { var f = oy.transform.position - transform.position; f.y = 0; float a = Vector3.SignedAngle(transform.forward, f, Vector3.up); if (f.magnitude < 3.5f && Mathf.Abs(a) < 65) bakAci = a; }
            }
            bakSimdi = Mathf.SmoothDamp(bakSimdi, bos ? bakAci : 0, ref bakHiz, .28f, 260, dt);
            saat = Mathf.MoveTowards(saat, bos && Mathf.Repeat(Time.time + tohum * 3.1f, 19) < 2.6f ? 1 : 0, dt * 2.2f);
        }

        // --- Akış ---
        void Update()
        {
            float dt = Mathf.Min(Time.deltaTime, .05f); float hiz = 0;
            if (konusuyor && (Durum == Hal.Yuruyor || Durum == Hal.Bekliyor))
            {
                var f = gozHedefi - transform.position; f.y = 0; if (f.sqrMagnitude > .01f) transform.rotation = Quaternion.RotateTowards(transform.rotation, Quaternion.LookRotation(f), 260 * dt);
            }
            else switch (Durum)
            {
                case Hal.Yuruyor: hiz = Yuru(dt); break;
                case Hal.Bekliyor: transform.rotation = Quaternion.RotateTowards(transform.rotation, hedefYon, 200 * dt); break;
                case Hal.Oturuyor:
                case Hal.Kalkiyor:
                {
                    bool iniyor = Durum == Hal.Oturuyor; otur = Mathf.MoveTowards(otur, iniyor ? 1 : 0, dt / 1.9f);
                    // 0-0,5: bedeni sandalyeye indir; 0,5-1: sandalyeyle birlikte masaya dön
                    float inis = Yardim.Yumusak(otur / .5f), donus = Yardim.Yumusak((otur - .5f) / .5f);
                    var acik = Quaternion.Euler(0, sandalyeAci, 0); var masaya = Yerlesim.Masalar[MasaSira].Donus * Quaternion.Euler(0, 180, 0);
                    transform.position = Vector3.Lerp(oturYeri + acik * Vector3.forward * .42f, oturYeri, inis);
                    var y = Quaternion.Slerp(acik, masaya, donus); transform.rotation = y;
                    // Sandalye otururken öne çekilir, kalkarken geri itilir
                    if (sandalye != null) sandalye.SetPositionAndRotation(oturYeri - acik * Vector3.forward * (Yerlesim.SandalyeGeri * (1 - inis)), y);
                    if (iniyor && otur >= 1) Durum = Hal.Oynuyor;
                    if (!iniyor && otur <= 0) { hedefYon = transform.rotation; var k = kalkinca; kalkinca = null; Durum = Hal.Bekliyor; k?.Invoke(); }
                    break;
                }
            }
            adim = Mathf.MoveTowards(adim, hiz > .05f ? 1 : 0, dt * 5); oynat = Mathf.MoveTowards(oynat, Durum == Hal.Oynuyor ? 1 : 0, dt * 1.6f);
            Bosta(dt); Durus(hiz);
        }

        float Yuru(float dt)
        {
            if (yol.Count == 0) { transform.rotation = Quaternion.RotateTowards(transform.rotation, hedefYon, 260 * dt); if (Quaternion.Angle(transform.rotation, hedefYon) < 2) { var v = varinca; varinca = null; Durum = Hal.Bekliyor; v?.Invoke(); } return 0; }
            var fark = yol[0] - transform.position; fark.y = 0; float uzak = fark.magnitude;
            if (uzak < .03f) { yol.RemoveAt(0); return Hiz; }
            var yon = fark / uzak; var hedef = Quaternion.LookRotation(yon); float aci = Quaternion.Angle(transform.rotation, hedef);
            transform.rotation = Quaternion.RotateTowards(transform.rotation, hedef, 320 * dt);
            if (aci > 60) return 0;                                  // önce dön, sonra yürü
            if (OnuDolu(yon) && (bekle += dt) < 3f) return 0;
            if (!OnuDolu(yon)) bekle = 0;
            float yurunen = Mathf.Min(uzak, Hiz * dt * Mathf.Clamp01(1.2f - aci / 70)); transform.position += yon * yurunen; float once = faz; faz += yurunen / (2 * AdimBoyu);
            if ((int)(once * 2) != (int)(faz * 2)) Ses.Cal("adim" + Random.Range(0, 4), transform.position, .22f, .1f);
            return yurunen / dt;
        }

        bool OnuDolu(Vector3 yon)
        {
            // Önümde, yürüyeceğim şeridin içinde mi (yandan geçilebiliyorsa beklemeye gerek yok)
            bool Yakin(Vector3 p, float r) { var f = p - transform.position; f.y = 0; float ileri = Vector3.Dot(f, yon); return ileri > .05f && ileri < r && (f - yon * ileri).magnitude < .42f; }
            var oy = Oyuncu.Ben; if (oy != null && Yakin(oy.transform.position, .8f)) return true;
            foreach (var d in hepsi)
            {
                if (d == this || d.Durum == Hal.Bitti || d.Durum == Hal.Oynuyor) continue;
                // Aynı yöne gidenin arkasında beklenir; karşılaşan ya da kesişen iki kişiden numarası küçük olan geçer
                if (d.Durum == Hal.Yuruyor && d.yol.Count > 0 && d.MusteriId > MusteriId && Vector3.Dot(d.transform.forward, yon) < .3f) continue;
                if (Yakin(d.transform.position, .8f)) return true;
            }
            return false;
        }

        // --- Duruş: ters kinematik ile bacak ve kol ---
        /// Eklem kökünden (aşağı, ileri) hedefe iki kemik; yon=+1 diz öne, -1 dirsek geriye.
        static void Coz(float a, float b, float asagi, float ileri, float yon, out float ust, out float alt)
        {
            float d = Mathf.Clamp(Mathf.Sqrt(asagi * asagi + ileri * ileri), Mathf.Abs(a - b) + .01f, a + b - .002f);
            float f = Mathf.Atan2(ileri, asagi), al = Mathf.Acos(Mathf.Clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), ic = Mathf.Acos(Mathf.Clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
            ust = f + yon * al; alt = ust - yon * (Mathf.PI - ic);
        }
        /// ileri: öne açı (radyan), yan: gövdeden dışa, burgu: önce kemiğin kendi ekseninde dönüş, don: en son dikey eksende dönüş.
        void Dondur(Eklem e, float ileri, float yan = 0, float burgu = 0, float don = 0) => e.t.rotation = transform.rotation * Quaternion.Euler(-ileri * Mathf.Rad2Deg, don, yan) * Quaternion.AngleAxis(burgu, Vector3.up) * e.ilk;

        void Durus(float hiz)
        {
            if (kalca.t == null) return;
            float o = Yardim.Yumusak(otur / .5f), z = Time.time + tohum;
            // Yürürken kalça, basan ayağın yetişebileceği yükseklikte kalır (ters sarkaç)
            float boy = (uyluk + baldir) * .995f, basan = Mathf.Lerp(AdimBoyu / 2, -AdimBoyu / 2, Mathf.Repeat(faz * 2, 1));
            float enAlt = Mathf.Sqrt(boy * boy - AdimBoyu * AdimBoyu / 4), sarkac = Mathf.Sqrt(boy * boy - basan * basan);
            float hy = Mathf.Lerp(Mathf.Lerp(Mathf.Min(kalcaY, boy), (enAlt + sarkac) / 2, adim), .48f + .085f, o), arka = Mathf.Lerp(0, -.10f, o);
            Dondur(kalca, 0);
            float egim = .03f * adim + .45f * Mathf.Sin(Mathf.Clamp01(otur * 2) * Mathf.PI) + .10f * oynat;
            // Ağırlık bir bacaktan ötekine: kalça yana kayar, ayaklar yerinde kalır
            float dur = (1 - adim) * (1 - o), agir = Mathf.Clamp(Mathf.Sin(z * .47f) * 2.4f + Mathf.Sin(z * .19f), -1, 1) * dur, kay = .032f * agir, saatY = Yardim.Yumusak(saat) * dur; hy -= .003f * Mathf.Abs(agir);
            var bk = transform.InverseTransformPoint(bacU1.t.position); kalca.t.position += transform.TransformVector(new Vector3(bacakIlkX + kay - bk.x, hy - bk.y, arka - bk.z)); float bacakYan = -Mathf.Atan2(kay, uyluk + baldir) * Mathf.Rad2Deg;
            Dondur(govde, -egim, Mathf.Sin(z * .9f) * .6f + agir * 1.6f, 0, bakSimdi * .16f * dur);

            for (int i = 0; i < 2; i++)
            {
                float f = Mathf.Repeat(faz + i * .5f, 1), ileri, kalk;
                if (f < .5f) { ileri = Mathf.Lerp(AdimBoyu / 2, -AdimBoyu / 2, f * 2); kalk = 0; }           // basan ayak yere göre durur
                else { float s = (f - .5f) * 2; ileri = Mathf.Lerp(-AdimBoyu / 2, AdimBoyu / 2, Yardim.Yumusak(s)); kalk = Mathf.Sin(s * Mathf.PI) * .09f; }
                ileri *= adim; kalk *= adim;
                float oIleri = arka + uyluk * .97f + (i == 0 ? .03f : -.02f) + Mathf.Sin(z * 1.7f + i) * .004f * oynat; ileri = Mathf.Lerp(ileri, oIleri, o);
                Coz(uyluk, baldir, hy - kalk, ileri - arka, 1, out float ust, out float alt);
                Dondur(i == 0 ? bacU1 : bacU2, ust, (i == 0 ? -1 : 1) * 3 * o + bacakYan); Dondur(i == 0 ? bacA1 : bacA2, alt, bacakYan);
                if (i == 0) { SolBasiyor = f < .5f && adim > .99f && hiz > .5f; SolTaban = transform.TransformPoint(new Vector3(-bacakX, 0, ileri)); }
            }
            for (int i = 0; i < 2; i++)
            {
                float yan = i == 0 ? -1 : 1, sal = Mathf.Sin((faz + (i == 0 ? .5f : 0) + .25f) * 2 * Mathf.PI) * .42f * adim;
                float nefes = Mathf.Sin(z * 1.6f) * .02f; float uA = sal + nefes, aA = uA + .16f + Mathf.Max(0, sal) * .5f;
                float omuzY = transform.InverseTransformPoint((i == 0 ? kolU1 : kolU2).t.position).y;
                float titre = i == 0 ? .012f * Mathf.PerlinNoise(z * 5, 1) : .02f * (Mathf.PerlinNoise(z * 1.8f, 9) - .5f);
                Coz(ustKol, altKol, omuzY - .80f - titre, .36f + (i == 1 ? titre * 1.5f : 0), -1, out float uM, out float aM);
                float k = Mathf.Max(oynat, 0); float dizde = o * (1 - k);
                uA = Mathf.Lerp(Mathf.Lerp(uA, .45f, dizde), uM, k); aA = Mathf.Lerp(Mathf.Lerp(aA, 1.15f, dizde), aM, k);
                float ic = 14 * k;
                if (i == 0 && saatY > 0) { Coz(ustKol, altKol, omuzY - 1.14f, .27f, -1, out float uS, out float aS); uA = Mathf.Lerp(uA, uS, saatY); aA = Mathf.Lerp(aA, aS, saatY); ic = Mathf.Max(ic, 34 * saatY); }
                Dondur(i == 0 ? kolU1 : kolU2, uA, yan * 4 * (1 - k)); Dondur(i == 0 ? kolA1 : kolA2, aA, 0, -yan * 78 * Mathf.Max(k, i == 0 ? saatY : 0), -yan * ic);
            }
            float don = Mathf.Lerp(Mathf.Lerp(bakSimdi, -8, saatY) * (1 - adim) + (Mathf.PerlinNoise(z * .25f, 3) - .5f) * 8, (Mathf.PerlinNoise(z * .7f, 5) - .5f) * 14, o);
            float kafaEgim = -.02f - .10f * oynat - .42f * saatY - Mathf.Sin(z * 1.3f) * .02f;
            if (konus > 0)
            {
                var f = transform.InverseTransformPoint(gozHedefi) - transform.InverseTransformPoint(GozYeri); float k = Yardim.Yumusak(konus);
                don = Mathf.Lerp(don, Mathf.Clamp(Mathf.Atan2(f.x, f.z) * Mathf.Rad2Deg, -60, 60) + Mathf.Sin(z * .8f) * 1.2f, k);
                kafaEgim = Mathf.Lerp(kafaEgim, Mathf.Clamp(Mathf.Atan2(f.y, new Vector2(f.x, f.z).magnitude), -.4f, .4f) + .03f + Mathf.Sin(z * 1.3f) * .012f, k);
            }
            Dondur(kafa, kafaEgim, agir * -1.5f, 0, don);
        }
    }
}
