using System;
using System.Collections.Generic;

namespace Kafe.Motor
{
    /// Oyunun tek giriş kapısı. İşletme komutları Oyun.Isletme*.cs, YZ Oyun.Yz*.cs, borsa Oyun.Borsa*.cs içinde.
    public sealed partial class Oyun
    {
        public const float GunBasi = 480f, GunSonu = 1440f, BayilmaDakikasi = 1680f, UykuBasi = 1200f, GeceDakika = 480f;

        public Durum D { get; }
        readonly List<OyunOlayi> olaylar = new List<OyunOlayi>();
        float birikim;

        public Oyun(Durum durum) { D = durum ?? throw new ArgumentNullException(nameof(durum)); }

        public static Oyun Yeni(uint tohum, string mirasArastirmaId = "")
        {
            var o = new Oyun(new Durum { tohum = tohum == 0 ? 1u : tohum });
            o.D.yz.mirasId = mirasArastirmaId ?? "";
            o.IsletmeKur(); o.YzKur(); o.BorsaKur();
            return o;
        }

        /// Gündüz zamanı ilerletir. Kesirli dakikalar birikir.
        public void Ilerle(float dakika)
        {
            if (dakika <= 0 || D.batti) return;
            birikim += dakika;
            while (birikim >= 1f && !D.batti)
            {
                birikim -= 1f; D.dakika += 1f;
                BorsaAdim(false); IsletmeAdim(false); YzAdim(1f / 60f, false);
                if (D.dakika >= BayilmaDakikasi) { GeceyiGecir(true); return; }
            }
        }

        public Sonuc Uyu()
        {
            if (D.batti) return Sonuc.Hata("Oyun bitti.");
            if (D.dakika < UykuBasi) return Sonuc.Hata("Daha erken. Saat 20.00'den sonra uyuyabilirsin.");
            GeceyiGecir(false);
            return Sonuc.Tamam;
        }

        void GeceyiGecir(bool bayildi)
        {
            birikim = 0;
            D.sabah = new SabahRaporu { gun = D.gun + 1, bayildi = bayildi };
            IsletmeGeceBasi(bayildi);
            // Gece adımlarının sayısı, yatış ile 08.00 arasında kalan süredir.
            var GeceDakika = Math.Min(Oyun.GeceDakika, GunSonu + GunBasi - D.dakika);
            for (int i = 0; i < (int)GeceDakika; i++) { IsletmeAdim(true); YzAdim(1f / 60f, true); }
            BorsaGunSonu(); YzGunSonu(); IsletmeGunSonu(bayildi);   // gün kaydını kapatır, faiz, haciz, batış
            D.gun++; D.dakika = GunBasi; D.sabah.dun = D.gecmis.Count > 0 ? D.gecmis[D.gecmis.Count - 1] : new GunKaydi();
            IsletmeGunBasi(); BorsaGunBasi(); YzGunBasi();
            D.sabah.var = true;
            Olay(OlayTuru.GunBasladi, D.gun + ". gün", D.gun);
        }

        public void SabahRaporunuKapat() { D.sabah.var = false; }

        // --- Ortak yardımcılar ---
        public void Olay(OlayTuru tur, string metin, int hedefId = 0, int miktar = 0)
            => olaylar.Add(new OyunOlayi { tur = tur, metin = metin, hedefId = hedefId, miktar = miktar });

        /// Sunum katmanı her karede bir kez çağırır; tek tüketici OyunYonetici'dir.
        public List<OyunOlayi> OlaylariAl() { var l = new List<OyunOlayi>(olaylar); olaylar.Clear(); return l; }

        public int YeniId() => D.sonrakiId++;

        /// 0 (dahil) ile 1 (hariç) arası, tohumu kayıtta (mulberry32).
        public float Rast()
        {
            unchecked
            {
                D.tohum += 0x6D2B79F5u; uint t = D.tohum;
                t = (t ^ (t >> 15)) * (t | 1u); t ^= t + (t ^ (t >> 7)) * (t | 61u);
                return ((t ^ (t >> 14)) >> 8) / 16777216f;
            }
        }
        public int RastInt(int alt, int ustHaric) => alt + (int)(Rast() * (ustHaric - alt));
        /// Ortalaması 0, sapması 1.
        public float RastNormal()
        {
            double u = 1.0 - Rast(), v = Rast();
            return (float)(Math.Sqrt(-2.0 * Math.Log(u)) * Math.Cos(2.0 * Math.PI * v));
        }

        public Parca ParcaBul(int id) => id == 0 ? null : D.parcalar.Find(p => p.id == id);
        public Bilgisayar PcBul(int id) => id == 0 ? null : D.pcler.Find(p => p.id == id);
        public Masa MasaBul(int id) => id == 0 ? null : D.masalar.Find(m => m.id == id);
        public Musteri MusteriBul(int id) => id == 0 ? null : D.musteriler.Find(m => m.id == id);
        public string Saat => $"{(int)D.dakika / 60 % 24:00}:{(int)D.dakika % 60:00}";
    }
}
