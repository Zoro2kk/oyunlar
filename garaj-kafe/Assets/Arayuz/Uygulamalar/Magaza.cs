using System.Collections.Generic;
using System.Linq;
using System.Text;
using Kafe.Motor;
using UnityEngine;
using UnityEngine.UIElements;

namespace Kafe.Arayuz
{
    public sealed class Magaza : Uygulama
    {
        public override string Ad => "Mağaza"; public override IkonTuru Simge => IkonTuru.Magaza; public override Vector2 Boyut => new Vector2(1640, 880);
        readonly List<string> sepet = new List<string>(); List<Uyum.Satir> denetim; int denetimFps;
        int bakis, tur = -1; bool hizli;

        public Magaza()
        {
            var ust = Kok.Kutu("satir ust-serit");
            Bol(ust, () => "" + (B.D?.siparisler.Count(s => s.durum != SiparisDurumu.Acildi) ?? 0), b =>
            {
                int yolda = B.D?.siparisler.Count(s => s.durum != SiparisDurumu.Acildi) ?? 0;
                b.Secenek(b.Kutu, new[] { "Ürünler", "Depom", yolda > 0 ? $"Kargolar ({yolda})" : "Kargolar" }, () => bakis, i => bakis = i);
            });
            var ana = Kok.Kutu("satir buyu");
            var turler = ana.Kutu("yan-liste");
            Bol(turler, () => "t", b =>
            {
                b.Canli(() => turler.Goster(bakis != 2));   // kargo listesinde tür süzgeci işe yaramaz
                void Ekle(string ad, int no) { var t = b.Kutu.Tus(ad, () => tur = no, "dugme-liste"); b.Canli(() => t.Secili(tur == no)); }
                Ekle("Hepsi", -1); for (int i = 0; i <= (int)ParcaTuru.MasaSeti; i++) Ekle(Yazilar.Ad((ParcaTuru)i), i);
            });
            var orta = ana.Kaydir("buyu");
            Bol(orta.contentContainer, ListeImza, ListeKur);
            var sag = ana.Kutu("yan-panel genis-panel"); var sk = sag.Kaydir("buyu");
            Bol(sk.contentContainer, () => string.Join(",", sepet) + "|" + hizli + "|" + (denetim?.Count ?? -1) + denetimFps + "|" + FiyatToplam(), SepetKur);
            var alt = sag.Kutu("panel-alt");
            Bol(alt, () => "" + (sepet.Count == 0), b =>
            {
                if (sepet.Count > 0) b.Yazi(b.Kutu, () => "Ürünler " + Yazilar.Para(FiyatToplam()) + ", kargo " + (B.O.KargoUcreti(hizli) == 0 ? "ücretsiz" : Yazilar.Para(B.O.KargoUcreti(hizli))));
                if (sepet.Count > 0) b.Yazi(b.Kutu, () => Yazilar.Para(FiyatToplam() + B.O.KargoUcreti(hizli)), "etiket etiket-buyuk tabela");
                var t = b.Kutu.Tus("Siparişi ver", Siparis, "dugme-ana dugme-buyuk");
                b.Canli(() =>
                {
                    int eksik = FiyatToplam() + B.O.KargoUcreti(hizli) - B.D.para;
                    t.Durum(sepet.Count > 0 && eksik <= 0, sepet.Count == 0 ? "Sepet boş." : Yazilar.Para(eksik) + " eksiğin var." + (B.D.borc < B.O.BorcSiniri ? " Kasa'dan borç alabilirsin." : ""));
                });
            });
        }

        public override void YeniOyun() { base.YeniOyun(); sepet.Clear(); denetim = null; bakis = 0; tur = -1; hizli = false; }
        static int Fiyat(ParcaModeli m) { int f = B.O.GuncelFiyat(m.id); return f > 0 ? f : m.fiyat; }
        int FiyatToplam() => B.O == null ? 0 : sepet.Sum(id => { var m = Katalog.Bul(id); return m == null ? 0 : Fiyat(m); });
        List<ParcaModeli> SepetModelleri() => sepet.Select(Katalog.Bul).Where(m => m != null).ToList();
        void Degisti() { denetim = null; }

        void Siparis()
        {
            if (!B.Dene(B.O.SiparisVer(new List<string>(sepet), hizli), "Sipariş verildi. Kargoyu kapıda bekle.")) return;
            sepet.Clear(); denetim = null; bakis = 2;
        }

        static bool KendiPcVar => B.D.pcler.Any(p => p.isId == 0);   // tamire gelen PC sayılmaz

        string ListeImza()
        {
            var s = new StringBuilder().Append(bakis).Append('/').Append(tur).Append('/').Append(string.Join(",", sepet)).Append('/');
            if (B.O == null) return "";
            if (bakis == 0) s.Append(KendiPcVar).Append(B.D.masalar.Count).Append('/');
            if (bakis == 0) foreach (var m in Katalog.Parcalar) s.Append(Fiyat(m)).Append(',');
            else if (bakis == 1) foreach (var p in B.O.Depo()) s.Append(p.id).Append(':').Append(p.kusurBiliniyor).Append(',');
            else foreach (var k in B.D.siparisler) s.Append(k.id).Append((int)k.durum).Append(',');
            return s.ToString();
        }

        void ListeKur(Bolum b)
        {
            if (B.O == null) return;
            if (bakis == 0) UrunKur(b); else if (bakis == 1) DepoKur(b); else KargoKur(b);
        }

        void UrunKur(Bolum b)
        {
            var k = b.Kutu; var se = SepetModelleri();
            if (!KendiPcVar && tur == -1)
            {
                var o = k.Kutu("kart kart-bilgi"); o.Yazi("İlk bilgisayarın için", "baslik-3 kalin");
                o.Yazi("Hangi parçanın hangisine uyduğunu bilmiyorsan en ucuz uyumlu takımı sepete koyalım. Depondaki ve yoldaki uygun parçalar yeniden alınmaz. İstediğini sonra değiştirirsin.");
                o.Tus("Uyumlu takımı sepete koy", () =>
                {
                    var elde = Elde(); var set = Uyum.EnUcuzSet(elde); if (set.Count == 0) { B.Mesaj("Uygun takım bulunamadı.", true); return; }
                    sepet.Clear(); sepet.AddRange(set.Select(m => m.id).Where(id => !elde.Contains(id)));
                    foreach (var t in new[] { ParcaTuru.Ekran, ParcaTuru.KlavyeFare })
                    {
                        bool gerek = !elde.Any(id => Katalog.Bul(id)?.tur == t) && !B.D.masalar.Any(x => (t == ParcaTuru.Ekran ? x.ekranId : x.klavyeId) != 0);
                        var m = Katalog.Parcalar.Where(x => x.tur == t).OrderBy(Fiyat).FirstOrDefault(); if (gerek && m != null) sepet.Add(m.id);
                    }
                    Degisti(); B.Mesaj(sepet.Count == 0 ? "Takımın tamam, eksik parça yok." : elde.Count > 0 ? "Eksik parçalar sepette." : "Takım sepette.");
                }, "dugme-ana");
            }
            var liste = Katalog.Parcalar.Where(m => tur < 0 || (int)m.tur == tur).OrderBy(m => m.tur).ThenBy(Fiyat).ToList();
            if (tur >= 0) k.Yazi(Yazilar.NeIseYarar((ParcaTuru)tur), "aciklama");
            if (liste.Count == 0) k.Yazi("Bu rafta şu an ürün yok.", "bos");
            foreach (var m in liste)
            {
                var r = k.Kutu("kart satir");
                var renk = r.Kutu("renk"); if (ColorUtility.TryParseHtmlString(m.renk, out var c)) renk.style.backgroundColor = c;
                var o = r.Kutu("buyu");
                o.Yazi(m.ad, "baslik-3 kalin"); if (tur < 0) o.Yazi(Yazilar.Ad(m.tur), "soluk"); o.Yazi(Yazilar.Aciklama(m)); o.Yazi(Yazilar.Ozellik(m), "soluk");
                if (m.tur == ParcaTuru.MasaSeti && PcParcalari.MasaDolu) o.Yazi(PcParcalari.MasaDoluYazisi, "kotu");
                string n = Uyum.Catisma(m, se);
                if (n != "") o.Yazi("Sepetindekiyle uymaz. " + n, "kotu");
                else if (se.Count > 0 && m.tur is ParcaTuru.Kasa or ParcaTuru.Anakart or ParcaTuru.Islemci or ParcaTuru.Bellek or ParcaTuru.EkranKarti && se.Any(x => x.tur != m.tur))
                    o.Yazi("Sepetindekilerle uyuşuyor.", "iyi");
                var sag = r.Kutu("kart-sag"); sag.Yazi(Yazilar.Para(Fiyat(m)), "etiket tabela");
                var id = m.id; int adet = sepet.Count(x => x == id);
                sag.Tus(adet == 0 ? "Sepete ekle" : $"Sepette {adet}, bir daha ekle", () => { sepet.Add(id); Degisti(); });
            }
        }

        /// Depodaki kusuru bilinmeyen ya da kusursuz parçalar ile yoldaki siparişlerin modelleri.
        static HashSet<string> Elde() => new HashSet<string>(B.O.Depo().Where(p => !p.kusurBiliniyor || p.kusur == KusurTuru.Yok).Select(p => p.modelId)
            .Concat(B.D.siparisler.Where(s => s.durum != SiparisDurumu.Acildi).SelectMany(s => s.modelIdler)));

        /// Kasaya gerçekten giren tutarı söyler. Gizli kusur çıkarsa nedenini ve tutarı motorun uyarısı yazar.
        static void Sat(int id)
        {
            int tahmin = B.O.ParcaSatisDegeri(id), once = B.D.para; var s = B.O.ParcaSat(id); int gelen = B.D.para - once;
            B.Dene(s, gelen < tahmin ? $"{Yazilar.Para(tahmin)} bekliyordun, {Yazilar.Para(gelen)} geldi." : "Satıldı: " + Yazilar.Para(gelen) + ".");
        }

        void DepoKur(Bolum b)
        {
            var l = B.O.Depo().Where(p => p != null).Where(p => tur < 0 || (int)(Katalog.Bul(p.modelId)?.tur ?? 0) == tur).ToList();
            if (l.Count == 0) b.Kutu.Yazi("Depoda parça yok. Sipariş edip kargoyu açınca buraya düşer.", "bos");
            foreach (var p in l)
            {
                var m = Katalog.Bul(p.modelId); var r = b.Kutu.Kutu("kart satir"); var o = r.Kutu("buyu");
                o.Yazi(m?.ad ?? p.modelId, "baslik-3 kalin");
                if (m != null) o.Yazi(Yazilar.Ad(m.tur) + (Yazilar.Ozellik(m) == "" ? "" : ": " + Yazilar.Ozellik(m)), "soluk");
                o.Yazi("Sağlık " + Yazilar.Yuzde(p.saglik) + (p.ikinciEl ? ", ikinci el" : ""));
                if (p.ikinciEl && !p.kusurBiliniyor) o.Yazi("Fiyat tahminidir. Gizli kusuru çıkarsa daha azı ödenir.", "soluk");
                if (p.kusurBiliniyor && p.kusur != KusurTuru.Yok) o.Yazi("Bilinen kusur: " + Yazilar.Ad(p.kusur), "kotu");
                int id = p.id; var sag = r.Kutu("kart-sag");
                b.Yazi(sag, () => Yazilar.Para(B.O.ParcaSatisDegeri(id)), "etiket tabela");
                sag.Tus("Sat", () => Sat(id)).Onayli("Satılsın mı?").Durum(!p.musterinin, "Müşterinin parçası.");
            }
        }

        void KargoKur(Bolum b)
        {
            var l = B.D.siparisler.Where(s => s.durum != SiparisDurumu.Acildi).ToList();
            if (l.Count == 0) b.Kutu.Yazi("Yolda kargo yok.", "bos");
            foreach (var s in l)
            {
                var sip = s; var o = b.Kutu.Kutu("kart");
                o.Yazi(s.modelIdler.Count + " parça, " + Yazilar.Para(s.tutar), "baslik-3 kalin");
                b.Yazi(o, () => sip.durum == SiparisDurumu.Kapida ? "Kapıda duruyor. PC'den kalkıp koliyi aç."
                    : sip.varisDakika >= 1440f ? "Gece gelir, sabah kapıda olur." : sip.varisGun <= B.D.gun ? "Bugün " + Yazilar.Saat(sip.varisDakika) + " gibi gelir." : $"{sip.varisGun}. gün {Yazilar.Saat(sip.varisDakika)} gibi gelir.", s.durum == SiparisDurumu.Kapida ? "iyi" : "");
                foreach (var g in s.modelIdler.GroupBy(x => x)) o.Yazi(Yazilar.ModelAdi(g.Key) + (g.Count() > 1 ? " x" + g.Count() : ""), "soluk");
            }
        }

        void SepetKur(Bolum b)
        {
            var k = b.Kutu; k.Yazi("Sepet", "baslik-2 tabela"); if (B.O == null) return;
            if (sepet.Count == 0) k.Yazi("Boş. Soldan parça ekle.", "bos");
            foreach (var g in sepet.GroupBy(x => x).OrderBy(g => Katalog.Bul(g.Key)?.tur ?? 0))
            {
                var id = g.Key; var m = Katalog.Bul(id); var r = k.Kutu("satir sepet-satir");
                var o = r.Kutu("buyu"); o.Yazi(m?.ad ?? id, "kalin"); if (m != null) o.Yazi(Yazilar.Ad(m.tur) + ", " + Yazilar.Para(Fiyat(m)), "soluk");
                r.Tus("-", () => { sepet.Remove(id); Degisti(); }, "dugme-kucuk"); r.Yazi(g.Count().ToString(), "adet kalin");
                r.Tus("+", () => { sepet.Add(id); Degisti(); }, "dugme-kucuk");
            }
            if (sepet.Count > 0)
            {
                var r = k.Kutu("satir sarar"); r.Tus("Sepeti denetle", Denetle, "dugme-ana"); r.Tus("Sepeti boşalt", () => { sepet.Clear(); Degisti(); });
            }
            if (denetim != null)
            {
                var o = k.Kutu("kart"); bool iyi = denetim.All(x => x.iyi);
                o.Yazi(iyi ? "Bu PC çalışır" : "Bu PC böyle çalışmaz", "baslik-3 kalin " + (iyi ? "iyi" : "kotu"));
                foreach (var s in denetim) o.Yazi((s.iyi ? "Tamam: " : "Sorun: ") + s.metin, s.iyi ? "" : "kotu");
                if (denetimFps > 0) o.Yazi($"Oyunlarda yaklaşık {denetimFps} FPS verir. FPS, görüntünün saniyede kaç kez yenilendiğidir; çoksa oyun akıcıdır.");
            }
            k.Yazi("Kargo", "baslik-3 kalin");
            b.Secenek(k, new[] { "Normal", "Hızlı" }, () => hizli ? 1 : 0, i => hizli = i == 1);
            b.Yazi(k, () => $"Normal {Ucret(false)}, hızlı {Ucret(true)}. Hızlı kargo daha erken gelir.", "soluk");
        }
        static string Ucret(bool h) { int u = B.O.KargoUcreti(h); return u == 0 ? "ücretsiz" : Yazilar.Para(u); }

        void Denetle()
        {
            var l = SepetModelleri(); var depodan = new List<ParcaTuru>();
            for (int i = 0; i < Uyum.PcTurSayisi; i++)
            {
                var t = (ParcaTuru)i; if (Uyum.Turden(l, t) != null) continue;
                var p = B.O.Depo(t).Where(x => !(x.kusurBiliniyor && x.kusur == KusurTuru.Bozuk)).Select(x => Katalog.Bul(x.modelId)).Where(m => m != null).OrderBy(m => Uyum.Catisma(m, l) == "" ? 0 : 1).FirstOrDefault();
                if (p != null) { l.Add(p); depodan.Add(t); }
            }
            denetim = Uyum.Denetle(l, depodan); denetimFps = Uyum.Fps(l);
        }
    }
}
