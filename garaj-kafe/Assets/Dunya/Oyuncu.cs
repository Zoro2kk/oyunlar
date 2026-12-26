using Kafe.Ortak;
using UnityEngine;
using UnityEngine.InputSystem;

namespace Kafe.Dunya
{
    /// Yürüyüş, bakış, nişangâh ışını ve kipler arası kamera geçişi.
    [RequireComponent(typeof(CharacterController))]
    public sealed class Oyuncu : MonoBehaviour
    {
        public static Oyuncu Ben { get; private set; }
        public Camera kamera;
        const float GozY = 1.64f, YurumeHizi = 2.3f, KosuHizi = 3.5f, Erisim = 2.5f;
        CharacterController cc; float yaw, pitch, adimYolu, dikey, salinim; Vector3 hiz;
        // Kamera geçişi: gezintide göz, diğer kiplerde sabit bir bakış noktası
        Vector3 cikisYer; Quaternion cikisYon; float gecis = 1, gecisSuresi = .55f, cikisFov = 65; bool sabit; Vector3 hedefYer; Quaternion hedefYon = Quaternion.identity; float hedefFov = 65;
        const float GeziFov = 65;
        public Etkilesimli Bakilan { get; private set; }
        /// TestKancasi doldurur: x sağ, y ileri.
        public Vector2 TestYuru; public bool TestKos;

        void Awake() { Ben = this; cc = GetComponent<CharacterController>(); }

        public void Yerlestir(Vector3 yer, float y, float p) { cc.enabled = false; transform.position = yer; cc.enabled = true; yaw = y; pitch = p; Uygula(); }

        /// Kamerayı sabit noktaya yumuşakça götürür.
        public void KamerayiGonder(Vector3 yer, Quaternion yon, float fov, float sure = .55f) { Baslat(sure); sabit = true; hedefYer = yer; hedefYon = yon; hedefFov = fov; }
        public void KamerayiGeriAl(float sure = .4f) { if (!sabit) return; Baslat(sure); sabit = false; }
        void Baslat(float sure) { cikisYer = kamera.transform.position; cikisYon = kamera.transform.rotation; cikisFov = kamera.fieldOfView; gecis = sure <= 0 ? 1 : 0; gecisSuresi = Mathf.Max(sure, .01f); }

        void Update()
        {
            var y = OyunYonetici.Ben; if (y == null) return; bool gezi = y.Mod == OyunModu.Gezinti && y.Oyun != null;
            var k = Keyboard.current; var m = Mouse.current; Vector2 g = Vector2.zero; bool kos = false;
            if (gezi)
            {
                if (m != null && Cursor.lockState == CursorLockMode.Locked)
                {
                    var d = m.delta.ReadValue() * (.09f * y.FareHassasiyeti); yaw += d.x; pitch = Mathf.Clamp(pitch - d.y, -80, 80);
                }
                if (k != null)
                {
                    g = new Vector2((k.dKey.isPressed ? 1 : 0) - (k.aKey.isPressed ? 1 : 0), (k.wKey.isPressed ? 1 : 0) - (k.sKey.isPressed ? 1 : 0)); kos = k.leftShiftKey.isPressed;
                }
                if (TestYuru != Vector2.zero) { g = TestYuru; kos = TestKos; }
            }
            float hedefHiz = (kos ? KosuHizi : YurumeHizi) * (y.Oyun != null ? y.Oyun.HizCarpani : 1);
            var istek = Quaternion.Euler(0, yaw, 0) * Vector3.ClampMagnitude(new Vector3(g.x, 0, g.y), 1) * hedefHiz;
            hiz = Vector3.MoveTowards(hiz, istek, Time.deltaTime * (istek.sqrMagnitude > .01f ? 14 : 18));
            if (cc.enabled)
            {
                dikey = cc.isGrounded ? -1f : dikey - 9.8f * Time.deltaTime; var once = transform.position;
                cc.Move((hiz + Vector3.up * dikey) * Time.deltaTime);
                var f = transform.position - once; f.y = 0; float yol = f.magnitude; adimYolu += yol;
                salinim = Mathf.MoveTowards(salinim, yol > .2f * Time.deltaTime && gezi ? 1 : 0, Time.deltaTime * 5);
                if (adimYolu > (kos ? .95f : .72f)) { adimYolu = 0; Ses.Cal("adim" + Random.Range(0, 4), transform.position, .32f, .1f); }
            }
            if (gezi && gecis >= 1) Isin(y, k); else { Bakilan = null; if (gezi) y.IpucuMetni = ""; }
        }

        void Isin(OyunYonetici y, Keyboard k)
        {
            var t = kamera.transform; int maske = ~(1 << Yardim.TiklamaKatmani | 1 << 2); Etkilesimli e = null;
            if (Physics.Raycast(t.position, t.forward, out var v, Erisim, maske, QueryTriggerInteraction.Ignore)) e = v.collider.GetComponentInParent<Etkilesimli>();
            // Küçük nesneleri ıskalamamak için kalın ışın
            if (e == null && Physics.SphereCast(t.position, .13f, t.forward, out v, Erisim - .1f, maske, QueryTriggerInteraction.Ignore)) e = v.collider.GetComponentInParent<Etkilesimli>();
            string ipucu = e != null ? e.Ipucu() : ""; if (string.IsNullOrEmpty(ipucu)) e = null;
            Bakilan = e; y.IpucuMetni = e != null ? TusHarfi(k) + "  " + ipucu : "";
            if (e != null && k != null && k.eKey.wasPressedThisFrame) e.Yap();
        }

        static readonly System.Globalization.CultureInfo turkce = new System.Globalization.CultureInfo("tr-TR"); static string tusAdi, tusHarfi = "E";
        /// Etkileşim tuşunun oyuncunun klavye düzenindeki harfi (F klavyede aynı konum Ğ).
        static string TusHarfi(Keyboard k)
        {
            string ad = k != null ? k.eKey.displayName : null; if (string.IsNullOrEmpty(ad)) return "E";
            if (ad != tusAdi) { tusAdi = ad; tusHarfi = ad.ToUpper(turkce); } return tusHarfi;
        }

        void LateUpdate() => Uygula();

        void Uygula()
        {
            transform.rotation = Quaternion.Euler(0, yaw, 0);
            float s = adimYolu / .72f * Mathf.PI; var sal = new Vector3(0, -Mathf.Abs(Mathf.Sin(s)) * .022f, 0) * salinim;
            var yer = transform.position + Vector3.up * GozY + sal; var yon = Quaternion.Euler(pitch, yaw, 0); float fov = GeziFov;
            if (sabit) { yer = hedefYer; yon = hedefYon; fov = hedefFov; }
            if (gecis < 1)
            {
                gecis = Mathf.Min(1, gecis + Time.deltaTime / gecisSuresi); float t = Yardim.Yumusak(gecis);
                yer = Vector3.Lerp(cikisYer, yer, t); yon = Quaternion.Slerp(cikisYon, yon, t); fov = Mathf.Lerp(cikisFov, fov, t);
            }
            kamera.transform.SetPositionAndRotation(yer, yon); kamera.fieldOfView = fov;
        }
        public bool KameraYerinde => gecis >= 1;
    }
}
