using System;
using System.Collections.Generic;

namespace Kafe.Motor
{
    public static partial class Arastirmalar
    {
        static ArastirmaTanimi T(string id, string ad, int evre, int ks, int gb, VakaTuru vaka,
            int adet, string sart, float yuk, int yuva, string sonuc) => new ArastirmaTanimi
        {
            id = id, ad = ad, evre = evre, kartSaat = ks, bellekGB = gb, vaka = vaka,
            enAzVaka = adet, sartMetni = sart, yuk = yuk, yuva = yuva, yetkiAlir = yuk > 0,
            aciklama = sonuc, gorunenSonuc = sonuc
        };

        static readonly ArastirmaTanimi[] liste =
        {
            T("performans","Performans analizi",1,12,4,VakaTuru.PcTesti,1,"1 PC testi",0,1,"Takıldığı PC'de kare hızını artırır."),
            T("ariza","Arıza tahmini",1,64,4,VakaTuru.FarkliTamir,3,"3 farklı tamir",.2f,0,"Yarın arızalanabilecek PC'yi gösterir."),
            T("talep","Talep tahmini",1,62,6,VakaTuru.Oturum,15,"15 oturum",.2f,0,"Yarın kaç müşteri geleceğini tahmin eder."),
            T("oturum","Otomatik oturum",2,230,6,VakaTuru.Oturum,40,"40 oturum",.3f,1,"Bekleyen müşteriye masa bulur."),
            T("uzaktan","Uzaktan onarım",2,260,8,VakaTuru.YazilimArizasi,6,"6 yazılım arızası",.4f,1,"Yazılım arızalarını giderir."),
            T("fiyat","Akıllı fiyat",2,290,8,VakaTuru.Oturum,60,"60 oturum",.3f,0,"Yoğunluğa göre saat ücretini ayarlar."),
            T("hiz","Oyun hızlandırma",3,285,12,VakaTuru.PcTesti,8,"8 donanım testi",0,2,"Oyunlarda kare hızını artırır."),
            T("kararlilik","Kararlılık",3,265,12,VakaTuru.Tamir,12,"12 tamir",0,1,"Arıza riskini azaltır."),
            T("dagitik","Dağıtık eğitim",3,600,12,VakaTuru.PcTesti,4,"4 çalışan PC",.3f,2,"Boş PC'ler gündüz eğitime katılır."),
            T("borsa","Borsa botu",3,600,12,VakaTuru.FiyatKaydi,60,"60 fiyat kaydı ve 10 haber",.8f,0,"Ayrılan bütçeyle hisse alıp satar."),
            T("sikistirma","Model küçültme",4,440,16,VakaTuru.PcTesti,4,"4 biten araştırma",0,0,"Çalıştırma yükünü %35 azaltır."),
            T("lisans","Ticari lisans",4,460,16,VakaTuru.YzIslemi,40,"40 başarılı YZ işlemi",.5f,0,"Günlük lisans geliri sağlar."),
            T("rakip","Rakip analizi",4,480,24,VakaTuru.Oturum,100,"100 oturum",.5f,0,"Yarının mahalle talebini bildirir.")
        };
        public static IReadOnlyList<ArastirmaTanimi> Hepsi => liste;
        public static ArastirmaTanimi Bul(string id) => Array.Find(liste, t => t.id == id);
    }
}
