using System;
using System.Collections.Generic;

namespace Kafe.Motor
{
    // Ortak veri tipleri. JsonUtility ile kaydedilir: yalnız public alan, liste ve dizi; sözlük yok, kimlik 0 = yok.

    public enum ParcaTuru { Kasa, Anakart, Islemci, Sogutucu, Bellek, EkranKarti, Disk, GucKaynagi, Ekran, KlavyeFare, MasaSeti }
    public enum ParcaYeri { Depo, Bilgisayar, Masa, Yolda, Kutuda }
    public enum KusurTuru { Yok, Isiniyor, Kararsiz, Bozuk }
    public enum PcYeri { Tezgah, Masa, Raf }
    public enum ArizaTuru { Yok, Yazilim, Disk, Bellek, EkranKarti, GucKaynagi, Isinma }
    public enum KartGorevi { Musteri, Egitim, Calistirma }
    public enum MusteriTipi { Ogrenci, Mudavim, Rekabetci, Yayinci, Emekli }
    public enum MusteriDurumu { Kapida, Oturuyor, Cikiyor }
    public enum IsTuru { Tamir, Satis }
    public enum IsDurumu { Teklif, Kabul, Bitti, Kacti }
    public enum SiparisDurumu { Yolda, Kapida, Acildi }
    public enum VakaTuru { PcTesti, FarkliTamir, Oturum, YazilimArizasi, Tamir, FiyatKaydi, Haber, YzIslemi }
    public enum EgitimAyari { Temkinli, Dengeli, Cesur }
    public enum Yetki { Kapali, Oner, BanaSor, KendinYap }
    public enum OneriDurumu { Bekliyor, Kabul, Ret, SuresiDoldu }
    public enum HisseDonemi { Yatay, Yukselen, Dusen, Dalgali }

    public struct Sonuc
    {
        public bool ok; public string neden;
        public static Sonuc Tamam => new Sonuc { ok = true, neden = "" };
        public static Sonuc Hata(string neden) => new Sonuc { ok = false, neden = neden };
    }

    /// Katalog satırı; kaydedilmez.
    public sealed class ParcaModeli
    {
        public string id = "", ad = "", aciklama = "", renk = "#888888";
        public ParcaTuru tur;
        public int fiyat, kademe;            // kademe 1 en ucuz
        public string soket = "";            // anakart, işlemci
        public string bellekTuru = "";       // anakart, bellek
        public int watt;                     // tüketim
        public int kapasiteWatt;             // güç kaynağı
        public int boyMm;                    // ekran kartı
        public int enFazlaKartBoyu;          // kasa
        public float guc;                    // işlemci ve kart: FPS; bellek: çarpan; soğutucu ve disk: puan
        public float yzGucu;                 // kart
        public int kartBellegiGB;            // kart
    }

    [Serializable] public class Parca
    {
        public int id; public string modelId = ""; public ParcaYeri yer; public int yerId; // pc, masa ya da sipariş kimliği
        public float saglik = 1f; public bool ikinciEl; public KusurTuru kusur; public bool kusurBiliniyor;
        public bool musterinin;              // tamir müşterisine ait, satılamaz
    }

    [Serializable] public class Bilgisayar
    {
        public int id; public string ad = ""; public PcYeri yer; public int masaId; public int isId; // isId: tamir müşterisinin PC'si
        public int[] parcaIdler = new int[8];   // ParcaTuru 0..7
        public bool sistemKurulu; public ArizaTuru ariza; public bool arizaBiliniyor; public string belirti = "";
        public List<string> moduller = new List<string>(); // araştırma id'leri, toplam 3 yuva
        public KartGorevi geceGorevi;            // Musteri: gececiye açık
        public bool gunduzEgitimde;              // true ise gündüz müşteriye kapalı, eğitimde
        public int sonTestGunu;
        public float calismaSaati;
        /// Önceden belirlenen arıza (0 = yok). Arayüz GÖSTERMEZ; arıza tahmini buradan gerçek isabeti oranında öğrenir.
        public int planArizaGunu; public float planArizaDakika; public ArizaTuru planAriza;
    }

    [Serializable] public class Masa
    {
        public int id; public int ekranId, klavyeId; public int pcId; public int musteriId;
    }

    [Serializable] public class Musteri
    {
        public int id; public string ad = ""; public MusteriTipi tip; public MusteriDurumu durum; public int masaId;
        public float istenenDakika, kalanDakika, sabir; public int enAzFps; public float memnuniyet = 0.7f; public string replik = "";
        public int ucret, bahsisYuzde;
        public int gorunus;                       // 0..5 görünüm çeşidi
        public bool grup;
    }

    [Serializable] public class IsTalebi
    {
        public int id; public IsTuru tur; public IsDurumu durum; public string musteriAd = "", metin = "";
        public int ucret, enAzFps, sonGun, pcId; public int geldigiGun; public float gecerliDakika;
        public ArizaTuru gercekAriza;
    }

    [Serializable] public class Ilan
    {
        public int id; public string modelId = "", satici = "", metin = ""; public int istenen, enDusuk; public float saglik;
        public KusurTuru kusur; public int pazarlikHakki, sonGun; public string cevap = "";
    }

    [Serializable] public class Siparis
    {
        public int id; public List<string> modelIdler = new List<string>(); public int varisGun; public float varisDakika;
        public SiparisDurumu durum; public int tutar;
    }

    [Serializable] public class GunKaydi
    {
        public int gun, kafeGeliri, tamirGeliri, satisGeliri, geceGeliri, yzGeliri, borsaKari, parcaGideri, sabitGider, elektrikGideri, faiz;
        public int saatUcreti, yardimIsleri;
        public int donanimTeklifDakika; // 0 = bugün bekleyen teklif yok
        public int musteriSayisi, kaybedilen; public float ortalamaMemnuniyet;
        public int Net => kafeGeliri + tamirGeliri + satisGeliri + geceGeliri + yzGeliri + borsaKari - parcaGideri - sabitGider - elektrikGideri - faiz;
    }

    /// Katalog satırı; kaydedilmez.
    public sealed class ArastirmaTanimi
    {
        public string id = "", ad = "", aciklama = "", gorunenSonuc = "";
        public int evre, bellekGB, yuva; public float kartSaat, yuk;
        public VakaTuru vaka; public int enAzVaka; public string sartMetni = "";
        public bool yetkiAlir;                    // günlük işte çalışan YZ mi
    }

    [Serializable] public class ArastirmaDurumu
    {
        public string id = ""; public bool bitti; public string takmaAd = "";
        public float gercekIsabet;                // 0..1, arayüz GÖSTERMEZ
        public float egitimPuani;                 // 0..1, gösterilir
        public float tahminAlt, tahminUst;        // SinavYap sonucu, 0 = bilinmiyor
        public int sonAcikGun;
        public int dogru, toplam; public Yetki yetki; public int bittigiGun; public int surum;
    }

    [Serializable] public class Egitim
    {
        public bool aktif; public string arastirmaId = ""; public bool tazeleme; public EgitimAyari ayar; public int kayitYuzde;
        public float gerekenKS, yapilanKS, kayitliKS; public float patlamaKS = -1f; public int patlamaSayisi;
        public bool durduruldu; public string sonMesaj = "";
        public List<float> egitimEgrisi = new List<float>();   // en çok 60 nokta, 0..1
        public List<float> sinavEgrisi = new List<float>();    // gürültülü doğrulama eğrisi
    }

    [Serializable] public class Oneri
    {
        public int id; public string arastirmaId = "", metin = ""; public OneriDurumu durum; public float sonDakika; public int gun;
        public int hedefId; public float deger; public string ek = ""; public bool dogruMu;
    }

    [Serializable] public class YzDurumu
    {
        public int[] vakalar = new int[8]; public List<int> tamirCesitleri = new List<int>();
        public List<ArastirmaDurumu> arastirmalar = new List<ArastirmaDurumu>(); public Egitim egitim = new Egitim();
        public List<Oneri> oneriler = new List<Oneri>(); public string mirasId = "";
        public int kisiselKartParcaId;            // 0 ise fabrika kartı (0,6 güç, 6 GB)
        public int talepTahmini; public int talepTahminGunu;
    }

    [Serializable] public class Hisse
    {
        public string kod = "", ad = ""; public float fiyat, acilis; public HisseDonemi donem; public int donemSonu;
        public List<float> gunIci = new List<float>(); public List<float> kapanislar = new List<float>(); // en çok 90
        public float haberEtkisi; public int adet; public float ortalamaMaliyet; public int botAdet; public float botMaliyet;
    }

    [Serializable] public class Haber { public int gun; public float dakika; public string kod = "", metin = ""; public bool olumlu, dogru; }

    [Serializable] public class BorsaDurumu
    {
        public List<Hisse> hisseler = new List<Hisse>(); public List<Haber> haberler = new List<Haber>();
        public int botButce; public float botNakit; public float botGunBasi; public float botZararSiniri = 0.03f; public bool botDurdu; public float botToplamKar;
        public float sonTik;
    }

    [Serializable] public class SabahRaporu
    {
        public bool var; public int gun; public GunKaydi dun = new GunKaydi(); public List<string> satirlar = new List<string>();
        public bool bayildi;
    }

    [Serializable] public class Durum
    {
        public int sonGarajNo;
        public int surum = 1; public uint tohum = 1; public int sonrakiId = 1;
        public int gun = 1; public float dakika = 480f; public bool dukkanAcik = true;
        public int para, borc, sinirAsimGunu; public bool batti; public string batisNedeni = "";
        public int saatUcreti = 60; public float itibar = 0.5f; public float yorgunluk;
        public bool sigortaAtik; public int hatWatt = 1500; public bool ilkKargoKullanildi;
        public List<Parca> parcalar = new List<Parca>(); public List<Bilgisayar> pcler = new List<Bilgisayar>();
        public List<Masa> masalar = new List<Masa>(); public List<Musteri> musteriler = new List<Musteri>();
        public List<IsTalebi> isler = new List<IsTalebi>(); public List<Ilan> ilanlar = new List<Ilan>();
        public List<Siparis> siparisler = new List<Siparis>(); public List<string> kaliplar = new List<string>(); // 8 modelId, '|' ile
        public GunKaydi bugun = new GunKaydi(); public List<GunKaydi> gecmis = new List<GunKaydi>();
        public SabahRaporu sabah = new SabahRaporu();
        public YzDurumu yz = new YzDurumu(); public BorsaDurumu borsa = new BorsaDurumu();
    }

    public enum OlayTuru
    {
        Bilgi, Uyari, Para, KargoGeldi, MusteriGeldi, MusteriOturdu, MusteriOdedi, MusteriKacti, PcArizalandi, PcOnarildi,
        SigortaAtti, EgitimPatladi, EgitimBitti, YeniOneri, YeniIs, IsBitti, HaberGeldi, GunBasladi, Haciz, Batis
    }

    /// Ekrana ve sese giden olay; kaydedilmez.
    public struct OyunOlayi { public OlayTuru tur; public string metin; public int hedefId; public int miktar; }

    public struct PcOlcumu
    {
        public bool calisir; public int fps; public string darbogaz; public int watt; public string neden; public float yzGucu; public int kartBellegiGB;
    }

    public struct YzKapasitesi { public float toplam, calistirma, egitim; public int enBuyukBellekGB; }
}
