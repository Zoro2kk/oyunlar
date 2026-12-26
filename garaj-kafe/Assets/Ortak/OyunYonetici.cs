using System;
using System.IO;
using Kafe.Motor;
using UnityEngine;
using UnityEngine.InputSystem;

namespace Kafe.Ortak
{
    public enum OyunModu { AnaMenu, Gezinti, KisiselPc, Toplama, MusteriKonusma, PcInceleme, SabahRaporu, Duraklat, Batis }

    /// Motor ile sunum arasındaki tek köprü. Zamanı işletir, olayları dağıtır, kipi ve fareyi yönetir, kaydeder.
    [DefaultExecutionOrder(-100)]
    public sealed class OyunYonetici : MonoBehaviour
    {
        public const float SaniyedeDakika = 4f / 3f;

        public static OyunYonetici Ben { get; private set; }
        public Oyun Oyun { get; private set; }
        public OyunModu Mod { get; private set; } = OyunModu.AnaMenu;
        public int SeciliPcId { get; private set; }
        public int SeciliMusteriId { get; private set; }
        /// Nişangâhın altındaki yazı ("E  Yatağa gir"). Dünya katmanı yazar, arayüz gösterir.
        public string IpucuMetni { get; set; } = "";
        /// Fare arayüzde bir panelin üstündeyse true; dünya katmanı tıklamayı yok sayar. Arayüz yazar.
        public bool FareArayuzde { get; set; }
        /// Toplama ve inceleme kipinde farenin altındaki ya da eldeki parça. Dünya yazar, arayüz bilgisini gösterir.
        public int VurgulananParcaId { get; set; }
        /// Dünya katmanından ekrana kısa mesaj (ör. uyumsuzluk nedeni).
        public event Action<string, bool> MesajGeldi;          // metin, hata mı
        public void Mesaj(string metin, bool hata = false) { if (!string.IsNullOrEmpty(metin)) MesajGeldi?.Invoke(metin, hata); }
        /// Komut sonucunu ekrana taşır; başarıyı aynen döndürür.
        public bool Dene(Sonuc s) { if (!s.ok) Mesaj(s.neden, true); return s.ok; }
        /// 1, 2 ya da 4. Yalnız gündüz akışını hızlandırır, yürüyüşü değil.
        public int ZamanHizi { get; private set; } = 1;
        /// Oyuncu ekranda okurken ya da PC toplarken 1x yarı hızda akar; 2x ve 4x oyuncunun kendi seçimidir.
        float AkisHizi => ZamanHizi > 1 ? ZamanHizi : Mod is OyunModu.KisiselPc or OyunModu.Toplama or OyunModu.PcInceleme or OyunModu.MusteriKonusma ? 0.5f : 1f;
        public float FareHassasiyeti { get => PlayerPrefs.GetFloat("fare", 1f); set => PlayerPrefs.SetFloat("fare", Mathf.Clamp(value, 0.2f, 3f)); }
        public float SesDuzeyi { get => PlayerPrefs.GetFloat("ses", 0.8f); set { PlayerPrefs.SetFloat("ses", Mathf.Clamp01(value)); AudioListener.volume = Mathf.Clamp01(value); } }

        public event Action<OyunModu, OyunModu> ModDegisti;   // eski, yeni
        public event Action<OyunOlayi> OlayGeldi;
        public event Action OyunBasladi;                       // yeni oyun ya da yükleme: sahneyi baştan kur

        public string KayitYolu => Path.Combine(Application.persistentDataPath, "kayit.json");
        public bool KayitVar => File.Exists(KayitYolu) || File.Exists(KayitYolu + ".yedek");
        public bool ZamanAkiyor => Oyun != null && !Oyun.D.batti && Mod is OyunModu.Gezinti or OyunModu.KisiselPc or OyunModu.Toplama or OyunModu.MusteriKonusma or OyunModu.PcInceleme;
        /// Testler zamanı kendisi ilerletmek isteyince açar.
        public bool ElleZaman { get; set; }

        void Awake()
        {
            if (Ben != null && Ben != this) { Destroy(gameObject); return; }
            Ben = this; Application.targetFrameRate = 120; AudioListener.volume = SesDuzeyi;
        }
        void Start() => FareyiAyarla();
        /// Alt+Tab'dan dönünce Windows fareyi serbest bırakmış olur: kilidi yeniden kur.
        void OnApplicationFocus(bool odakta) { if (odakta) { Cursor.lockState = CursorLockMode.None; FareyiAyarla(); } }
        void OnDestroy() { if (Ben == this) Ben = null; }
        void OnApplicationQuit() { if (Oyun != null && !Oyun.D.batti) KaydetDene(); }

        public void YeniOyun(string mirasId = "")
        {
            Oyun = Oyun.Yeni((uint)Environment.TickCount, mirasId);
            eskiYedegiSil = true;
            Baslat();
            // Miras tek seferliktir; seçilince batan dükkânın kaydının yerine hemen yeni oyun yazılır.
            if (!string.IsNullOrEmpty(mirasId) && !KaydetDene()) Mesaj(KayitHatasi, true);
        }

        public Sonuc Yukle()
        {
            foreach (var yol in new[] { KayitYolu, KayitYolu + ".yedek" })
            {
                try
                {
                    if (!File.Exists(yol)) continue;
                    var d = JsonUtility.FromJson<Durum>(File.ReadAllText(yol));
                    if (d == null || d.surum != 1 || d.masalar.Count == 0) continue;
                    Oyun = new Oyun(d); eskiYedegiSil = false; Baslat();
                    if (yol != KayitYolu) Mesaj("Son kayıt okunamadı, bir önceki kayda dönüldü.", true);
                    return Sonuc.Tamam;
                }
                catch (Exception e) { Debug.LogWarning("Kayıt okunamadı: " + e.Message); }
            }
            return Sonuc.Hata("Kayıt bulunamadı ya da bozuk.");
        }

        const string KayitHatasi = "Kaydedilemedi. Diskte yer olduğundan emin ol.";
        bool eskiYedegiSil;

        /// İstisna atmaz; yazılamazsa false döner.
        public bool KaydetDene()
        {
            try { Kaydet(); return true; }
            catch (Exception e) { Debug.LogException(e); return false; }
        }

        public void Kaydet()
        {
            if (Oyun == null) return;
            var gecici = KayitYolu + ".yeni";
            File.WriteAllText(gecici, JsonUtility.ToJson(Oyun.D));
            if (File.Exists(KayitYolu)) File.Replace(gecici, KayitYolu, KayitYolu + ".yedek"); else File.Move(gecici, KayitYolu);
            // Yedek önceki dükkâna aitse bozuk kayıtta ona dönülmesin.
            if (eskiYedegiSil || Oyun.D.batti) { File.Delete(KayitYolu + ".yedek"); eskiYedegiSil = false; }
        }

        void Baslat()
        {
            SeciliPcId = SeciliMusteriId = 0; ZamanHizi = 1;
            OyunBasladi?.Invoke();
            ModaGec(Oyun.D.batti ? OyunModu.Batis : Oyun.D.sabah.var ? OyunModu.SabahRaporu : OyunModu.Gezinti);
        }

        public void ModaGec(OyunModu yeni, int pcId = 0, int musteriId = 0)
        {
            var eski = Mod; Mod = yeni; SeciliPcId = pcId; SeciliMusteriId = musteriId; IpucuMetni = "";
            FareyiAyarla();
            ModDegisti?.Invoke(eski, yeni);
        }

        /// Batış kesindir: batmış hali eski kaydın yerine yazılır. "Devam et" yalnız batış ekranını, yani miras seçimini açar.
        void Batir() { ModaGec(OyunModu.Batis); if (!KaydetDene()) Mesaj(KayitHatasi, true); }

        public void AnaMenuyeDon()
        {
            if (!KaydetDene()) { Mesaj(KayitHatasi, true); return; }
            Oyun = null; ModaGec(OyunModu.AnaMenu);
        }
        public void HizAyarla(int hiz) => ZamanHizi = hiz == 2 || hiz == 4 ? hiz : 1;

        /// Yataktan çağrılır; başarılıysa sabah raporu açılır.
        public Sonuc Uyu()
        {
            var s = Oyun.Uyu();
            if (s.ok) SabahaGec();
            return s;
        }

        void SabahaGec() { ZamanHizi = 1; OlaylariDagit(); if (Oyun.D.batti) { Batir(); return; } bool oldu = KaydetDene(); ModaGec(OyunModu.SabahRaporu); if (!oldu) Mesaj(KayitHatasi, true); }

        void Update()
        {
            if (Oyun == null) return;
            var tus = Keyboard.current;
            if (tus != null && tus.escapeKey.wasPressedThisFrame) EscBasildi();
            // Pencere arkadayken gün boşa akmasın; editörde komutla deneme yapılabilsin.
            if (ZamanAkiyor && !ElleZaman && (Application.isFocused || Application.isEditor))
            {
                Oyun.Ilerle(Mathf.Min(Time.deltaTime, 0.1f) * SaniyedeDakika * AkisHizi);
            }
            // Gün, süre harcayan bir komutun içinde de dönebilir (ör. gece sistem kurarken bayılmak).
            if (ZamanAkiyor && Oyun.D.sabah.var) { SabahaGec(); return; }
            OlaylariDagit();
            if (Oyun.D.batti && Mod != OyunModu.Batis) Batir();
        }

        void EscBasildi()
        {
            if (Mod == OyunModu.Gezinti) ModaGec(OyunModu.Duraklat);
            else if (Mod is OyunModu.Duraklat or OyunModu.KisiselPc or OyunModu.Toplama or OyunModu.MusteriKonusma or OyunModu.PcInceleme) ModaGec(OyunModu.Gezinti);
        }

        void OlaylariDagit() { foreach (var o in Oyun.OlaylariAl()) OlayGeldi?.Invoke(o); }

        void FareyiAyarla()
        {
            bool gez = Mod == OyunModu.Gezinti;
            Cursor.lockState = gez ? CursorLockMode.Locked : CursorLockMode.None; Cursor.visible = !gez;
        }
    }
}
