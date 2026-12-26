using UnityEngine;
using UnityEngine.TextCore.Text;
using UnityEngine.UIElements;

namespace Kafe.Arayuz
{
    /// İşletim sistemi fontları. Bulunamayan font yerine sıradaki denenir; hiçbiri yoksa Unity temasının fontu kalır (Türkçe harfleri var).
    public static class Fontlar
    {
        static FontAsset govde, kalin, tabela;

        /// Play'e girerken statikler yaşar ama fontun malzemesi silinir; her oyunda yeniden kurulur, yoksa arayüz çizilmez.
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)]
        static void Sifirla()
        {
            foreach (var f in new[] { govde, kalin, tabela }) if (f != null) Object.DestroyImmediate(f);
            govde = kalin = tabela = null;
        }

        public static void Hazirla()
        {
            if (govde == null) govde = Bul(("Tahoma", "Regular"), ("Segoe UI", "Regular"), ("Arial", "Regular"));
            if (kalin == null) kalin = Bul(("Tahoma", "Bold"), ("Segoe UI", "Bold"), ("Arial", "Bold"));
            if (tabela == null) tabela = Bul(("Bahnschrift", "Bold"), ("Bahnschrift", "Regular"), ("Trebuchet MS", "Bold"), ("Tahoma", "Bold"));
        }

        static FontAsset Bul(params (string aile, string bicim)[] adaylar)
        {
            foreach (var a in adaylar)
            {
                try
                {
                    var f = FontAsset.CreateFontAsset(a.aile, a.bicim, 64);
                    if (f != null) { f.hideFlags = HideFlags.DontSave; return f; }
                }
                catch (System.Exception e) { Debug.LogWarning("Font yüklenemedi: " + a.aile + " " + e.Message); }
            }
            return null;
        }

        static void Uygula(VisualElement e, FontAsset f) { if (f != null) e.style.unityFontDefinition = new StyleFontDefinition(f); }
        public static void Govde(VisualElement e) => Uygula(e, govde);
        public static void Kalin(VisualElement e) => Uygula(e, kalin);
        public static void Tabela(VisualElement e) => Uygula(e, tabela);
    }
}
