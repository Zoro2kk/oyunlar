using UnityEngine;

namespace Kafe.Dunya
{
    /// Garajın yerleşim planı: iç 8 x 6 m, zemin ortası sıfır. Bütün konumlar tek yerde.
    public static class Yerlesim
    {
        public struct Yer { public Vector3 konum; public float aci; public Quaternion Donus => Quaternion.Euler(0, aci, 0); public Yer(float x, float y, float z, float a) { konum = new Vector3(x, y, z); aci = a; } }

        public static readonly Yer Yatak = new Yer(-3.42f, 0, 1.88f, 180), KisiselMasa = new Yer(-1.75f, 0, 2.62f, 180), Tezgah = new Yer(0.25f, 0, 2.58f, 180),
            Raf = new Yer(2.0f, 0, 2.74f, 180), Buzdolabi = new Yer(3.5f, 0, 2.6f, 180), Pano = new Yer(-2.05f, 1.35f, -2.99f, 0),
            Tabela = new Yer(2.6f, 2.34f, -2.96f, 0), Hali = new Yer(-1.5f, 0.004f, 1.05f, 0), Soba = new Yer(-3.72f, 0, .5f, 90),
            Bisiklet = new Yer(-0.55f, 0, -2.62f, 90), Lastikler = new Yer(0.75f, 0, -2.6f, 20), Boya = new Yer(1.35f, 0, -2.68f, 0), Kablo = new Yer(3.6f, 0, 1.95f, 40),
            Poster1 = new Yer(-3.985f, 1.75f, -0.4f, 90), Poster2 = new Yer(-3.985f, 1.75f, -1.9f, 90);

        /// Müşteri masaları; masanın önü (+Z) oturanın tarafıdır.
        public static readonly Yer[] Masalar = { new Yer(-3.64f, 0, -0.35f, 90), new Yer(-3.64f, 0, -1.95f, 90), new Yer(3.64f, 0, 0.75f, 270) };
        /// Sandalye merkezi masadan bu kadar önde durur (otururken).
        public const float SandalyeUzak = 0.62f;

        /// Boş sandalye masaya bu kadar geriden yaklaşır: kalkan kişi önünde yer bulur.
        public const float SandalyeGeri = 0.14f;
        public static Vector3 SandalyeYeri(int masa) => Masalar[masa].konum + Masalar[masa].Donus * new Vector3(0, 0, SandalyeUzak);

        /// Lambaların tavana değdiği nokta: kirişlerin (x = 0, ±1,6, ±3,2) arasında, başların üstünde kalır.
        public const float LambaOlcegi = 0.8f;
        public static readonly Vector3[] Lambalar = { new Vector3(-2.35f, 2.9f, -0.7f), new Vector3(2.35f, 2.9f, -0.7f), new Vector3(0.8f, 2.9f, 1.3f) };

        // Kapı ve bekleme
        public static readonly Vector3 KapiDisi = new Vector3(2.6f, 0, -4.1f), KapiIci = new Vector3(2.6f, 0, -2.25f);
        /// Kapının iki yanı: soldakiler kendi arasında konuşur gibi, sağdakiler pencere önünde durur. Kapı, kargo köşesi ve orta yol boş kalır.
        public static readonly Yer[] Bekleme = { new Yer(1.72f, 0, -2.2f, -38), new Yer(3.55f, 0, -1.3f, -62), new Yer(1.02f, 0, -1.95f, 48), new Yer(3.6f, 0, -0.45f, -95), new Yer(0.38f, 0, -2.0f, 20), new Yer(-0.3f, 0, -1.8f, -15) };
        /// Soldaki bekleyenlerin önünden geçen yol
        public const float BeklemeYolu = -1.26f;
        /// İçerideki bekleme yerine giderken pencere önünde bekleyenin çevresinden dolaşılan nokta
        public static readonly Vector3 BeklemeDonus = new Vector3(2.7f, 0, -.75f);
        public const float GirisKoridoru = -1.05f, CikisKoridoru = -0.4f;

        public static Vector3 Kargo(int i) => new Vector3(3.62f - (i / 3) * 0.02f, (i % 3) * 0.36f, -2.62f + (i / 3) * 0.55f);
        public static readonly Vector3 OyuncuBaslangic = new Vector3(-0.75f, 0, -0.5f);
    }
}
