using System;

namespace Kafe.Motor
{
    public sealed partial class Oyun
    {
        bool Calisiyor(string id)
        {
            var a = ArastirmaDurumuBul(id);
            if (D.sigortaAtik || a?.bitti != true || a.yetki == Yetki.Kapali) return false;
            var k = Kapasite(false);
            return k.calistirma <= k.toplam + .00001f;
        }

        void Say(Oneri o, bool dogru)
        {
            var a = ArastirmaDurumuBul(o.arastirmaId);
            o.dogruMu = dogru;
            a.toplam++;
            if (dogru) { a.dogru++; VakaEkle(VakaTuru.YzIslemi); }
        }

        void Oner(string id, string metin, int hedef = 0, float deger = 0, string ek = "", float son = 1440)
        {
            var o = new Oneri { id = YeniId(), arastirmaId = id, metin = metin, gun = D.gun,
                hedefId = hedef, deger = deger, ek = ek, sonDakika = son };
            Y.oneriler.Add(o);
            Olay(OlayTuru.YeniOneri, metin, o.id);
            if (Otomatik(id))
            {
                var sonuc = Uygula(o);
                if (!sonuc.ok)
                {
                    o.durum = OneriDurumu.SuresiDoldu;
                    Say(o, false);
                    Olay(OlayTuru.Uyari, string.IsNullOrEmpty(sonuc.neden) ? "YZ işlemi uygulanamadı." : sonuc.neden);
                }
                else Olay(OlayTuru.Bilgi, "YZ • " + metin, o.id);
            }
        }

        public Sonuc OneriCevapla(int oneriId, bool kabul)
        {
            var o = Y.oneriler.Find(x => x.id == oneriId);
            if (o == null || o.durum != OneriDurumu.Bekliyor || o.gun != D.gun || D.dakika >= o.sonDakika)
                return Sonuc.Hata("Öneri artık geçerli değil.");
            if (!kabul) { o.durum = OneriDurumu.Ret; return Sonuc.Tamam; }
            if (ArastirmaDurumuBul(o.arastirmaId).yetki != Yetki.BanaSor || !Calisiyor(o.arastirmaId))
                return Sonuc.Hata("Öneriyi uygulama yetkisi yok.");
            return Uygula(o);
        }

        Sonuc Uygula(Oneri o)
        {
            Sonuc s;
            bool say = true, dogru = true;
            int n = (int)o.deger;
            switch (o.arastirmaId)
            {
                case "oturum":
                    var pc = PcBul(MasaBul(n)?.pcId ?? 0);
                    if (pc == null || !pc.moduller.Contains("oturum")) return Sonuc.Hata("Masa modülü çıkarılmış.");
                    dogru = Olc(pc.id).fps >= (MusteriBul(o.hedefId)?.enAzFps ?? int.MaxValue);
                    s = MusteriOturt(o.hedefId, n);
                    break;
                case "uzaktan":
                    var p = PcBul(o.hedefId);
                    if (p?.ariza != ArizaTuru.Yazilim || !p.moduller.Contains("uzaktan"))
                        return Sonuc.Hata("Uzaktan onarılabilecek yazılım arızası yok.");
                    s = YazilimOnar(p.id,false);
                    dogru = p.ariza == ArizaTuru.Yok;
                    break;
                case "fiyat":
                    s = UcretAyarla(n);
                    say = false;
                    break;
                case "borsa":
                    var h = HisseBul(o.ek);
                    if (B.botDurdu && n > 0) return Sonuc.Hata("Bot bugün durdu.");
                    double maliyet = h.botMaliyet * (double)Math.Abs(n);
                    s = Emir(h, Math.Abs(n), n > 0, true);
                    say = n < 0;
                    dogru = Tutar(h, -n, false) > Math.Round(maliyet);
                    break;
                case "lisans":
                    D.bugun.yzGeliri += n;
                    D.para += n;
                    dogru = n > 0;
                    s = Sonuc.Tamam;
                    break;
                default: s = Sonuc.Tamam; say = false; break;
            }
            if (!s.ok) return s;
            o.durum = OneriDurumu.Kabul;
            if (say) Say(o, dogru);
            return s;
        }

        bool YeniOnerilebilir(string id, int hedef = 0)
        {
            if (!Calisiyor(id)) return false;
            foreach (var o in Y.oneriler)
                if (o.gun == D.gun && o.arastirmaId == id && o.hedefId == hedef && D.dakika < o.sonDakika) return false;
            return true;
        }

        void OnerileriTara()
        {
            foreach (var o in Y.oneriler)
            {

                if (o.durum == OneriDurumu.Bekliyor && (D.dakika >= o.sonDakika || D.gun != o.gun))
                    o.durum = OneriDurumu.SuresiDoldu;
            }
            if (D.dakika >= 1440) return;
            if (Y.egitim.aktif && YeniOnerilebilir("dagitik") && D.pcler.Exists(p => BizimPc(p) &&
                !p.gunduzEgitimde && p.moduller.Contains("dagitik") && !(MasaBul(p.masaId)?.musteriId > 0)))
                Oner("dagitik", "Bugün boş masaların kartlarını eğitime kat.");
            if (YeniOnerilebilir("lisans"))
            {
                int gelir = Rast() < .12f ? 0 : RastInt(190,291);
                Oner("lisans", gelir == 0 ? "Destek sorunu çıktı, bugün lisans ücreti yok." : $"Lisans gelirini al: {gelir} TL.", 0, gelir);
            }
            if (YeniOnerilebilir("fiyat"))
            {
                var dun = D.gecmis.Count > 0 ? D.gecmis[D.gecmis.Count-1] : D.bugun;
                int eski = dun.saatUcreti > 0 ? dun.saatUcreti : D.saatUcreti;
                float oran = (float)dun.kaybedilen / Math.Max(1,dun.musteriSayisi+dun.kaybedilen);
                int hedef = PiyasaUcreti(D.gun) - (oran < .12f ? 10 : oran < .23f ? 5 : 0);
                int n = eski + Math.Clamp(hedef-eski,-6,6);
                if (Rast() >= ArastirmaDurumuBul("fiyat").gercekIsabet) n += (Rast() < .5f ? -1 : 1)*RastInt(10,16);
                n = Math.Clamp(n,Ayar.EnAz,Ayar.EnCok);
                Oner("fiyat", $"Saat ücretini {n} TL yap.", 0, n);
            }
            if (Calisiyor("uzaktan"))
                foreach (var pc in D.pcler)
                    if (pc.ariza == ArizaTuru.Yazilim && pc.moduller.Contains("uzaktan") && YeniOnerilebilir("uzaktan",pc.id))
                    {
                        Oner("uzaktan", $"{pc.ad} yazılımını uzaktan onar.", pc.id, 0, "", D.dakika + 30);
                        break;
                    }
            if (!Calisiyor("oturum") || !D.dukkanAcik) return;
            var m = D.musteriler.Find(x => x.durum == MusteriDurumu.Kapida);
            if (m == null || !YeniOnerilebilir("oturum",m.id)) return;
            Masa secim = null;
            bool iyi = Rast() < ArastirmaDurumuBul("oturum").gercekIsabet;
            foreach (var masa in D.masalar)
            {
                var pc = PcBul(masa.pcId);
                if (masa.musteriId != 0 || pc == null || !BizimPc(pc) || pc.gunduzEgitimde || !pc.moduller.Contains("oturum")) continue;
                secim = masa;
                if ((Olc(pc.id).fps >= m.enAzFps) == iyi) break;
            }
            if (secim != null) Oner("oturum", $"{m.ad} için {D.masalar.IndexOf(secim)+1} numaralı masayı aç.",
                m.id, secim.id, "", D.dakika + m.sabir);
        }



        void YzGunSonu()
        {
            foreach (var o in Y.oneriler)
            {
                if (o.gun == D.gun && o.arastirmaId == "fiyat" && o.durum == OneriDurumu.Kabul &&
                    D.saatUcreti == (int)o.deger && D.gecmis.Count > 0)
                    Say(o, D.bugun.kafeGeliri > 0 && D.bugun.kafeGeliri >= D.gecmis[D.gecmis.Count - 1].kafeGeliri);
                if (o.gun != D.gun - 1) continue;
                if (o.arastirmaId == "ariza" && o.deger > 0)
                {
                    var pc = PcBul(o.hedefId);
                    // Ertelenen planı ilk günün tahminine göre değerlendir.
                    if (pc != null || o.ek != "")
                    {
                        bool risk = o.ek != "" || (pc.planArizaGunu == D.gun && pc.planAriza != ArizaTuru.Yok);
                        Say(o,risk == (o.deger > 0));
                    }
                }
                if (o.arastirmaId == "rakip")
                    Say(o,o.hedefId == YogunSaat(D.gun) && o.deger == PiyasaUcreti(D.gun));
                if (o.arastirmaId == "talep")
                    Say(o, Math.Abs(D.bugun.musteriSayisi + D.bugun.kaybedilen - o.deger) <= Math.Max(1, o.deger * .2f));
            }
            foreach (var a in Y.arastirmalar)
                if (a.bitti && (a.yetki != Yetki.Kapali || a.sonAcikGun == D.gun) && a.bittigiGun < D.gun)
                    a.gercekIsabet = Math.Max(a.id == "borsa" ? .48f : .3f, a.gercekIsabet - (a.id == "borsa" ? .015f : .006f));
        }

        void YzGunBasi()
        {
            Y.oneriler.RemoveAll(o => o.gun < D.gun - 2);
            foreach (var o in Y.oneriler)
                if (o.durum == OneriDurumu.Bekliyor) o.durum = OneriDurumu.SuresiDoldu;
            if (Calisiyor("ariza"))
            {
                foreach (var pc in D.pcler)
                {
                    if (!BizimPc(pc) || pc.masaId == 0) continue;
                    bool plan = pc.planArizaGunu == D.gun + 1 && pc.planAriza != ArizaTuru.Yok;
                    float isabet = ArastirmaDurumuBul("ariza").gercekIsabet;
                    // Seyrek arızalarda bütün sağlıklı masalara aynı hata payını verme.
                    bool alarm = Rast() < (plan ? isabet : (1-isabet)*.045f);
                    var tur = !alarm ? ArizaTuru.Yok : plan ? pc.planAriza : (ArizaTuru)RastInt(1,7);
                    string parca = tur switch
                    {
                        ArizaTuru.Disk => "diski", ArizaTuru.Bellek => "belleği",
                        ArizaTuru.EkranKarti => "ekran kartı", ArizaTuru.GucKaynagi => "güç kaynağı",
                        ArizaTuru.Isinma => "soğutucusu", _ => "yazılımı"
                    };
                    int no = D.masalar.FindIndex(masa => masa.id == pc.masaId) + 1;
                    string metin = alarm
                        ? $"{no} numaralı masanın {parca} yarın bozulabilir. Belirti: {Metinler.Belirti[(int)tur][0]}"
                        : $"{no} numaralı masada yarın arıza beklenmiyor.";
                    Oner("ariza",metin,pc.id,(int)tur);
                }
            }
            foreach (var id in new[] { "talep","rakip" })
            {
                if (!Calisiyor(id)) continue;
                if (id == "rakip")
                {
                    bool dogru = Rast() < ArastirmaDurumuBul(id).gercekIsabet;
                    int saat = YogunSaat(D.gun+1);
                    int fiyat = PiyasaUcreti(D.gun+1);
                    if (!dogru) { saat += saat > 15 ? -3 : 3; fiyat += Rast() < .5f ? -12 : 12; }
                    Oner(id,$"Yarın en kazançlı saat ücreti {fiyat} TL. Yoğunluk {saat}.00–{saat+3}.00 arasında.",saat,fiyat);
                    continue;
                }
                int n = 0, adet = Math.Min(3,D.gecmis.Count);
                for (int i = 1; i <= adet; i++)
                {
                    var g = D.gecmis[D.gecmis.Count - i];
                    n += g.musteriSayisi + g.kaybedilen;
                }
                n = adet == 0 ? 0 : n / adet;
                if (Rast() >= ArastirmaDurumuBul(id).gercekIsabet) n += Math.Max(3,n / 2);
                Y.talepTahminGunu = D.gun + 1;
                Y.talepTahmini = n;
                Oner(id,$"Talep tahmini: Yarın yaklaşık {n} müşteri.",0,n);
            }
        }
    }
}
