using System.Linq;
using Kafe.Motor;
using UnityEngine;
using UnityEngine.UIElements;

namespace Kafe.Arayuz
{
    public sealed class Isler : Uygulama
    {
        public override string Ad => "İşler"; public override IkonTuru Simge => IkonTuru.Is; public override Vector2 Boyut => new Vector2(1160, 820);
        public override int Bekleyen => B.D?.isler.Count(i => i.durum == IsDurumu.Teklif) ?? 0;

        public Isler()
        {
            Bol(Kok.Kaydir("buyu").contentContainer, () => B.D == null ? "" : string.Join("|", B.D.isler.Select(i => $"{i.id},{(int)i.durum},{i.pcId}")) + "/" + B.D.gun
                + "/" + string.Join("|", B.D.pcler.Select(p => $"{p.id},{(int)p.yer},{p.isId},{p.sistemKurulu},{(int)p.ariza},{B.O.Olc(p.id).fps},{p.arizaBiliniyor},{(B.O.MasaBul(p.masaId)?.musteriId ?? 0) != 0}")), Kur);
        }

        void Kur(Bolum b)
        {
            if (B.D == null) return;
            var teklif = B.D.isler.Where(i => i.durum == IsDurumu.Teklif).ToList(); var kabul = B.D.isler.Where(i => i.durum == IsDurumu.Kabul).ToList();
            b.Kutu.Yazi("Üstündeki işler", "baslik-2 tabela");
            if (kabul.Count == 0) b.Kutu.Yazi("Üstünde iş yok. Aşağıdan bir teklif kabul et.", "bos");
            foreach (var i in kabul) { var o = Kart(b, i, out var sag); if (i.tur == IsTuru.Tamir) Tamir(i, o, sag); else Satis(i, o); }
            b.Kutu.Yazi("Yeni teklifler", "baslik-2 tabela");
            if (teklif.Count == 0) b.Kutu.Yazi("Şu an teklif yok. Telefon gün içinde yine çalabilir.", "bos");
            foreach (var i in teklif)
            {
                Kart(b, i, out var sag).Yazi("Bugün kabul etmezsen başkasına gider.", "soluk"); int id = i.id; bool tamir = i.tur == IsTuru.Tamir;
                var ka = sag.Tus("Kabul et", () => B.Dene(B.O.IsKabul(id), tamir ? "Kabul edildi. Bilgisayar tezgâhta." : "Kabul edildi. Son güne kadar PC'yi topla."), "dugme-ana");
                if (tamir) b.Canli(() => ka.Durum(B.O.TezgahtakiPc == null, "Önce tezgâhı boşalt."));
                sag.Tus("Geri çevir", () => B.Dene(B.O.IsReddet(id), "Teklif geri çevrildi."));
            }
        }

        static VisualElement Kart(Bolum b, IsTalebi i, out VisualElement sag)
        {
            var r = b.Kutu.Kutu("kart satir"); var o = r.Kutu("buyu");
            o.Yazi((i.tur == IsTuru.Tamir ? "Tamir: " : "Satış: ") + i.musteriAd, "baslik-3 kalin"); o.Yazi(i.metin);
            string gun = i.sonGun <= 0 ? "" : i.sonGun < B.D.gun ? "Süresi geçti." : i.sonGun == B.D.gun ? "Son gün bugün." : $"Son gün: {i.sonGun}. gün, {i.sonGun - B.D.gun} gün kaldı.";
            if (i.tur == IsTuru.Satis) o.Yazi($"En az {i.enAzFps} FPS veren bir PC istiyor. {gun}", "soluk"); else if (gun != "") o.Yazi(gun, "soluk");
            sag = r.Kutu("kart-sag"); sag.Yazi(Yazilar.Para(i.ucret), "etiket tabela"); return o;
        }

        static void Tamir(IsTalebi i, VisualElement o, VisualElement sag)
        {
            var pc = B.O.PcBul(i.pcId); int id = i.id, pcId = i.pcId; var ol = B.O.Olc(pcId);
            if (pc != null)
            {
                                o.Yazi(ol.calisir ? "Çalışıyor, teslim edebilirsin." : pc.arizaBiliniyor && pc.ariza != ArizaTuru.Yok ? "Teşhis: " + Yazilar.Ad(pc.ariza) + "." : "Tezgâhta teşhis et ya da parça değiştirip dene.", ol.calisir ? "iyi" : "soluk");
            }
            sag.Tus("Teslim et", () => B.Dene(B.O.IsTeslim(id, pcId)), "dugme-ana").Durum(ol.calisir, string.IsNullOrEmpty(ol.neden) ? "Henüz çalışmıyor." : ol.neden);
        }

        static void Satis(IsTalebi i, VisualElement o)
        {
            var l = B.D.pcler.Where(p => p.isId == 0).ToList(); if (l.Count == 0) { o.Yazi("Verecek PC'n yok. Mağazadan parça alıp tezgâhta topla.", "kotu"); return; }
            foreach (var p in l)
            {
                bool dolu = (B.O.MasaBul(p.masaId)?.musteriId ?? 0) != 0; var ol = B.O.Olc(p.id); int id = i.id, pcId = p.id; var r = o.Kutu("satir ic-satir");
                r.Yazi($"{Yazilar.PcAdi(p)}: " + (ol.calisir ? ol.fps + " FPS" : "çalışmıyor"), "buyu " + (ol.calisir && ol.fps >= i.enAzFps ? "iyi" : "soluk"));
                r.Tus("Bunu teslim et", () => B.Dene(B.O.IsTeslim(id, pcId))).Onayli("Bu PC gidecek, emin misin?")
                    .Durum(!dolu && ol.calisir && ol.fps >= i.enAzFps, dolu ? "Müşteri oynuyor." : !ol.calisir ? (string.IsNullOrEmpty(ol.neden) ? "Çalışmıyor." : ol.neden) : $"{i.enAzFps} FPS istiyor.");
            }
        }
    }
}
