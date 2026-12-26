using System.Collections.Generic;
using System.Linq;
using Kafe.Motor;
using Kafe.Ortak;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.UIElements;

namespace Kafe.Arayuz
{
    /// Yeni oyuncuya sıradaki tek hedef: ilk PC, ilk müşteri, ilk gece, ilk araştırma. Dördü bitince kaybolur.
    static class Yonlendirme
    {
        static readonly string[] Adlar = { "İlk PC'ni kur", "İlk müşterini oturt", "İlk geceyi uyu", "İlk araştırmanı başlat" };
        public static bool Acik { get => PlayerPrefs.GetInt("yonlendirme", 1) == 1; set => PlayerPrefs.SetInt("yonlendirme", value ? 1 : 0); }

        /// Tuşların yeri sabittir, üstünde yazan harf klavye düzenine göre değişir (F klavyede E'nin yerinde Ğ var).
        public static string Tuslar
        {
            get { var k = Keyboard.current; return $"{Harf(k?.wKey, "W")} {Harf(k?.aKey, "A")} {Harf(k?.sKey, "S")} {Harf(k?.dKey, "D")} yürü, Shift koş, {Kullan} kullan, Esc geri ve menü, 1, 2, 4 oyun hızı."; }
        }
        static string Kullan => Harf(Keyboard.current?.eKey, "E");
        static string Harf(KeyControl t, string yedek) => Yazilar.BuyukHarf(t?.displayName, yedek);

        /// Gece yarısına yaklaşınca geç yatmanın bedeli; erken saatte boş.
        public static string GecYazisi()
        {
            float t = B.D?.dakika ?? 0; if (t < Oyun.GunSonu - 60) return "";
            return t < Oyun.GunSonu ? "Gece yarısından sonra yatarsan gece kısalır, sabaha yorgun kalkarsın."
                : $"Şimdi yatarsan gece {Yazilar.Sure(Oyun.GunSonu + Oyun.GunBasi - t)} sürer, sabaha {Mathf.CeilToInt((t - Oyun.GunSonu) / 6f)} yorgunlukla kalkarsın.";
        }

        /// Gösterilecek hedef yoksa başlık boştur.
        public static (string baslik, string adim) Oku()
        {
            var d = B.D; if (d == null || d.batti || !Acik) return ("", ""); string adim = B.O.SiradakiAdim ?? "";
            // Tezgâh işi motorun rehberinden gelir; oyuncu başındaysa nasıl takılacağı, uzaktaysa nereye gideceği eklenir.
            bool basinda = B.Y.Mod == OyunModu.Toplama && B.O.TezgahtakiPc != null, tak = adim.EndsWith(" tak."), kur = adim.EndsWith("sistemi kur.");
            if (basinda && tak) adim += " Sürükle ya da çift tıkla."; else if (!basinda && (tak || kur)) adim = "Tezgâha dön. " + adim;
            bool musteri = d.musteriler.Any(m => m.durum == MusteriDurumu.Oturuyor) || B.O.Vaka(VakaTuru.Oturum) > 0 || d.gecmis.Any(g => g.musteriSayisi > 0);
            var bitti = new[] { musteri || d.pcler.Any(p => p.isId == 0 && p.yer == PcYeri.Masa), musteri, d.gun > 1, d.yz.egitim.aktif || d.yz.arastirmalar.Any(a => a.bitti) };
            int n = bitti.Count(x => x); if (n == 4) return basinda ? ("Tezgâh", adim) : ("", "");
            // Araştırma gece ilerler: başlatılabiliyorsa uykudan önce söylenir.
            bool hazir = !bitti[3] && B.O.EgitimBaslatilabilir("performans").ok; int i = bitti[0] && hazir && (musteri || !d.musteriler.Any(m => m.durum == MusteriDurumu.Kapida)) ? 3 : System.Array.IndexOf(bitti, false);
            // Motorun daha acil bir işi varsa (kargo, kapıdaki müşteri, kapalı dükkân, eksik PC) hedef cümlesi onu örtmez.
            bool bos = adim.StartsWith("Kapıyı takip et"), uyku = d.dakika >= Oyun.UykuBasi && (adim.EndsWith(" uyu.") || adim.Contains("uyuyup"));
            if (d.sigortaAtik || basinda || i <= 1 && (tak || kur)) { }   // motorun adımı yeter
            else if (i == 0 && d.pcler.Count == 0 && d.parcalar.Count == 0 && d.siparisler.Count == 0 && B.Y.Mod != OyunModu.KisiselPc) adim = "Masadaki bilgisayarına otur, Mağaza'dan ilk takımını sipariş et.";
            else if (i == 2 && bos && d.dakika < Oyun.UykuBasi) adim = "Müşterilerini ağırla. Saat 20.00'den sonra yatağına gidip uyu.";
            else if (i == 3 && hazir && (bos || uyku || adim.Contains("performans analizi"))) adim = "Kişisel PC'nde YZ Laboratuvarı'nı aç, Performans analizi eğitimini başlat.";
            else if (i == 3 && (bos || uyku) && !B.O.ArastirmaSarti("performans", out _, out _) && d.pcler.Any(p => p.isId == 0 && p.sistemKurulu && string.IsNullOrEmpty(p.belirti)))
                adim = $"Önce bir PC'yi test et: boştaki bir PC'ye bak, {Kullan} tuşuna bas, Test et'i seç.";
            return ($"{Adlar[i]} ({n} / 4 hedef tamam)", adim);
        }
    }

    /// Yürürken görünen küçük gösterge. Hiçbir parçası fareyi tutmaz.
    public sealed class Gosterge : Yuzey
    {
        readonly Label para, fark, borc, saat, ipucu, tus, hedef, adim, tuslar, kapali, gec, sigorta, yorgunYazi; readonly Label[] hiz = new Label[3]; readonly VisualElement ipucuKutu, adimKutu, yorgunKutu, nisan; readonly Cubuk yorgun;
        public Gosterge()
        {
            Kok.Sinif("ekran gosterge koyu"); var sol = Kok.Kutu("gosterge-sol"); var r = sol.Kutu("satir");
            para = r.Yazi("", "etiket etiket-buyuk tabela"); fark = r.Yazi("", "para-farki kalin"); borc = r.Yazi("", "gosterge-borc kalin");
            var z = sol.Kutu("satir gosterge-serit"); saat = z.Yazi("", "kalin gosterge-saat"); for (int i = 0; i < 3; i++) hiz[i] = z.Yazi((i == 0 ? 1 : i * 2) + "", "hiz kalin"); z.Yazi("hız", "soluk");
            yorgunKutu = sol.Kutu("gosterge-serit yorgun-kutu"); yorgunYazi = yorgunKutu.Yazi(""); yorgun = yorgunKutu.Ekle(new Cubuk("dilim-turuncu"));
            gec = sol.Yazi("", "gosterge-serit gosterge-gec");
            kapali = sol.Yazi("Dükkân kapalı", "gosterge-uyari gosterge-kapali kalin");
            sigorta = sol.Yazi("", "gosterge-uyari kalin");
            adimKutu = sol.Kutu("hedef"); hedef = adimKutu.Yazi("", "hedef-baslik kalin"); adim = adimKutu.Yazi(""); tuslar = adimKutu.Yazi(Yonlendirme.Tuslar, "soluk");
            nisan = Kok.Kutu("nisan-kap"); nisan.Kutu("nisan"); ipucuKutu = Kok.Kutu("ipucu-kap"); var ik = ipucuKutu.Kutu("satir ipucu"); tus = ik.Yazi("", "tus-kapagi kalin"); ipucu = ik.Yazi("", "");
            Kok.Agac(PickingMode.Ignore);
        }
        int sonPara, sonDakika, sonHiz; bool sonAcik, sonAtik; string sonIpucu;
        /// Her karede çağrılır: nişangâh ipucu hemen, para, saat ve hız değişince, sıradaki adım gibi pahalı satırlar yalnız vakti gelince yazılır.
        public void Izle(bool vakti)
        {
            var d = B.D; if (d == null) return;
            if (vakti || d.para != sonPara || (int)d.dakika != sonDakika || B.Y.ZamanHizi != sonHiz || d.dukkanAcik != sonAcik || d.sigortaAtik != sonAtik) { Yenile(false); return; }
            if (!ReferenceEquals(sonIpucu, B.Y.IpucuMetni) && sonIpucu != B.Y.IpucuMetni) Ipucu();
        }
        void Ipucu()
        {
            sonIpucu = B.Y.IpucuMetni; string m = sonIpucu ?? ""; int b = m.IndexOf("  "); bool tusVar = b > 0 && b <= 8;
            ipucuKutu.Goster(m != ""); tus.Goster(tusVar); if (tusVar) tus.Yaz(m.Substring(0, b)); ipucu.Yaz(tusVar ? m.Substring(b).Trim() : m);
        }
        public override void Yenile(bool zorla)
        {
            var d = B.D; if (d == null) return; sonPara = d.para; sonDakika = (int)d.dakika; sonHiz = B.Y.ZamanHizi; sonAcik = d.dukkanAcik; sonAtik = d.sigortaAtik; bool gez = B.Y.Mod == OyunModu.Gezinti; nisan.Goster(gez);
            para.Yaz(Yazilar.Para(d.para)); fark.YazGizle(B.ParaFarki); borc.Yaz("Borç " + Yazilar.Para(d.borc)); borc.Goster(d.borc > 0); saat.Yaz($"{d.gun}. gün {B.O.Saat}");
            for (int i = 0; i < 3; i++) hiz[i].EnableInClassList("hiz-secili", B.Y.ZamanHizi == (i == 0 ? 1 : i * 2));
            yorgun.Deger(d.yorgunluk / 100f).Uyari(d.yorgunluk > 70); yorgunYazi.Yaz(d.yorgunluk > 70 ? "Çok yorgunsun, yavaşladın" : "Yorgunluk"); sigorta.YazGizle(d.sigortaAtik ? "Sigorta attı. " + B.O.SiradakiAdim : ""); kapali.Goster(!d.dukkanAcik); gec.YazGizle(Yonlendirme.GecYazisi());
            // Dünya katmanı "E  Yatağa gir" biçiminde yazar: ilk parça tuş.
            ipucuKutu.EnableInClassList("ipucu-alt", !gez); Ipucu();
            var (h, a) = Yonlendirme.Oku(); hedef.Yaz(h); adim.YazGizle(a); bool ilkGun = gez && d.gun == 1; tuslar.Goster(ilkGun); if (ilkGun) tuslar.Yaz(Yonlendirme.Tuslar);
            adimKutu.Goster(h != "" && !d.sigortaAtik);   // sigorta uyarısı aynı adımı zaten söylüyor
        }
    }

    /// Akan bildirimler; aynı cümle üst üste gelirse sayısı artar.
    public sealed class Bildirimler
    {
        sealed class Kayit { public VisualElement Kutu; public Label Yazi; public string Metin; public int Adet = 1; public float Bitis; }
        public readonly VisualElement Kok = new VisualElement { pickingMode = PickingMode.Ignore }; readonly List<Kayit> l = new List<Kayit>();
        public Bildirimler() => Kok.Sinif("bildirimler koyu");

        public void Ekle(string metin, string sinif, float sure)
        {
            if (string.IsNullOrEmpty(metin)) return; float simdi = Time.unscaledTime; var ayni = l.Find(x => x.Metin == metin);
            if (ayni != null) { ayni.Adet++; ayni.Bitis = simdi + sure; ayni.Yazi.Yaz($"{metin} (x{ayni.Adet})"); return; }
            var k = Kok.Kutu("bildirim " + sinif); k.pickingMode = PickingMode.Ignore; l.Add(new Kayit { Kutu = k, Yazi = k.Yazi(metin), Metin = metin, Bitis = simdi + sure }); Kirp();
        }
        void Kirp() { while (l.Count > (B.Y != null && B.Y.Mod == OyunModu.KisiselPc ? 2 : 5)) Sil(0); }   // PC ekranında pencereleri örtmesin
        void Sil(int i) { l[i].Kutu.RemoveFromHierarchy(); l.RemoveAt(i); }
        public void Yenile() { Kirp(); for (int i = l.Count - 1; i >= 0; i--) if (Time.unscaledTime > l[i].Bitis) Sil(i); }
        public void Temizle() { while (l.Count > 0) Sil(0); }

        public void Olay(OyunOlayi o)
        {
            string s = "", m = o.metin ?? ""; float sure = 5f; var d = B.D; if (d == null) return;
            switch (o.tur)
            {
                case OlayTuru.GunBasladi: return;
                case OlayTuru.Para:
                    // "+60 TL" gibi yalın kasa hareketi etiketin yanında görünür; asıl cümle ardından gelen olaydadır.
                    B.ParaDegisti(o.miktar); bool yalin = true; foreach (char c in m.Replace("TL", "")) if (char.IsLetter(c)) yalin = false;
                    if (yalin) return; m += " " + Yazilar.IsaretliPara(o.miktar); break;
                case OlayTuru.YeniIs:
                    // Sabah hepsi birden gelir: tek satır yeter.
                    if (d.dakika < 482f) { m = "Yeni iş teklifleri var. Kişisel PC'nde İşler'e bak."; if (l.Exists(x => x.Metin == m)) return; } else m = "Yeni iş: " + m; break;
                case OlayTuru.MusteriGeldi: m = "Kapıda müşteri var: " + m; break;
                case OlayTuru.HaberGeldi: m = "Haber: " + m; break;
                case OlayTuru.YeniOneri:
                    var on = d.yz.oneriler.Find(x => x.id == o.hedefId); if (on != null && on.durum != OneriDurumu.Bekliyor) return;   // kendisi yaptı, sonucu ayrıca gelir
                    m = "YZ öneriyor: " + (on == null ? m : on.metin); break;
                case OlayTuru.Bilgi:
                    if (m.StartsWith("YZ •")) { var y = d.yz.oneriler.Find(x => x.id == o.hedefId); m = "YZ yaptı: " + (y == null ? m.Substring(4).Trim() : y.metin); } break;
                case OlayTuru.PcArizalandi: m = Yazilar.PcAdi(B.O.PcBul(o.hedefId)) + ": " + m; s = "bildirim-kotu"; sure = 8f; break;
                case OlayTuru.IsBitti: m += " " + Yazilar.IsaretliPara(o.miktar); s = "bildirim-iyi"; break;
                case OlayTuru.MusteriOdedi: case OlayTuru.EgitimBitti: case OlayTuru.PcOnarildi: s = "bildirim-iyi"; break;
                case OlayTuru.Uyari: case OlayTuru.MusteriKacti: case OlayTuru.SigortaAtti: case OlayTuru.EgitimPatladi: case OlayTuru.Haciz: case OlayTuru.Batis: s = "bildirim-kotu"; sure = 8f; break;
            }
            Ekle(m, s, sure);
        }
    }
}
