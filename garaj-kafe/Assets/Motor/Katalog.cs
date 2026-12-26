using System.Collections.Generic;

namespace Kafe.Motor
{
    public static partial class Katalog
    {
        public static IReadOnlyList<ParcaModeli> Parcalar { get; } = Olustur().AsReadOnly();
        // Salt okunur katalog dizini oyun kaydında tutulmaz.
        static readonly Dictionary<string,ParcaModeli> dizin = DizinOlustur();
        static Dictionary<string,ParcaModeli> DizinOlustur()
        {
            var d = new Dictionary<string,ParcaModeli>();
            foreach (var p in Parcalar) d.Add(p.id,p);
            return d;
        }
        public static ParcaModeli Bul(string modelId) =>
            modelId != null && dizin.TryGetValue(modelId,out var m) ? m : null;

        static List<ParcaModeli> Olustur()
        {
            var liste = new List<ParcaModeli>();
            var renkler = new[] { "#58626D", "#36837D", "#B85938", "#554790", "#B78328", "#C62E61" };
            void Seri(ParcaTuru tur, string marka, int[] fiyat, int[] watt, params string[] metin)
            {
                for (int i = 0; i < fiyat.Length; i++)
                {
                    var satir = metin[i].Split('|');
                    var m = new ParcaModeli { tur = tur, id = tur.ToString() + (i+1), kademe = i+1,
                        ad = marka + " " + satir[0], aciklama = satir[1] + Metinler.ParcaEtkisi(tur,i+1), fiyat = fiyat[i],
                        watt = watt[i], renk = renkler[i] };
                    if (tur == ParcaTuru.Anakart || tur == ParcaTuru.Islemci)
                        m.soket = i < 3 ? "Ç1" : "Ç2";
                    if (tur == ParcaTuru.Anakart || tur == ParcaTuru.Bellek)
                        m.bellekTuru = i < 2 ? "B4" : "B5";
                    switch (tur)
                    {
                        case ParcaTuru.Kasa: m.enFazlaKartBoyu = 240 + i*40; break;
                        case ParcaTuru.Islemci: m.guc = 65 + i*30; break;
                        case ParcaTuru.EkranKarti:
                            m.guc = 60 + i*30; m.boyMm = 200 + i*30;
                            m.kartBellegiGB = new[] {4,6,8,12,16,24}[i];
                            m.yzGucu = new[] {1,2,4,7,10,14}[i]; break;
                        case ParcaTuru.Bellek: m.guc = 1 + .1f*i; break;
                        case ParcaTuru.Sogutucu:
                        case ParcaTuru.Disk: m.guc = i+1; break;
                        case ParcaTuru.GucKaynagi: m.kapasiteWatt = new[] {300,450,650,900}[i]; break;
                    }
                    liste.Add(m);
                }
            }
            Seri(ParcaTuru.Kasa,"Tenekon",new[]{180,290,430,650},new[]{0,2,4,6},
                "Kibrit|Dar masaya sığar, uzun karta burun kıvırır.",
                "Sedir|Yan kapağı açınca kablolara da oturacak yer kalır.",
                "Cumba|Camından mahalleye ışık verir.",
                "Hangar|En uzun karta bile bir karış hava bırakır.");
            Seri(ParcaTuru.Anakart,"Yolçip",new[]{270,390,540,720},new[]{25,28,32,35},
                "Durak|İlk sistemin bütün yolları burada kesişir.",
                "Dolmuş|Eski soketi sevenlere sağlam bir yol arkadaşıdır.",
                "Aktarma|Eski işlemciyle yeni belleği tanıştırır.",
                "Çevre Yolu|Yeni sokete geçenler için trafik rahattır.");
            Seri(ParcaTuru.Islemci,"Çekirdekçi",new[]{400,610,840,1150,1600,2200},new[]{55,65,85,100,125,150},
                "Çitlek|Okul çıkışı maçlarını rahatça çevirir.",
                "Kavrulmuş|Kalabalık haritalarda sırasını beklemez.",
                "Duble|Eski soketin son gözdesidir.",
                "Harman|Yeni neslin uygun fiyatlı açılışıdır.",
                "Tuzsuz|Yayın açınca oyunun tadı kaçmaz.",
                "Külah|Aynı anda kırk iş isteyenlere yetişir.");
            Seri(ParcaTuru.Sogutucu,"Poyrazcı",new[]{90,140,220,350},new[]{5,6,8,12},
                "Yelpaze|Tek fanla yazı çıkarır.","Esinti|Sohbeti bastırmadan serinletir.",
                "Balkon|Geniş kanatlarıyla sıcak havayı dışarı uğurlar.","Yayla|Uzun turnuvalarda işlemciye hırka aratır.");
            Seri(ParcaTuru.Bellek,"Akıldaş",new[]{180,290,410,600},new[]{8,10,12,15},
                "Cep|Ders notlarıyla bir oyunu bir arada tutar.","Defter|Sekme kapatmayı unutanların dostudur.",
                "Ajanda|Yeni nesil kartta yükleme kuyruğunu kısaltır.","Arşiv|Açık kalan her pencereyi hatırlar.");
            Seri(ParcaTuru.EkranKarti,"Karebaz",new[]{650,950,1450,2250,3400,5100},new[]{95,130,175,230,290,360},
                "Çırak|Dört gigabaytla mahallenin ilk maçına çıkar.",
                "Kalfa|Altı gigabayt belleğiyle eğitimde de iş görür.",
                "Usta|Sekiz gigabaytla yayın masasını sırtlar.",
                "Reis|On iki gigabaytlık belleği geniş haritaları sever.",
                "Fırtına|On altı gigabaytla çalışırken sayacı da koşturur.",
                "Kasırga|Yirmi dört gigabaytlık bu kart için kasayı önce ölçün.");
            Seri(ParcaTuru.Disk,"Saklaç",new[]{150,240,360,520},new[]{10,9,8,7},
                "Çekmece|En sevilen oyunlara yer ayırır.","Sandık|Güncelleme gelince telaş çıkarmaz.",
                "Kiler|Sezonluk oyunları da el altında tutar.","Ambar|Kütüphane büyüse de açılış hızlıdır.");
            Seri(ParcaTuru.GucKaynagi,"Voltacı",new[]{180,280,440,690},new[]{0,0,0,0},
                "Çaycı|Küçük sistemi tek demlikle besler.","Semaver|Orta boy karta bir bardak daha çıkarır.",
                "Kazan|Güçlü kartların iştahını bilir.","Santral|Garajın sigortasıyla iyi geçinmek size kalır.");
            Seri(ParcaTuru.Ekran,"Seyirlik",new[]{220,420,780},new[]{25,32,42},
                "Pencere|İlk masaya temiz bir manzara açar.","Vitrin|Takım arkadaşları da skoru okur.",
                "Panorama|Haritanın iki ucu da göz önündedir.");
            Seri(ParcaTuru.KlavyeFare,"Tıkırdaş",new[]{80,170,310},new[]{2,3,5},
                "Sessiz|Yan masanın dersini bölmez.","Çıtır|Her tuşta küçük bir alkış duyulur.",
                "Refleks|Son saniyede bile imleci kaçırmaz.");
            Seri(ParcaTuru.MasaSeti,"Oturaklı",new[]{Ayar.Masa},new[]{0},
                "Köşe|Sandalyesiyle gelir, çay bardağı için de yer bırakır.");
            return liste;
        }
    }
}
