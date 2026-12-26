using Kafe.Motor;
using Kafe.Ortak;
using UnityEngine;
using UnityEngine.UIElements;

namespace Kafe.Arayuz
{
    /// Bütün ekranların ortak bağlamı: yönetici, oyun ve yenileme bayrakları.
    public static class B
    {
        public static OyunYonetici Y;
        public static Oyun O => Y != null ? Y.Oyun : null;
        public static Durum D => O?.D;
        /// Bir komut çalıştı: açık ekran bir sonraki karede hemen yenilensin.
        public static bool Kirli;
        /// Fare basılıyken liste baştan kurulmaz; yoksa tıklama kaybolur.
        public static bool FareBasili;

        /// Kasadaki son değişim; etiketin yanında kısa süre görünür.
        static int fark; static float farkBitis;
        public static void ParaDegisti(int miktar) { fark = Time.unscaledTime < farkBitis ? fark + miktar : miktar; farkBitis = Time.unscaledTime + 3f; }
        public static string ParaFarki => Time.unscaledTime < farkBitis && fark != 0 ? Yazilar.IsaretliPara(fark) : "";

        public static void Mesaj(string metin, bool hata = false) { if (Y != null) Y.Mesaj(metin, hata); }

        /// Komutu dener: hata cümlesini ya da başarı cümlesini gösterir, ekranı yeniletir.
        public static bool Dene(Sonuc s, string basari = null)
        {
            Kirli = true;
            if (Y == null) return s.ok;
            if (!s.ok && string.IsNullOrEmpty(s.neden)) s.neden = "Bu şu an yapılamıyor.";
            if (!Y.Dene(s)) return false;
            if (!string.IsNullOrEmpty(basari)) Y.Mesaj(basari);
            return true;
        }

        public static bool YaziAlaniMi(Focusable f)
            => f is VisualElement v && (v is TextField || v.GetFirstAncestorOfType<TextField>() != null);

        public static void Sifirla() { Y = null; Kirli = false; FareBasili = false; fark = 0; farkBitis = 0; }
    }
}
