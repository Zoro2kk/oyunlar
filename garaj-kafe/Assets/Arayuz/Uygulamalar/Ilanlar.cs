using System.Collections.Generic;
using System.Linq;
using Kafe.Motor;
using UnityEngine;
using UnityEngine.UIElements;

namespace Kafe.Arayuz
{
    /// İkinci el ilanlar. Gizli kusur ve en düşük fiyat oyuncuya hiç gösterilmez.
    public sealed class Ilanlar : Uygulama
    {
        public override string Ad => "İlanlar"; public override IkonTuru Simge => IkonTuru.Ilan; public override Vector2 Boyut => new Vector2(1160, 820);
        readonly Dictionary<int, string> teklifler = new Dictionary<int, string>();

        public Ilanlar()
        {
            Kok.Yazi("Mahalleden ikinci el parçalar. Ucuzdur ama kusuru satıcı söylemez; aldıktan sonra tezgâhta test edince anlaşılır.", "aciklama ust-serit");
            Bol(Kok.Kaydir("buyu").contentContainer,
                () => B.D == null ? "" : string.Join("|", B.D.ilanlar.Select(i => $"{i.id},{i.istenen},{i.pazarlikHakki},{i.cevap}")) + B.D.gun + "/" + B.D.masalar.Count, Kur);
        }
        public override void YeniOyun() { base.YeniOyun(); teklifler.Clear(); }

        void Kur(Bolum b)
        {
            if (B.D == null) return;
            if (B.D.ilanlar.Count == 0) b.Kutu.Yazi("Bugün ilan yok. Yarın sabah yine bak.", "bos");
            foreach (var i in B.D.ilanlar)
            {
                int id = i.id; var m = Katalog.Bul(i.modelId); var r = b.Kutu.Kutu("kart satir"); var o = r.Kutu("buyu");
                o.Yazi(m?.ad ?? i.modelId, "baslik-3 kalin");
                if (m != null) o.Yazi(Yazilar.Ad(m.tur) + (Yazilar.Ozellik(m) == "" ? "" : ": " + Yazilar.Ozellik(m)), "soluk");
                o.Yazi(i.satici + ": " + i.metin); if (m?.tur == ParcaTuru.MasaSeti && PcParcalari.MasaDolu) o.Yazi(PcParcalari.MasaDoluYazisi, "kotu");
                int yeni = B.O.GuncelFiyat(i.modelId);
                o.Yazi($"Görünen sağlık {Yazilar.Yuzde(i.saglik)}. İlan {(i.sonGun <= B.D.gun ? "bugün" : i.sonGun + ". gün")} kalkar." + (yeni > 0 ? $" Yenisi {Yazilar.Para(yeni)}." : ""), "soluk");
                if (!string.IsNullOrEmpty(i.cevap)) o.Yazi(i.satici + " cevap verdi: " + i.cevap, "cevap");

                var sag = r.Kutu("kart-sag kart-sag-genis"); sag.Yazi(Yazilar.Para(i.istenen), "etiket tabela");
                int istenen = i.istenen; var al = sag.Tus("Bu fiyata al", () => B.Dene(B.O.IlanSatinAl(id), "Parça senin. Depoya kondu."), "dugme-ana");
                b.Canli(() => al.Durum(B.D.para >= istenen, Yazilar.Para(istenen - B.D.para) + " eksiğin var."));
                if (i.pazarlikHakki <= 0) { sag.Yazi("Pazarlık bitti, son fiyat bu.", "soluk"); continue; }
                if (!teklifler.ContainsKey(id)) teklifler[id] = Mathf.RoundToInt(i.istenen * 0.85f / 10f) * 10 + "";
                var s = sag.Kutu("satir"); s.Alan(teklifler[id], 7, v => teklifler[id] = v, "alan-kisa", true);
                s.Tus("Teklif ver", () =>
                {
                    int t = Yazilar.Oku(teklifler[id]); if (t <= 0) { B.Mesaj("Önce bir tutar yaz.", true); return; }
                    if (!B.Dene(B.O.PazarlikYap(id, t))) return;
                    var son = B.D.ilanlar.Find(x => x.id == id);
                    B.Mesaj(son == null ? "Anlaştınız, parça senin." : string.IsNullOrEmpty(son.cevap) ? "Teklifin iletildi." : son.satici + ": " + son.cevap);
                });
                sag.Yazi(i.pazarlikHakki + " teklif hakkın var.", "soluk");
            }
        }
    }
}
