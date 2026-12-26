namespace Kafe.Motor
{
    // Katalogdaki ham kart kademelerini mağaza ve motor için bir kez eşleştir.
    public static partial class Katalog
    {
        static Katalog()
        {
            float[] guc = { 1, 1.5f, 2.2f, 3, 3.8f, 4.5f };
            foreach (var m in Parcalar)
                if (m.tur == ParcaTuru.EkranKarti) m.yzGucu = guc[m.kademe - 1];
        }
    }

    public static class Ayar
    {
        public const int Baslangic = 3200, Saat = 60, EnAz = 30, EnCok = 120, Hat = 1500;
        public const int EnAzSabir = 30, EnCokSabir = 60;
        public const float FabrikaGucu = .6f, ErkenBitirmeEsigi = .70f, TazelemeOrani = .30f;
        public const int FabrikaBellekGB = 6, SinavKS = 5;
        public const int Evre2Sarti = 2, Evre3Sarti = 2, Evre4Sarti = 3;
        public const int TeshisDakika = 15, YazilimOnarDakika = 10, TeshissizOnarDakika = 35;
        public const float YavasEsigi = .7f, BahsisEsigi = 1.1f; public const int BahsisEnAzFps = 80;
        public const int BuyukModelGB = 12; public const float BuyukModelOkuma = 1.8f;
        public const float KisiselGuc = 2.4f;
        public const int KisiselBellek = 16, KisiselWatt = 180;
        public const int Kira = 120, Limit = 4000, GeceSaat = 70, GeceSure = 240;
        public const int Kargo = 30, Ekspres = 75, Tamir = 180, Satis = 450, Masa = 450;
        public const float Faiz = .02f, Kwh = 12f, ArizaSaat = .009f, TalepAraligi = 49f, EkMasaTalebi = .35f;
    }
}
