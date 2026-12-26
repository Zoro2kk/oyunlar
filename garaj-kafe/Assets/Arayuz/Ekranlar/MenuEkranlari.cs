using System.Linq;
using Kafe.Motor;
using Kafe.Ortak;
using UnityEngine;
using UnityEngine.UIElements;

namespace Kafe.Arayuz
{
    static class Ayarlar
    {
        public static void Kur(VisualElement k)
        {
            void Kaydirac(string ad, float alt, float ust, System.Func<float> oku, System.Action<float> yaz, System.Func<float, string> bicim)
            {
                var r = k.Kutu("ayar-satir"); var y = r.Kutu("satir"); y.Yazi(ad, "buyu"); var d = y.Yazi(bicim(oku()), "kalin");
                var s = r.Ekle(new Slider(alt, ust) { value = oku() }); s.Sinif("kaydirac"); s.RegisterValueChangedCallback(e => { yaz(e.newValue); d.Yaz(bicim(e.newValue)); });
            }
            Kaydirac("Ses", 0f, 1f, () => B.Y.SesDuzeyi, v => B.Y.SesDuzeyi = v, Yazilar.Yuzde);
            Kaydirac("Fare hızı", 0.2f, 3f, () => B.Y.FareHassasiyeti, v => B.Y.FareHassasiyeti = v, v => Yazilar.Kesir(v) + " kat");
            k.Yazi("Tuşlar", "kalin"); k.Yazi(Yonlendirme.Tuslar, "soluk");
            var h = k.Kutu("ayar-satir satir"); h.Yazi("Yeni oyuncu hedefleri", "buyu"); Tus t = null; string Ad() => Yonlendirme.Acik ? "Açık" : "Kapalı";
            t = h.Tus(Ad(), () => { Yonlendirme.Acik = !Yonlendirme.Acik; t.Metin(Ad()).Secili(Yonlendirme.Acik); }).Secili(Yonlendirme.Acik);
        }
    }

    public sealed class AnaMenu : Yuzey
    {
        bool onay, ayar;
        public AnaMenu()
        {
            Kok.Sinif("ekran menu"); var sol = Kok.Kutu("menu-sol koyu");
            // Dükkân camındaki kesme folyo yazı: oyunun adı bir tabela.
            var t = sol.Kutu("tabela-levha"); t.Yazi("GARAJ", "tabela-ad tabela"); t.Yazi("KAFE", "tabela-ad tabela"); t.Yazi($"İnternet, oyun, tamir. Saati {Ayar.Saat} TL.", "tabela-alt kalin");
            Bol(sol.Kutu("menu-dugmeler"), () => $"{onay},{ayar},{B.Y != null && B.Y.KayitVar}", Kur);
        }
        public override void Acildi() { onay = ayar = false; base.YeniOyun(); }
        static void Basla() { PlayerPrefs.DeleteKey("tanitim.yz"); PlayerPrefs.DeleteKey("tanitim.borsa"); B.Y.YeniOyun(); }

        void Kur(Bolum b)
        {
            var k = b.Kutu; if (B.Y == null) return; bool kayit = B.Y.KayitVar;
            if (onay)
            {
                k.Yazi("Kayıtlı bir oyunun var", "baslik-2 tabela"); k.Yazi("Yeni oyuna başlarsan ilk kayıtta eskisinin yerine geçer. Eski dükkânına bir daha dönemezsin.");
                k.Tus("Yeni oyuna başla", Basla, "dugme-tehlike dugme-buyuk"); k.Tus("Vazgeç", () => onay = false, "dugme-buyuk"); return;
            }
            if (ayar) { k.Yazi("Ayarlar", "baslik-2 tabela"); Ayarlar.Kur(k); k.Tus("Geri", () => ayar = false, "dugme-buyuk"); return; }
            if (kayit) k.Tus("Devam et", () => B.Dene(B.Y.Yukle()), "dugme-ana dugme-buyuk");
            k.Tus("Yeni oyun", () => { if (kayit) onay = true; else Basla(); }, "dugme-buyuk" + (kayit ? "" : " dugme-ana"));
            k.Tus("Ayarlar", () => ayar = true, "dugme-buyuk"); k.Tus("Çıkış", Application.Quit, "dugme-buyuk");
        }
    }

    public sealed class DuraklatEkrani : Yuzey
    {
        bool ayar;
        public DuraklatEkrani()
        {
            Kok.Sinif("ekran perde ortala"); Bol(Kok.Kutu("levha koyu"), () => ayar + "", b =>
            {
                var k = b.Kutu; k.Yazi(ayar ? "Ayarlar" : "Oyun durdu", "baslik-1 tabela");
                if (ayar) { Ayarlar.Kur(k); k.Tus("Geri", () => ayar = false, "dugme-buyuk"); return; }
                k.Tus("Devam et", () => B.Y.ModaGec(OyunModu.Gezinti), "dugme-ana dugme-buyuk");
                k.Tus("Kaydet", () =>
                {
                    try { B.Y.Kaydet(); B.Mesaj("Oyun kaydedildi."); } catch (System.Exception e) { Debug.LogException(e); B.Mesaj("Kaydedilemedi. Diskte yer olduğundan emin ol.", true); }
                }, "dugme-buyuk");
                k.Tus("Ayarlar", () => ayar = true, "dugme-buyuk"); k.Tus("Kaydedip ana menüye dön", () => B.Y.AnaMenuyeDon(), "dugme-buyuk");
            });
        }
        public override void Acildi() => ayar = false;
    }

    /// Sabah: çizgili veresiye defteri.
    public sealed class SabahEkrani : Yuzey
    {
        public SabahEkrani()
        {
            Kok.Sinif("ekran perde ortala"); var d = Kok.Kutu("defter");
            Bol(d, () => B.D == null ? "" : B.D.gun + "/" + B.D.sabah.satirlar.Count, Kur);
        }
        void Kur(Bolum b)
        {
            if (B.D == null) return; var s = B.D.sabah; var g = s.dun; var k = b.Kutu;
            k.Yazi($"{(s.gun > 0 ? s.gun : B.D.gun)}. gün sabahı", "baslik-1 tabela");
            var r = k.Kutu("satir buyu"); var sol = r.Kutu("defter-sol"); sol.Yazi("Dünün hesabı", "baslik-2 kalin");
            void Satir(string ad, int v, string sinif = "") { if (v == 0 && sinif == "") return; var x = sol.Kutu("satir defter-satir"); x.Yazi(ad, "buyu " + sinif); x.Yazi(Yazilar.IsaretliPara(v), sinif); }
            Satir("Kafe", g.kafeGeliri); Satir("Gececi müşteriler", g.geceGeliri); Satir("Tamir", g.tamirGeliri); Satir("PC satışı", g.satisGeliri); Satir("YZ geliri", g.yzGeliri); Satir("Borsa", g.borsaKari);
            Satir("Parça alımı", -g.parcaGideri); Satir("Kira ve gider", -g.sabitGider); Satir("Elektrik", -g.elektrikGideri); Satir("Borç faizi", -g.faiz); Satir("Günün sonucu", g.Net, "kalin defter-toplam");
            sol.Yazi($"{g.musteriSayisi} müşteri oynadı" + (g.kaybedilen > 0 ? $", {g.kaybedilen} müşteri oturamadan gitti." : "."), "defter-ozet"); sol.Yazi($"Kasada {Yazilar.Para(B.D.para)} var" + (B.D.borc > 0 ? $", borcun {Yazilar.Para(B.D.borc)}." : "."));
            if (B.D.sinirAsimGunu > 1) sol.Yazi("Haciz de yetmedi. Bu gece de sınırın üstündeysen dükkân batar.", "kotu");

            var sag = r.Kaydir("buyu defter-sag").contentContainer; sag.Yazi("Gece neler oldu?", "baslik-2 kalin");
            foreach (var x in s.satirlar) sag.Yazi(Yazilar.SabahSatiri(x), "defter-madde"); if (s.satirlar.Count == 0) sag.Yazi("Sakin bir geceydi.", "defter-madde");
            if (B.D.sigortaAtik) sag.Yazi("Sigorta hâlâ atık. " + B.O.SiradakiAdim, "defter-madde kotu");
            sag.Yazi("YZ", "baslik-2 kalin"); var e = B.D.yz.egitim; var biten = B.D.yz.arastirmalar.Where(a => a.bitti && a.bittigiGun >= B.D.gun - 1 && a.bittigiGun > 0).ToList();
            foreach (var a in biten) sag.Yazi($"{Yazilar.YzAdi(a.id)} bitti. Eğitim puanı {Yazilar.Yuzde(a.egitimPuani)}. Ne kadar iyi olduğunu sınavla anlarsın.", "defter-madde");
            if (e.aktif) sag.Yazi($"{Yazilar.YzAdi(e.arastirmaId)} {(YzLab.SinavMi(e) ? "sınavı" : "eğitimi")} {Yazilar.Yuzde(YzLab.Ilerleme(e))} tamam. {e.sonMesaj}", "defter-madde"); else if (biten.Count == 0 && !s.satirlar.Any(x => x.Contains("sınav"))) sag.Yazi("Gece eğitim yoktu. Kartlar boşuna bekledi.", "defter-madde");
            // Yalnız haber veren YZ'lerin bu sabahki sözü; "arıza beklenmiyor" satırları yer kaplamasın.
            foreach (var o in B.D.yz.oneriler.Where(o => o.gun == B.D.gun && (o.arastirmaId is "talep" or "rakip" || o.arastirmaId == "ariza" && o.deger > 0))) sag.Yazi(YzLab.OneriMetni(o), "defter-madde");
            var h = B.D.borsa.haberler.Where(x => x.gun >= B.D.gun - 1).Reverse().Take(4).ToList(); if (h.Count > 0) { sag.Yazi("Haberler", "baslik-2 kalin"); foreach (var x in h) sag.Yazi(x.metin, "defter-madde"); }
            k.Tus("Kepenkleri aç", () => { B.O?.SabahRaporunuKapat(); B.O?.DukkanAcKapa(true); B.Y.ModaGec(OyunModu.Gezinti); }, "dugme-ana dugme-buyuk");
        }
    }

    public sealed class BatisEkrani : Yuzey
    {
        string miras = "";
        public BatisEkrani() { Kok.Sinif("ekran perde ortala"); Bol(Kok.Kutu("levha levha-genis koyu"), () => B.D == null ? "" : B.D.gun + "/" + B.D.yz.arastirmalar.Count, Kur); }
        public override void Acildi() { miras = ""; base.YeniOyun(); }
        void Kur(Bolum b)
        {
            if (B.D == null) return; var k = b.Kutu; k.Yazi("Dükkân battı", "baslik-1 tabela");
            k.Yazi(string.IsNullOrEmpty(B.D.batisNedeni) ? "Borcun sınırı üç gün üst üste aşıldı, alacaklılar kapıya kilit vurdu." : B.D.batisNedeni); k.Yazi($"{B.D.gun} gün dayandın. Borcun {Yazilar.Para(B.D.borc)} oldu.", "kalin");
            var l = B.D.yz.arastirmalar.Where(a => a.bitti).Select(a => (a.id, oran: 1f)).ToList(); var e = B.D.yz.egitim;
            if (e.aktif && !e.tazeleme && !YzLab.SinavMi(e) && YzLab.Ilerleme(e) > 0 && l.All(x => x.id != e.arastirmaId)) l.Add((e.arastirmaId, YzLab.Ilerleme(e)));
            if (l.Count > 0)
            {
                k.Yazi("Yanına bir şey al", "baslik-2 kalin"); k.Yazi("Bilgi haczedilemez. Seçtiğin araştırma yeni oyunda dörtte bir daha kısa sürer."); if (miras == "") miras = l[0].id;
                var s = k.Kaydir("miras-liste");
                foreach (var x in l) { var id = x.id; var ad = Yazilar.YzAdi(id); var t = s.Tus(x.oran >= 1f ? ad : $"{ad}, {Yazilar.Yuzde(x.oran)} tamamdı", () => miras = id, "dugme-liste"); b.Canli(() => t.Secili(miras == id)); }
            }
            else k.Yazi("Yanına alacağın bir araştırma yok. Bir dahakine YZ Laboratuvarı'nda bir eğitim bitirmeyi dene.");
            k.Yazi("Bu dükkâna bir daha dönemezsin.", "soluk"); k.Tus("Yeni oyuna başla", () => B.Y.YeniOyun(miras), "dugme-ana dugme-buyuk");
        }
    }
}
