using System;

namespace Kafe.Motor
{
    internal static class YzAyar
    {
        internal static float Sure(EgitimAyari a) => a == EgitimAyari.Temkinli ? 1.3f : a == EgitimAyari.Cesur ? .7f : 1;
        internal static float Risk(EgitimAyari a) => a == EgitimAyari.Temkinli ? .02f : a == EgitimAyari.Cesur ? .22f : .08f;
        internal static float Kayit(int k) => k == 10 ? 1.08f : k == 25 ? 1.03f : 1;

        // x = yapılan iş / gereken iş. v = (vaka / taban - 1) / 2, [0,1] aralığında.
        // Eğitim sürekli yükselir. Doğrulama 0,71 + 0,17v noktasına kadar yükselir,
        // sonra kalan yolun karesiyle düşer. Az veride düşüş daha serttir.
        // Borsada geçmişe uyum sınavı yanıltır, canlı başarı ayrı hesaplanır.
        internal static float Puan(float x) => .3f + .69f * (2 - x) * x;
        internal static float Isabet(float x, float v, bool bot, bool sinav)
        {
            float tepe = .71f + .17f * v;
            float ogrenme = Math.Min(1, x / tepe);
            float fazla = Math.Max(0, (x - tepe) / (1 - tepe));
            float kayip = fazla * fazla * (1 - .85f * v);
            if (!bot) return .35f + (.39f + .21f * v) * ogrenme - .28f * kayip;
            if (sinav) return .5f + (.13f + .05f * v) * ogrenme + .07f * kayip;
            return .5f + (.03f + .05f * v) * ogrenme - .03f * kayip;
        }
    }
}
