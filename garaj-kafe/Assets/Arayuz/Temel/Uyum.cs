using System.Collections.Generic;
using System.Linq;
using Kafe.Motor;
using UnityEngine;

namespace Kafe.Arayuz
{
    /// Mağazada satın almadan önceki uyum hesabı. Kurallar SOZLESME.md "PC toplama"; takarken son sözü motor söyler.
    public static class Uyum
    {
        public const int PcTurSayisi = 8;
        public struct Satir { public bool iyi; public string metin; }

        public static ParcaModeli Turden(IEnumerable<ParcaModeli> l, ParcaTuru t) => l.FirstOrDefault(m => m != null && m.tur == t);
        public static int Watt(IEnumerable<ParcaModeli> l) => l.Where(m => m != null && (int)m.tur < PcTurSayisi && m.tur != ParcaTuru.GucKaynagi).Sum(m => m.watt);
        public static int Fps(IEnumerable<ParcaModeli> l)
        {
            ParcaModeli i = Turden(l, ParcaTuru.Islemci), k = Turden(l, ParcaTuru.EkranKarti), b = Turden(l, ParcaTuru.Bellek);
            return i == null || k == null || b == null ? 0 : Mathf.FloorToInt(Mathf.Min(i.guc, k.guc) * b.guc);
        }

        /// Ürünün sepettekilerle çatıştığı ilk neden; çatışma yoksa boş.
        public static string Catisma(ParcaModeli m, IReadOnlyList<ParcaModeli> sepet)
        {
            foreach (var s in sepet)
            {
                var n = Ikili(m, s);
                if (n != "") return n;
            }
            return "";
        }

        static string Ikili(ParcaModeli a, ParcaModeli b)
        {
            if (a == null || b == null) return "";
            if (a.tur > b.tur) { var g = a; a = b; b = g; }
            if (a.tur == ParcaTuru.Anakart && b.tur == ParcaTuru.Islemci && a.soket != b.soket)
                return $"İşlemci anakarta oturmaz: anakart {a.soket}, işlemci {b.soket}.";
            if (a.tur == ParcaTuru.Anakart && b.tur == ParcaTuru.Bellek && a.bellekTuru != b.bellekTuru)
                return $"Bellek anakarta girmez: anakart {a.bellekTuru} ister, bellek {b.bellekTuru}.";
            if (a.tur == ParcaTuru.Kasa && b.tur == ParcaTuru.EkranKarti && b.boyMm > a.enFazlaKartBoyu)
                return $"Ekran kartı kasaya sığmaz: kart {b.boyMm} mm, kasada {a.enFazlaKartBoyu} mm yer var.";
            return "";
        }

        /// Bir PC'lik parça listesini açıklar. depodan: depodan sayılan türler.
        public static List<Satir> Denetle(IReadOnlyList<ParcaModeli> l, ICollection<ParcaTuru> depodan)
        {
            var c = new List<Satir>();
            void S(bool iyi, string m) => c.Add(new Satir { iyi = iyi, metin = m });

            var eksik = new List<string>();
            for (int i = 0; i < PcTurSayisi; i++) if (Turden(l, (ParcaTuru)i) == null) eksik.Add(Yazilar.Kucuk(Yazilar.Ad((ParcaTuru)i)));
            S(eksik.Count == 0, eksik.Count == 0 ? "Bir PC için gereken 8 parça tamam." : "Eksik: " + string.Join(", ", eksik) + ".");
            if (depodan.Count > 0) S(true, "Depondan sayılanlar: " + string.Join(", ", depodan.Select(Yazilar.Ad)) + ".");

            ParcaModeli kasa = Turden(l, ParcaTuru.Kasa), ana = Turden(l, ParcaTuru.Anakart), isl = Turden(l, ParcaTuru.Islemci),
                bel = Turden(l, ParcaTuru.Bellek), kart = Turden(l, ParcaTuru.EkranKarti), guc = Turden(l, ParcaTuru.GucKaynagi);
            void Cift(ParcaModeli a, ParcaModeli b, string iyi) { if (a == null || b == null) return; var n = Ikili(a, b); S(n == "", n == "" ? iyi : n); }
            Cift(ana, isl, "İşlemci anakarta uyuyor.");
            Cift(ana, bel, "Bellek anakarta uyuyor.");
            Cift(kasa, kart, "Ekran kartı kasaya sığıyor.");
            if (guc != null)
            {
                int w = Watt(l), gerek = Mathf.CeilToInt(w * 1.2f);
                S(gerek <= guc.kapasiteWatt, gerek <= guc.kapasiteWatt
                    ? $"Güç kaynağı yetiyor: {gerek} watt gerek, {guc.kapasiteWatt} watt var."
                    : $"Güç kaynağı zayıf: payıyla {gerek} watt gerek, {guc.kapasiteWatt} watt var.");
            }
            return c;
        }

        static int Fiyat(ParcaModeli m) { int f = B.O?.GuncelFiyat(m.id) ?? 0; return f > 0 ? f : m.fiyat; }

        /// Yeni başlayan için en ucuz uyumlu 8 parça; elde olan modeller bedava sayılır. Bulunamazsa boş liste.
        public static List<ParcaModeli> EnUcuzSet(ICollection<string> elde = null)
        {
            int Fiyat(ParcaModeli m) => elde != null && elde.Contains(m.id) ? 0 : Uyum.Fiyat(m);
            var bos = new List<ParcaModeli>();
            List<ParcaModeli> T(ParcaTuru t) => Katalog.Parcalar.Where(m => m.tur == t).OrderBy(Fiyat).ToList();
            var gucler = T(ParcaTuru.GucKaynagi); var sog = T(ParcaTuru.Sogutucu).FirstOrDefault(); var disk = T(ParcaTuru.Disk).FirstOrDefault();
            if (sog == null || disk == null) return bos;
            List<ParcaModeli> enIyi = bos; int enAz = int.MaxValue;
            var kasaKart = (from ka in T(ParcaTuru.Kasa) from kr in T(ParcaTuru.EkranKarti) where kr.boyMm <= ka.enFazlaKartBoyu
                            orderby Fiyat(ka) + Fiyat(kr) select new[] { ka, kr }).Take(4).ToList();
            foreach (var a in T(ParcaTuru.Anakart))
                foreach (var i in T(ParcaTuru.Islemci).Where(x => x.soket == a.soket))
                    foreach (var b in T(ParcaTuru.Bellek).Where(x => x.bellekTuru == a.bellekTuru))
                        foreach (var kk in kasaKart)
                        {
                            var l = new List<ParcaModeli> { kk[0], a, i, sog, b, kk[1], disk };
                            var g = gucler.FirstOrDefault(x => x.kapasiteWatt >= Watt(l) * 1.2f);
                            if (g == null) continue;
                            l.Add(g); int f = l.Sum(Fiyat);
                            if (f < enAz) { enAz = f; enIyi = l; }
                        }
            return enIyi;
        }
    }
}
