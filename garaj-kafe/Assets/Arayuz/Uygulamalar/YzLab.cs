using System.Collections.Generic;
using System.Linq;
using Kafe.Motor;
using UnityEngine;
using UnityEngine.UIElements;

namespace Kafe.Arayuz
{
    /// YZ Laboratuvarı. Gerçek isabet, patlama anı ve önerinin doğruluğu gizli bilgidir; burada okunmaz.
    public sealed class YzLab : Uygulama
    {
        public override string Ad => "YZ Laboratuvarı"; public override string KisaAd => "YZ Lab"; public override IkonTuru Simge => IkonTuru.Yz; public override Vector2 Boyut => new Vector2(1640, 880);
        public override string TanitimAnahtari => "yz";
        public override string[] Tanitim => new[]
        {
            "Yapay zekâ, dükkânda biriktirdiğin örneklere bakarak öğrenir; buna eğitim denir ve ekran kartını saatlerce çalıştırır.",
            "Arada ona hiç görmediği sorular sorulur, buna sınav denir: eğitimde iyi, sınavda kötüyse konuyu anlamamış, örnekleri ezberlemiştir.",
            "Eğitim yarıda patlarsa son kayıt noktasına döner; biten YZ de yanılabilir, ne kadar yetki vereceğine sen karar verirsin."
        };
        public override int Bekleyen => B.D?.yz.oneriler.Count(o => o.durum == OneriDurumu.Bekliyor) ?? 0;
        public static float Ilerleme(Egitim e) => e == null || e.gerekenKS <= 0 ? 0 : Mathf.Clamp01(e.yapilanKS / e.gerekenKS);

        /// Biten bir araştırmanın sınavı da motorda eğitim işi olarak yürür.
        public static bool SinavMi(Egitim e) => e != null && e.aktif && !e.tazeleme && (B.O?.ArastirmaDurumuBul(e.arastirmaId)?.bitti ?? false);
        static string IsAdi(Egitim e) => SinavMi(e) ? "Sınavda" : e.tazeleme ? "Tazeleniyor" : "Eğitiliyor";
        static readonly int[] Kayitlar = { 0, 10, 25 };
        static readonly string[] EvreAdlari = { "Kafeyi tanı", "İşi devret", "Donanımı zorla", "Dışarı açıl" };
        static readonly string[] YetkiAdlari = { "Kapalı", "Yalnız öner", "Bana sor", "Kendin yap" };
        int bakis; string secili = ""; EgitimAyari ayar = EgitimAyari.Dengeli; int kayit = 10; string adYazisi = "", adSahibi = "";
        readonly VisualElement arastirma, canli, oneriler, kartlar; CizgiGrafik grafik;

        public YzLab()
        {
            var ust = Kok.Kutu("satir ust-serit");
            Bol(ust, () => Bekleyen + "/" + (B.D?.yz.egitim.aktif ?? false), b =>
            {
                b.Secenek(b.Kutu, new[] { "Araştırmalar", B.D?.yz.egitim.aktif ?? false ? "Eğitim sürüyor" : "Eğitim", Bekleyen > 0 ? $"Öneriler ({Bekleyen})" : "Öneriler", "Kart gücü" }, () => bakis, i => bakis = i);
                var k = b.Kutu.Kutu("blok blok-genis blok-yz");
                b.Yazi(k, () => { var c = B.O?.Kapasite(false) ?? default; return c.calistirma > c.toplam + 0.0001f ? "Kart gücü yetmiyor, açık YZ'ler bekliyor. Birini kapat ya da kart ekle." : $"Kart gücü {Yazilar.Kesir(c.toplam)}: açık YZ'ler {Yazilar.Kesir(c.calistirma)}, eğitim {Yazilar.Kesir(c.egitim)}"; }, "kalin");
                var cb = k.Ekle(new Cubuk("dilim-turuncu", "dilim-mavi")); b.Canli(() => KapasiteYaz(cb, false));
            });
            var govde = Kok.Kutu("buyu");
            arastirma = govde.Kutu("satir buyu"); canli = govde.Kutu("buyu"); oneriler = govde.Kutu("buyu"); kartlar = govde.Kutu("buyu");
            Bol(arastirma.Kaydir("agac").contentContainer, AgacImza, AgacKur);
            Bol(arastirma.Kaydir("yan-panel genis-panel lab-detay").contentContainer, DetayImza, DetayKur);
            CanliKur();
            Bol(oneriler.Kaydir("buyu").contentContainer, () => B.D == null ? "" : string.Join("|", B.D.yz.oneriler.Select(o => o.id + "," + (int)o.durum)), OneriKur);
            Bol(kartlar.Kaydir("buyu").contentContainer, () => B.D == null ? "" : B.D.yz.kisiselKartParcaId + "/" + string.Join(",", B.O.Depo(ParcaTuru.EkranKarti).Select(p => p.id)) + "/" + string.Join(",", B.D.pcler.Select(p => p.id)) + "/" + string.Join(",", B.D.yz.arastirmalar.Select(a => (int)a.yetki)), KartKur);
        }
        public override void YeniOyun() { base.YeniOyun(); bakis = 0; secili = ""; ayar = EgitimAyari.Dengeli; kayit = 10; adSahibi = ""; }
        public override void Acildi() { if (B.D?.yz.egitim.aktif ?? false) bakis = 1; }
        public override void Yenile(bool zorla)
        {
            if (secili == "" && Arastirmalar.Hepsi.Count > 0) secili = Arastirmalar.Hepsi[0].id;
            arastirma.Goster(bakis == 0); canli.Goster(bakis == 1); oneriler.Goster(bakis == 2); kartlar.Goster(bakis == 3);
            base.Yenile(zorla); if (bakis == 1) GrafikYaz();
        }
        static void KapasiteYaz(Cubuk c, bool gece) { var k = B.O?.Kapasite(gece) ?? default; float t = Mathf.Max(0.01f, k.toplam); c.Deger(k.calistirma / t, k.egitim / t); }

        // --- Araştırma ağacı ---
        /// "Talep tahmini: Talep tahmini: ..." olmasın diye motorun metni zaten adla başlıyorsa ad eklenmez.
        public static string OneriMetni(Oneri o) => o.metin.StartsWith(Arastirmalar.Bul(o.arastirmaId)?.ad ?? "?") ? o.metin : Yazilar.YzAdi(o.arastirmaId) + ": " + o.metin;
        static bool Bitti(string id) => B.O.ArastirmaDurumuBul(id)?.bitti ?? false;
        /// Şartların ne kadarı tamam (0..1).
        static float Sart(ArastirmaTanimi t)
        {
            bool tamam = B.O.ArastirmaSarti(t.id, out int var, out int gerek); return tamam || gerek <= 0 ? 1f : Mathf.Clamp01(var / (float)gerek);
        }
        /// Motorun döndürdüğü sayının birimi; borsada geride olan koşul haber ya da fiyat kaydıdır.
        static string SartBirimi(ArastirmaTanimi t, int var, int gerek) => t.id switch
        {
            "dagitik" => "çalışan PC (bu PC dahil)", "sikistirma" => "biten araştırma",
            "borsa" when gerek != t.enAzVaka => Yazilar.Ad(VakaTuru.Haber),
            "ariza" when var > B.O.Vaka(t.vaka) => Yazilar.Ad(VakaTuru.Tamir),   // çeşitler tükenince her tamir sayılır
            _ => Yazilar.Ad(t.vaka)
        };
        static bool EvreAcik(ArastirmaTanimi t) => t.evre <= Mathf.Max(1, B.O.AcikEvre);
        string AgacImza() => B.O == null ? "" : secili + "/" + B.O.AcikEvre + "/" + B.D.yz.egitim.aktif + B.D.yz.egitim.arastirmaId + "/" + string.Join("|", B.D.yz.arastirmalar.Select(a => a.bitti + a.takmaAd));

        void AgacKur(Bolum b)
        {
            if (B.O == null) return; if (Arastirmalar.Hepsi.Count == 0) b.Kutu.Yazi("Araştırma listesi henüz boş.", "bos");
            for (int e = 1; e <= 4; e++)
            {
                int evre = e; var l = Arastirmalar.Hepsi.Where(t => t.evre == evre).ToList(); if (l.Count == 0) continue;
                var s = b.Kutu.Kutu("evre"); s.EnableInClassList("evre-kapali", evre > Mathf.Max(1, B.O.AcikEvre));
                s.Yazi($"{evre}. evre: {EvreAdlari[evre - 1]}", "baslik-3 kalin");
                if (evre > Mathf.Max(1, B.O.AcikEvre))
                {
                    int biten = Arastirmalar.Hepsi.Count(t => t.evre == evre - 1 && Bitti(t.id)), gerek = evre == 2 ? Ayar.Evre2Sarti : evre == 3 ? Ayar.Evre3Sarti : Ayar.Evre4Sarti;
                    s.Yazi($"{evre - 1}. evreden {gerek} araştırma bitince açılır. Şu an {biten} / {gerek}.", "soluk");
                }
                var r = s.Kutu("satir sarar");
                foreach (var t in l)
                {
                    var ta = t; var d = new Button(() => { secili = ta.id; B.Kirli = true; }); d.RemoveFromClassList("unity-button"); d.Sinif("dal"); r.Add(d);
                    d.EnableInClassList("dal-secili", secili == t.id); d.EnableInClassList("dal-bitti", Bitti(t.id));
                    d.Yazi(Yazilar.YzAdi(t.id), "kalin"); var c = new Cubuk();
                    b.Yazi(d, () =>
                    {
                        var eg = B.D.yz.egitim; if (eg.aktif && eg.arastirmaId == ta.id) return IsAdi(eg) + " " + Yazilar.Yuzde(Ilerleme(eg));
                        return Bitti(ta.id) ? "Bitti" : Sart(ta) >= 1f ? (EvreAcik(ta) ? "Örnekler tamam" : "Evre kapalı") : SartMetni(ta);
                    }, "soluk");
                    d.Add(c); b.Canli(() => { var eg = B.D.yz.egitim; c.Deger(eg.aktif && eg.arastirmaId == ta.id ? Ilerleme(eg) : Bitti(ta.id) ? 1f : Sart(ta)); });
                }
            }
        }

        static string SartMetni(ArastirmaTanimi t)
        {
            B.O.ArastirmaSarti(t.id, out int var, out int gerek); return $"{var} / {gerek} {SartBirimi(t, var, gerek)}";
        }

        // --- Seçili araştırma ---
        string DetayImza()
        {
            if (B.O == null) return ""; var d = B.O.ArastirmaDurumuBul(secili); var e = B.D.yz.egitim;
            return $"{secili},{d?.bitti},{d?.surum},{d?.takmaAd},{d?.tahminAlt},{d?.tahminUst},{e.aktif},{e.arastirmaId},{B.O.AcikEvre}";
        }

        void DetayKur(Bolum b)
        {
            var k = b.Kutu; var t = Arastirmalar.Bul(secili); if (B.O == null || t == null) { k.Yazi("Soldan bir araştırma seç.", "bos"); return; }
            var d = B.O.ArastirmaDurumuBul(t.id); var id = t.id;
            k.Yazi(Yazilar.YzAdi(id), "baslik-2 tabela"); if (d != null && !string.IsNullOrEmpty(d.takmaAd)) k.Yazi("Görevi: " + t.ad, "soluk");
            k.Yazi(t.aciklama); if (!string.IsNullOrEmpty(t.gorunenSonuc) && t.gorunenSonuc != t.aciklama) k.Yazi("Kazandırdığı: " + t.gorunenSonuc);
            if (B.D.yz.egitim.aktif && B.D.yz.egitim.arastirmaId == id) k.Tus("Eğitimi izle", () => bakis = 1, "dugme-ana");
            if (d != null && d.bitti) BitenKur(b, k, t, id); else if (!(B.D.yz.egitim.aktif && B.D.yz.egitim.arastirmaId == id)) SartKur(b, k, t);
        }

        void SartKur(Bolum b, VisualElement k, ArastirmaTanimi t)
        {
            k.Yazi("Başlamak için gerekenler", "baslik-3 kalin"); if (!string.IsNullOrEmpty(t.sartMetni)) k.Yazi(t.sartMetni, "soluk");
            b.Yazi(k, () => SartMetni(t)); var c = k.Ekle(new Cubuk()); b.Canli(() => c.Deger(Sart(t)));
            b.Yazi(k, () =>
            {
                bool tamam = B.O.ArastirmaSarti(t.id, out int v, out int gerek); int cok = gerek * 3;
                if (!tamam) return t.id == "borsa" ? $"Önce geride kalan {SartBirimi(t, v, gerek)} sayısını tamamla. Fiyatlar da haberler de günler geçtikçe birikir." : "Bunlar dükkânda iş yaptıkça birikir.";
                return v < cok ? $"Başlayabilirsin. {cok} {SartBirimi(t, v, gerek)} olana kadar her yenisi YZ'yi daha isabetli yapar, ezberlemesini zorlaştırır." : "Örneğin bol. Daha fazlası bir şey katmaz.";
            }, "soluk");
            b.Yazi(k, () =>
            {
                int g = B.O.Kapasite(false).enBuyukBellekGB, n = B.O.Kapasite(true).enBuyukBellekGB;
                return $"Ekran kartı belleği: {t.bellekGB} GB gerek. Eğitimdeki en büyük kart gündüz {g} GB, gece {n} GB." + (g < t.bellekGB && n >= t.bellekGB ? " Eğitim yalnız gece ilerler." : "");
            });
            if (t.bellekGB >= BuyukModelGB) k.Yazi($"Büyük model: eğitimin ilk {Yazilar.Yuzde(Ayar.ErkenBitirmeEsigi)} kısmında veriyi okumak yavaştır, çok güçlü kart o kısmı hızlandırmaz.", "soluk");
            AyarKur(b, k, t.id);
            var bas = k.Tus("Eğitimi başlat", () => { if (B.Dene(B.O.EgitimBaslat(t.id, ayar, kayit), "Eğitim başladı.")) bakis = 1; }, "dugme-ana dugme-buyuk");
            b.Canli(() => { var s = B.O.EgitimBaslatilabilir(t.id); bas.Durum(s.ok, string.IsNullOrEmpty(s.neden) ? "Şartlar henüz tamam değil." : s.neden); });
        }

        void AyarKur(Bolum b, VisualElement k, string id, float carpan = 1f)
        {
            k.Yazi("Nasıl eğitelim?", "baslik-3 kalin");
            b.Secenek(k, new[] { "Temkinli", "Dengeli", "Cesur" }, () => (int)ayar, i => ayar = (EgitimAyari)i);
            b.Yazi(k, () =>
            {
                var (sure, patlama) = Oyun.AyarEtkisi(ayar); float f = sure - 1f;
                return (ayar == EgitimAyari.Temkinli ? "Biraz daha isabetli olur. " : ayar == EgitimAyari.Dengeli ? "Ne acele ne ağır. " : "Daha az isabetli olur. ")
                    + (Mathf.Abs(f) < 0.005f ? "" : $"{Yazilar.Yuzde(Mathf.Abs(f))} daha {(f > 0 ? "uzun" : "kısa")} sürer. ") + $"Patlama ihtimali {Yazilar.Yuzde(patlama)}.";
            }, "soluk");
            k.Yazi("Kayıt noktası", "baslik-3 kalin");
            b.Secenek(k, new[] { "Kayıt alma", "Her %10", "Her %25" }, () => System.Array.IndexOf(Kayitlar, kayit), i => kayit = Kayitlar[i]);
            b.Yazi(k, () => kayit == 0 ? "Süre uzamaz. Eğitim patlarsa ya da elektrik giderse baştan başlarsın."
                : $"Süreyi {Yazilar.Yuzde(Oyun.KayitSureCarpani(kayit) - 1f)} uzatır. Aksilikte en çok {(kayit == 10 ? "onda" : "dörtte")} birini kaybedersin.", "soluk");
            b.Yazi(k, () =>
            {
                float ks = B.O.TahminiKartSaat(id, ayar, kayit) * carpan, g = carpan < 1f ? Gun(0, ks, Arastirmalar.Bul(id)) : B.O.TahminiGun(id, ayar, kayit);
                return $"Tahmini iş: {Yazilar.Kesir(ks)} kart-saat" + (g > 0 && g < 999 ? (g < 1 ? ". Bugünkü kartlarınla bir günden kısa sürer." : $". Bugünkü kartlarınla yaklaşık {Yazilar.Kesir(g)} gün sürer.") : ".");
            }, "kalin");
            k.Yazi("Kart-saat, en basit ekran kartının bir saatte yaptığı iştir. Güçlü kart aynı işi daha çabuk bitirir.", "soluk");
        }

        void BitenKur(Bolum b, VisualElement k, ArastirmaTanimi t, string id)
        {
            if (adSahibi != id) { adSahibi = id; adYazisi = B.O.ArastirmaDurumuBul(id)?.takmaAd ?? ""; }
            k.Yazi("Adı", "baslik-3 kalin"); var r = k.Kutu("satir"); r.Alan(adYazisi, 24, v => adYazisi = v, "buyu");
            r.Tus("Bu adı ver", () => { bool bos = adYazisi.Trim() == ""; if (B.Dene(B.O.AdVer(id, bos ? t.ad : adYazisi.Trim()), bos ? "Özgün adına döndü." : "Adı kaydedildi.")) adSahibi = ""; });

            k.Yazi("Ne kadar iyi?", "baslik-3 kalin");
            b.Yazi(k, () => { var d = B.O.ArastirmaDurumuBul(id); return $"Eğitim puanı {Yazilar.Yuzde(d?.egitimPuani ?? 0)}. Bu yalnız gördüğü örneklerdeki başarısı."; });
            b.Yazi(k, () => { var d = B.O.ArastirmaDurumuBul(id); return d == null || d.tahminUst <= 0 ? "Sınav yapılmadı. Görmediği örneklerde ne yapacağı belli değil." : $"Sınavda {Yazilar.Yuzde(d.tahminAlt)} ile {Yazilar.Yuzde(d.tahminUst)} arası doğru bildi."; });
            if (id == "borsa") k.Yazi("Bu sınav geçmiş fiyatlarla yapılır. Geçmişi ezberleyen bot burada iyi görünür, yarını yine bilemeyebilir.", "soluk");
            if (t.yetkiAlir) b.Yazi(k, () => { var d = B.O.ArastirmaDurumuBul(id); return d == null || d.toplam == 0 ? "Henüz gerçek işte denenmedi." : $"Gerçek işte {d.toplam} denemenin {d.dogru} tanesi doğru çıktı."; }, "kalin");
            if (t.yetkiAlir) k.Yazi("Dükkân değiştikçe bilgisi eskir: açık kaldığı her gün isabeti biraz düşer. Tazelemek bunu geri getirir.", "soluk");
            var si = k.Tus("Sınav yap", () => B.Dene(B.O.SinavYap(id), "Sınav başladı. Bitince sonucu burada görürsün."));
            b.Canli(() => si.Durum(!B.D.yz.egitim.aktif, "Kart şu an başka bir eğitim ya da sınavla dolu."));
            k.Yazi(Yazilar.Tam(Ayar.SinavKS) + " kart-saat harcar, kaba bir aralık verir.", "soluk");

            if (t.yetkiAlir)
            {
                k.Yazi("Yetkisi", "baslik-3 kalin");
                b.Secenek(k, YetkiAdlari, () => (int)(B.O.ArastirmaDurumuBul(id)?.yetki ?? 0), i => B.Dene(B.O.YetkiAyarla(id, (Yetki)i)));
                b.Yazi(k, () => (B.O.ArastirmaDurumuBul(id)?.yetki ?? Yetki.Kapali) switch
                {
                    Yetki.Kapali => "Çalışmıyor, kart gücü harcamıyor.", Yetki.Oner => "Yalnız fikrini söyler, hiçbir şeye dokunmaz.",
                    Yetki.BanaSor => "Yapmadan önce sorar. Kabul edersen yapar.", _ => "Sormadan yapar. Yanılırsa sonradan öğrenirsin."
                }, "soluk");
                if (t.yuk > 0) k.Yazi($"Açıkken {Yazilar.Kesir(t.yuk)} kart gücü kullanır.", "soluk");
            }
            if (t.yuva > 0) k.Yazi($"PC'ye takılan modüldür, {t.yuva} yuva kaplar. Kafe uygulamasında bir PC seçip tak." + (t.yetkiAlir ? " Çalışması için modülün takılı, yetkisinin açık olması gerekir." : ""));

            if (B.D.yz.egitim.aktif) { k.Yazi("Kart boşalınca buradan tazeleyebilirsin.", "soluk"); return; }
            AyarKur(b, k, id, Ayar.TazelemeOrani);
            k.Tus("Tazele", () => { if (B.Dene(B.O.Tazele(id, ayar, kayit), "Tazeleme başladı.")) bakis = 1; }, "dugme-ana");
        }

        // Motordaki veri okuma kuralı: büyük modelin ilk %70'i saatte en çok 1,8 temel kart-saat ilerler. Tazeleme ve sınav bu sınıra girmez.
        const int BuyukModelGB = Ayar.BuyukModelGB; const float OkumaHizi = Ayar.BuyukModelOkuma;
        static (float gunduz, float gece) Gucler(ArastirmaTanimi t)
        {
            var g = B.O.Kapasite(false); var n = B.O.Kapasite(true); int gb = t?.bellekGB ?? 0;
            return (g.enBuyukBellekGB >= gb ? g.egitim : 0, n.enBuyukBellekGB >= gb ? n.egitim : 0);
        }
        static float Gun(float yavas, float hizli, ArastirmaTanimi t, float sinir = float.PositiveInfinity)
        {
            var (g, n) = Gucler(t); if (g + n <= 0.01f) return float.PositiveInfinity;
            return yavas / (16 * Mathf.Min(g, sinir) + 8 * Mathf.Min(n, sinir)) + hizli / (16 * g + 8 * n);
        }

        /// Belleği yetmeyen ya da gücü kalmayan dilim (gündüz 16, gece 8 saat) sayılmaz.
        static string KalanSure(Egitim e, float kalan)
        {
            if (e.durduruldu) return "Eğitim duruyor."; if (B.D.sigortaAtik) return "Sigorta atık, eğitim bekliyor.";
            var t = Arastirmalar.Bul(e.arastirmaId); int gb = t?.bellekGB ?? 0; var kg = B.O.Kapasite(false); var kn = B.O.Kapasite(true);
            var (g, n) = Gucler(t); bool sinirli = gb >= BuyukModelGB && !e.tazeleme && !SinavMi(e);
            float yavas = sinirli ? Mathf.Max(0, Ayar.ErkenBitirmeEsigi * e.gerekenKS - e.yapilanKS) : 0, hizli = kalan - yavas;
            float sinir = sinirli ? OkumaHizi * e.gerekenKS / (t.kartSaat * (B.D.yz.mirasId == t.id ? 0.75f : 1f)) : float.PositiveInfinity;
            if (g <= 0.01f && n <= 0.01f) return kn.enBuyukBellekGB < gb ? $"Eğitimde {gb} GB bellekli kart yok, ilerlemiyor." : "Eğitime kart gücü kalmıyor, ilerlemiyor.";
            if (g <= 0.01f) return (kg.enBuyukBellekGB < gb ? $"Gündüz eğitimde {gb} GB bellekli kart yok" : "Gündüz eğitime kart gücü kalmıyor") + $", eğitim gece ilerler. Yaklaşık {Mathf.CeilToInt(Gun(yavas, hizli, t, sinir))} gece sürer.";
            float saat = yavas / Mathf.Min(g, sinir) + hizli / g; return saat <= 12f ? $"Şu anki güçle yaklaşık {Yazilar.Sure(saat * 60f)}." : $"Bugünkü kartlarınla yaklaşık {Yazilar.Kesir(Gun(yavas, hizli, t, sinir))} gün.";
        }

        // --- Canlı eğitim ---
        void CanliKur()
        {
            var sar = canli.Kutu("satir buyu"); var sol = sar.Kutu("buyu");
            Bol(sol.Kutu(), () => $"{B.D?.yz.egitim.aktif},{B.D?.yz.egitim.arastirmaId}", b =>
            {
                var e0 = B.D?.yz.egitim; if (e0 == null || !e0.aktif) { if (!string.IsNullOrEmpty(e0?.sonMesaj)) b.Kutu.Yazi("Son iş: " + e0.sonMesaj, "kalin"); b.Kutu.Yazi("Şu an eğitim yok. Araştırmalar sekmesinden birini başlat.", "bos"); return; }
                b.Yazi(b.Kutu, () => Yazilar.YzAdi(B.D.yz.egitim.arastirmaId) + " " + Yazilar.Kucuk(IsAdi(B.D.yz.egitim)), "baslik-2 tabela");
                b.Yazi(b.Kutu, () =>
                {
                    var e = B.D.yz.egitim; float kalan = Mathf.Max(0, e.gerekenKS - e.yapilanKS);
                    return $"{Yazilar.Yuzde(Ilerleme(e))} tamam. Kalan iş {Yazilar.Kesir(kalan)} kart-saat. " + KalanSure(e, kalan);
                }, "kalin");
                var c = b.Kutu.Ekle(new Cubuk()); b.Canli(() => c.Deger(Ilerleme(B.D.yz.egitim)));
                b.Yazi(b.Kutu, () => B.D.yz.egitim.sonMesaj ?? "");
            });
            var gk = sol.Kutu("kart buyu"); var le = gk.Kutu("satir");
            Kasa.Lejant(le, "Eğitim: gördüğü örneklerde başarı", "dilim-mavi"); Kasa.Lejant(le, "Sınav: hiç görmediği örneklerde başarı", "dilim-turuncu");
            grafik = gk.Ekle(new CizgiGrafik()); grafik.Sinif("buyu");
            gk.Yazi("Eğitimin ne kadarı geçti", "eksen-adi soluk");

            var sag = sar.Kaydir("yan-panel genis-panel");
            Bol(sag.contentContainer, () => $"{B.D?.yz.egitim.aktif},{B.D?.yz.egitim.durduruldu},{SinavMi(B.D?.yz.egitim)}", b =>
            {
                var k = b.Kutu; if (SinavMi(B.D?.yz.egitim)) { k.Yazi("Sınav sürüyor", "baslik-3 kalin"); k.Yazi("Hiç görmediği örnekler soruluyor. Sınav bitince kaba bir başarı aralığı çıkar. Grafik yalnız eğitimde çizilir."); k.Tus("Sınavı bırak", () => B.Dene(B.O.EgitimIptal(), "Sınav bırakıldı.")).Onayli("Bırakılsın mı?"); return; }
                k.Yazi("Grafiği okumak", "baslik-3 kalin");
                k.Yazi("İki çizgi birlikte yükseliyorsa YZ öğreniyor. Sınav çizgisi düşerken eğitim çizgisi yükseliyorsa örnekleri ezberliyor olabilir.");
                k.Yazi("Sınav çizgisi biraz oynaktır. Tek bir inişe değil, gidişe bak.", "soluk");
                var e0 = B.D?.yz.egitim; if (e0 == null || !e0.aktif) return;
                b.Yazi(k, () => { var e = B.D.yz.egitim; return e.kayitYuzde == 0 ? "Kayıt noktası kapalı." : $"Son kayıt: {Yazilar.Yuzde(e.gerekenKS > 0 ? e.kayitliKS / e.gerekenKS : 0)}. Aksilik olursa buraya dönülür."; }, "kalin");
                b.Yazi(k, () => { int n = B.D.yz.egitim.patlamaSayisi; return n == 0 ? $"Ayar: {Yazilar.Ad(B.D.yz.egitim.ayar)}. Hiç patlamadı." : $"Ayar: {Yazilar.Ad(B.D.yz.egitim.ayar)}. {n} kez patladı."; }, "soluk");
                var er = k.Tus("Erken bitir", () => B.Dene(B.O.ErkenBitir(), "Eğitim burada bitirildi."), "dugme-ana").Onayli("Burada bitsin mi?");
                b.Canli(() => er.Durum(Ilerleme(B.D.yz.egitim) >= Ayar.ErkenBitirmeEsigi, Yazilar.Yuzde(Ayar.ErkenBitirmeEsigi) + " olunca bitirebilirsin."));
                k.Yazi("Erken bitirirsen YZ şu anki haliyle işe başlar. Bazen sonuna kadar gitmekten iyidir.", "soluk");
                bool dur = e0.durduruldu; k.Tus(dur ? "Devam ettir" : "Durdur", () => B.Dene(B.O.EgitimDurdur(!dur), dur ? "Eğitim sürüyor." : "Eğitim durdu."));
                k.Tus("Vazgeç", () => B.Dene(B.O.EgitimIptal(), "Eğitim iptal edildi."), "dugme-tehlike").Onayli("Bütün ilerleme silinsin mi?");
            });
        }

        /// Motor eğrilere eğitimin her altmışta birinde bir nokta ekler.
        const int EgriNokta = 60;
        void GrafikYaz()
        {
            var e = B.D?.yz.egitim; if (e == null) return; bool egitim = e.aktif && !SinavMi(e); var dik = new List<(float, string)>();
            if (egitim) { dik.Add((Ayar.ErkenBitirmeEsigi, "Erken bitirme")); if (e.kayitliKS > 0 && e.gerekenKS > 0) dik.Add((Mathf.Clamp01(e.kayitliKS / e.gerekenKS), "Son kayıt")); }
            grafik.Yukle(new[]
            {
                new CizgiGrafik.Seri { Ad = "Eğitim", Renk = Renkler.Mavi, D = egitim ? e.egitimEgrisi : new List<float>(), IlkX = 1f / EgriNokta, SonX = e.egitimEgrisi.Count / (float)EgriNokta },
                new CizgiGrafik.Seri { Ad = "Sınav", Renk = Renkler.Turuncu, D = egitim ? e.sinavEgrisi : new List<float>(), IlkX = 1f / EgriNokta, SonX = e.sinavEgrisi.Count / (float)EgriNokta }
            }, 0f, 1f, Yazilar.Yuzde, x => "Eğitimin " + Yazilar.Yuzde(x) + " noktası", new[] { (0f, "%0"), (0.25f, "%25"), (0.5f, "%50"), (0.75f, "%75"), (1f, "%100") }, dik);
        }

        // --- Öneriler ve kartlar --- (Oneri.ek motorun iç notudur, gösterilmez)
        void OneriKur(Bolum b)
        {
            if (B.D == null) return; var l = B.D.yz.oneriler; var bek = l.Where(o => o.durum == OneriDurumu.Bekliyor).ToList();
            if (bek.Count == 0) b.Kutu.Yazi("Bekleyen öneri yok. Bir YZ'ye yetki verince fikirleri buraya düşer.", "bos");
            foreach (var o in bek)
            {
                var on = o; int id = o.id; var r = b.Kutu.Kutu("kart satir"); var a = r.Kutu("buyu"); a.Yazi(Yazilar.YzAdi(o.arastirmaId), "baslik-3 kalin"); a.Yazi(o.metin);
                b.Yazi(a, () => on.sonDakika > 0 && on.gun == B.D.gun ? "Saat " + Yazilar.Saat(on.sonDakika) + " olunca süresi dolar." : "", "soluk");
                bool yalnizBilgi = B.O.ArastirmaDurumuBul(o.arastirmaId)?.yetki == Yetki.Oner; var s = r.Kutu("kart-sag");
                if (yalnizBilgi) { a.Yazi("Yalnız öneriyor. Uygun bulursan kendin yap ya da yetkisini artır.", "soluk"); s.Tus("Gördüm", () => B.Dene(B.O.OneriCevapla(id, false))); continue; }
                if (o.arastirmaId is "ariza" or "talep" or "rakip") { s.Tus("Gördüm", () => B.Dene(B.O.OneriCevapla(id, true))); continue; }   // yalnız haber verir, uygulanacak iş yok
                s.Tus("Kabul et", () => B.Dene(B.O.OneriCevapla(id, true), "Kabul edildi."), "dugme-ana"); s.Tus("Reddet", () => B.Dene(B.O.OneriCevapla(id, false), "Reddedildi."));
            }
            var eski = l.Where(o => o.durum != OneriDurumu.Bekliyor).Reverse().Take(12).ToList(); if (eski.Count == 0) return;
            b.Kutu.Yazi("Öncekiler", "baslik-3 kalin");
            foreach (var o in eski) b.Kutu.Yazi($"{o.gun}. gün, {Yazilar.YzAdi(o.arastirmaId)}: {o.metin} ({(o.durum == OneriDurumu.Kabul ? "uygulandı" : o.durum == OneriDurumu.Ret ? "uygulanmadı" : "süresi doldu")})", "soluk");
        }

        void KartKur(Bolum b)
        {
            if (B.D == null) return; var k = b.Kutu;
            k.Yazi("Kart gücü nereye gidiyor?", "baslik-2 tabela"); k.Yazi("Açık YZ'ler çalışmak için güç ister. Eğitim, onlardan kalan güçle ilerler.");
            foreach (bool g in new[] { false, true })
            {
                bool gece = g; b.Yazi(k, () => { var c = B.O.Kapasite(gece); return $"{(gece ? "Gece" : "Gündüz")}: toplam {Yazilar.Kesir(c.toplam)}, açık YZ'ler {Yazilar.Kesir(c.calistirma)}, eğitim {Yazilar.Kesir(c.egitim)}"; }, "kalin");
                var cb = k.Ekle(new Cubuk("dilim-turuncu", "dilim-mavi")); b.Canli(() => KapasiteYaz(cb, gece));
            }
            var le = k.Kutu("satir"); Kasa.Lejant(le, "Açık YZ'ler", "dilim-turuncu"); Kasa.Lejant(le, "Eğitim", "dilim-mavi");
            k.Yazi("Bu bilgisayarın kartı", "baslik-3 kalin"); var takili = B.O.ParcaBul(B.D.yz.kisiselKartParcaId);
            k.Yazi(takili == null ? $"Fabrika çıkışı kart: YZ gücü {Yazilar.Kesir(Ayar.FabrikaGucu)}, bellek {Ayar.FabrikaBellekGB} GB." : KartYazisi(takili) + KisiselSinir(takili));
            if (takili != null) k.Tus("Kartı çıkar, depoya koy", () => B.Dene(B.O.KisiselKartCikar(), "Kart depoda. Bu PC fabrika kartıyla çalışıyor."));
            k.Yazi($"Bu PC'nin kasası küçük: en çok {Ayar.KisiselBellek} GB kart alır, YZ gücü de {Yazilar.Kesir(Ayar.KisiselGuc)} üstüne çıkmaz.", "soluk");
            var depo = B.O.Depo(ParcaTuru.EkranKarti); if (depo.Count == 0) k.Yazi("Depoda takılacak ekran kartı yok.", "soluk");
            foreach (var p in depo)
            {
                int id = p.id; bool sigar = (Katalog.Bul(p.modelId)?.kartBellegiGB ?? 0) <= Ayar.KisiselBellek; var r = k.Kutu("satir ic-satir"); r.Yazi(KartYazisi(p) + KisiselSinir(p), "buyu");
                r.Tus("Bu PC'ye tak", () => B.Dene(B.O.KisiselKartTak(id), "Kart takıldı."), "dugme-ana").Durum(sigar, $"En çok {Ayar.KisiselBellek} GB sığar, garaj PC'sine tak.");
            }
            k.Yazi("Garajdaki PC'ler", "baslik-3 kalin");
            k.Yazi($"Toplam güç, kartların düz toplamı değildir: birlikte eğitim yapan kartlar sürekli birbirini bekler, bu yüzden her yeni kart bir öncekinden az katar. Yalnız gece \"{PcParcalari.GorevAdlari[(int)KartGorevi.Calistirma]}\" görevindeki kart gücünün tamamını verir.", "soluk"); if (B.D.pcler.Count(p => p.isId == 0) == 0) k.Yazi("Henüz yok.", "soluk");
            foreach (var pc in B.D.pcler.Where(p => p.isId == 0))
            {
                int id = pc.id; b.Yazi(k, () => { var o = B.O.Olc(id); var p = B.O.PcBul(id); return p == null ? "" : $"{Yazilar.PcAdi(p)}: YZ gücü {Yazilar.Kesir(o.yzGucu)}, {o.kartBellegiGB} GB. Gece görevi: {PcParcalari.GorevAdlari[(int)p.geceGorevi]}{(p.gunduzEgitimde ? ", gündüz de eğitimde" : "")}."; });
            }
            k.Yazi("Görevleri Kafe uygulamasından değiştirirsin.", "soluk");
        }
        /// Kart kişisel PC'nin sınırını aşıyorsa orada kaç sayılacağı.
        static string KisiselSinir(Parca p) { var m = Katalog.Bul(p.modelId); return m != null && m.kartBellegiGB <= Ayar.KisiselBellek && m.yzGucu > Ayar.KisiselGuc ? $". Bu PC'de gücü {Yazilar.Kesir(Ayar.KisiselGuc)} sayılır" : ""; }
        static string KartYazisi(Parca p) { var m = Katalog.Bul(p.modelId); return m == null ? p.modelId : $"{m.ad}: YZ gücü {Yazilar.Kesir(m.yzGucu)}, bellek {m.kartBellegiGB} GB"; }
    }
}
