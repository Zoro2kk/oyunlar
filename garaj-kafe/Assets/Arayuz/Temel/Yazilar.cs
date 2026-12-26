using System;
using System.Collections.Generic;
using System.Globalization;
using Kafe.Motor;
using UnityEngine;

namespace Kafe.Arayuz
{
    /// Sayı biçimleri ve tiplerin oyuncuya görünen adları.
    public static class Yazilar
    {
        // Kültür paketi olmayan derlemede de aynı görünsün diye elle kurulur.
        static readonly NumberFormatInfo Sayi = new NumberFormatInfo
        { NumberGroupSeparator = ".", NumberDecimalSeparator = ",", NumberGroupSizes = new[] { 3 }, NegativeSign = "-" };

        public static string Tam(float x) => Mathf.RoundToInt(x).ToString("#,0", Sayi);
        public static string Para(float x) => Tam(x) + " TL";
        public static string IsaretliPara(float x) => (Mathf.RoundToInt(x) > 0 ? "+" : "") + Para(x);
        public static string Kesir(float x, int hane = 1) => x.ToString(hane == 2 ? "#,0.00" : "#,0.0", Sayi);
        public static string Yuzde(float oran) => "%" + Mathf.FloorToInt(oran * 100f + 0.501f).ToString(Sayi);
        public static string IsaretliYuzde(float oran)
            => (Math.Abs(oran) < 0.0005f ? "" : oran < 0 ? "-" : "+") + "%" + Math.Abs(oran * 100f).ToString("0.0", Sayi);
        public static string Saat(float dakika) => $"{(int)dakika / 60 % 24:00}:{(int)dakika % 60:00}";
        public static string Sure(float dakika)
        {
            int d = Mathf.Max(0, Mathf.RoundToInt(dakika));
            if (d < 60) return d + " dakika";
            return d % 60 == 0 ? d / 60 + " saat" : $"{d / 60} saat {d % 60} dakika";
        }
        /// Yalnız ilk harfi küçültür; Türkçe İ ve I kültür paketine bağlı kalmaz.
        public static string Kucuk(string s)
            => string.IsNullOrEmpty(s) ? "" : (s[0] == 'İ' ? 'i' : s[0] == 'I' ? 'ı' : char.ToLowerInvariant(s[0])) + s.Substring(1);
        /// Klavye tuşunun üstündeki harf; tek harf değilse yedek.
        public static string BuyukHarf(string s, string yedek)
            => string.IsNullOrEmpty(s) || s.Length != 1 || !char.IsLetter(s[0]) ? yedek : s[0] == 'i' ? "İ" : s[0] == 'ı' ? "I" : char.ToUpperInvariant(s[0]).ToString();
        public static int Oku(string metin)
        {
            long n = 0;
            foreach (char c in metin ?? "") if (c >= '0' && c <= '9') { n = n * 10 + (c - '0'); if (n > 100000000) return 100000000; }
            return (int)n;
        }

        public static string Ad(ParcaTuru t) => t switch
        {
            ParcaTuru.Kasa => "Kasa", ParcaTuru.Anakart => "Anakart", ParcaTuru.Islemci => "İşlemci",
            ParcaTuru.Sogutucu => "Soğutucu", ParcaTuru.Bellek => "Bellek", ParcaTuru.EkranKarti => "Ekran kartı",
            ParcaTuru.Disk => "Disk", ParcaTuru.GucKaynagi => "Güç kaynağı", ParcaTuru.Ekran => "Ekran",
            ParcaTuru.KlavyeFare => "Klavye ve fare", _ => "Masa takımı"
        };
        /// Teknik bilmeyen oyuncuya parçanın işi.
        public static string NeIseYarar(ParcaTuru t) => t switch
        {
            ParcaTuru.Kasa => "Bütün parçaların içine girdiği kutu.",
            ParcaTuru.Anakart => "Parçaları birbirine bağlar. İşlemci ve bellek buna uymalı.",
            ParcaTuru.Islemci => "Bilgisayarın beyni. Soketi anakartla aynı olmalı.",
            ParcaTuru.Sogutucu => "İşlemciyi serin tutar. İyisi arızayı azaltır.",
            ParcaTuru.Bellek => "Açık işleri aklında tutar. Türü anakartla aynı olmalı.",
            ParcaTuru.EkranKarti => "Görüntüyü çizer, YZ eğitimini de bu yapar. Kasaya sığmalı.",
            ParcaTuru.Disk => "Oyunlar ve sistem burada durur. İyisi sistemi daha çabuk kurar.",
            ParcaTuru.GucKaynagi => "Elektriği dağıtır. Toplam tüketimden biraz güçlü olmalı.",
            ParcaTuru.Ekran => "Masaya konur, müşteri buna bakar. İyisi memnun eder.",
            ParcaTuru.KlavyeFare => "Masaya konur, müşteri bununla oynar. İyisi memnun eder.",
            _ => "Yeni bir oturma yeri açar."
        };
        public static string Ad(MusteriTipi t) => t switch
        {
            MusteriTipi.Ogrenci => "Öğrenci", MusteriTipi.Mudavim => "Müdavim", MusteriTipi.Rekabetci => "Rekabetçi oyuncu",
            MusteriTipi.Yayinci => "Yayıncı adayı", _ => "Emekli amca"
        };
        public static string Ad(ArizaTuru t) => t switch
        {
            ArizaTuru.Yok => "Arıza yok", ArizaTuru.Yazilim => "Yazılım bozulmuş", ArizaTuru.Disk => "Disk arızalı",
            ArizaTuru.Bellek => "Bellek arızalı", ArizaTuru.EkranKarti => "Ekran kartı arızalı",
            ArizaTuru.GucKaynagi => "Güç kaynağı arızalı", _ => "Fazla ısınıyor"
        };
        public static string Ad(KusurTuru t) => t switch
        { KusurTuru.Yok => "Kusursuz", KusurTuru.Isiniyor => "Isınıyor", KusurTuru.Kararsiz => "Bazen takılıyor", _ => "Bozuk" };
        public static string Ad(EgitimAyari a) => a switch
        { EgitimAyari.Temkinli => "Temkinli", EgitimAyari.Dengeli => "Dengeli", _ => "Cesur" };
        public static string Ad(VakaTuru v) => v switch
        {
            VakaTuru.PcTesti => "PC testi", VakaTuru.FarkliTamir => "farklı tamir", VakaTuru.Oturum => "müşteri oturumu",
            VakaTuru.YazilimArizasi => "yazılım arızası", VakaTuru.Tamir => "tamir", VakaTuru.FiyatKaydi => "fiyat kaydı",
            VakaTuru.Haber => "haber", _ => "başarılı YZ işi"
        };
        public static string Ozellik(ParcaModeli m)
        {
            if (m == null) return "";
            var l = new List<string>();
            switch (m.tur)
            {
                case ParcaTuru.Kasa: l.Add("en uzun kart " + m.enFazlaKartBoyu + " mm"); break;
                case ParcaTuru.Anakart: l.Add("soket " + m.soket); l.Add("bellek " + m.bellekTuru); break;
                case ParcaTuru.Islemci: l.Add("soket " + m.soket); l.Add("güç " + Tam(m.guc) + " FPS"); break;
                case ParcaTuru.Bellek: l.Add("tür " + m.bellekTuru); l.Add("hız çarpanı " + Kesir(m.guc, 2)); break;
                case ParcaTuru.EkranKarti:
                    l.Add("güç " + Tam(m.guc) + " FPS"); l.Add(m.kartBellegiGB + " GB"); l.Add(m.boyMm + " mm"); l.Add("YZ gücü " + Kesir(m.yzGucu));
                    if (m.kartBellegiGB > Ayar.KisiselBellek) l.Add("kişisel PC'ne sığmaz"); else if (m.yzGucu > Ayar.KisiselGuc) l.Add("kişisel PC'nde YZ gücü " + Kesir(Ayar.KisiselGuc));
                    break;
                case ParcaTuru.GucKaynagi: l.Add(m.kapasiteWatt + " watt verir"); break;
            }
            if (m.watt > 0) l.Add(m.watt + " watt harcar");
            return string.Join(", ", l);
        }
        /// Motorun açıklaması etkiyi de söyler; ilk kademenin "+0, %0" kısmı bilgi vermez, çıkarılır.
        public static string Aciklama(ParcaModeli m) => (m?.aciklama ?? "").Replace(" Arıza riskinde %0 indirim.", "").Replace(" Memnuniyete +0, bahşişe +0 puan.", "")
            .Replace(", arıza riski %0 daha düşük", "").Replace("%3.5", "%3,5").Replace("%10.5", "%10,5");
        /// Ekran ve klavye-farenin müşteriye katkısı; ilk kademede boştur.
        public static string Etki(ParcaModeli m) { string s = Aciklama(m); int i = s.IndexOf("Memnuniyete", StringComparison.Ordinal); return i < 0 ? "" : s.Substring(i); }
        /// Sabah satırındaki eğitim kaybını oyunun birimiyle yazar, kayıp yoksa o cümleyi atar; büyük sayılara binlik nokta koyar.
        public static string SabahSatiri(string s) => System.Text.RegularExpressions.Regex.Replace(System.Text.RegularExpressions.Regex.Replace(s ?? "", @"\b\d{4,9}(?= (TL|W)\b)", m => Tam(int.Parse(m.Value))), @" Eğitim kaybı (\d+)[.,](\d)\d* KS\.",
            m => m.Groups[1].Value == "0" && m.Groups[2].Value == "0" ? "" : $" Eğitim {m.Groups[1].Value},{m.Groups[2].Value} kart-saat geri gitti.");
        public static string ModelAdi(string id) => Katalog.Bul(id)?.ad ?? (string.IsNullOrEmpty(id) ? "Bilinmeyen parça" : id);
        public static string ParcaAdi(int id) { var p = B.O?.ParcaBul(id); return p == null ? "" : ModelAdi(p.modelId); }
        public static string PcAdi(Bilgisayar pc) => pc == null ? "" : string.IsNullOrEmpty(pc.ad) ? "PC " + pc.id : pc.ad;
        public static int MasaNo(int masaId) => (B.D?.masalar.FindIndex(m => m.id == masaId) ?? -1) + 1;
        public static string YzAdi(string id)
        {
            var d = B.O?.ArastirmaDurumuBul(id);
            if (d != null && !string.IsNullOrEmpty(d.takmaAd)) return d.takmaAd;
            return Arastirmalar.Bul(id)?.ad ?? id ?? "";
        }
        public static int Gelir(GunKaydi g) => g.kafeGeliri + g.tamirGeliri + g.satisGeliri + g.geceGeliri + g.yzGeliri + Math.Max(0, g.borsaKari);
        public static int Gider(GunKaydi g) => g.parcaGideri + g.sabitGider + g.elektrikGideri + g.faiz + Math.Max(0, -g.borsaKari);
    }
}
