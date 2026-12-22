# İZ’e nasıl katkıda bulunabilirim?

Oyunu deneyip bir sorunu tarif ederek, bir fikri tartışarak ya da kod yazarak katkıda bulunabilirsin. Yeni çalışmalar [development](https://github.com/Zoro2kk/oyunlar/tree/development/iz) dalında toplanıyor. GitHub’ın varsayılan dalı `main`.

## Kod yazmadan başla

1. [Yayımlanan oyunu](https://zoro2kk.github.io/oyunlar/iz/) oyna veya [geliştirme sürümünü indir](iz/README.md). Hangi sürümü denediğini not et.
2. [Açık konularda](https://github.com/Zoro2kk/oyunlar/issues) benzer bir bildirim varsa deneyimini yorum olarak ekle. Yoksa [yeni bir konu aç](https://github.com/Zoro2kk/oyunlar/issues/new). Bir fikir öneriyorsan hangi oyuncunun hangi sorununu çözeceğini anlat.
3. Hata bildirirken cihazı, tarayıcıyı, oyun modunu, adımları, beklediğin ve gördüğün sonucu yaz. Ekran görüntüsü ekleyebilirsin. Özel oda ve davet kodlarını gizle.

**Örnek hata bildirimi**

> Tuş çakışması uyarısı görünmüyor. Development sürümünde, Windows ve Chrome’da iki kişilik Klasik maçı seçtim. Tuşlar menüsünde ilk oyuncunun atlama tuşuna sol oku atamayı denedim. Bu tuşun ikinci oyuncuda kullanıldığını belirten bir uyarı bekledim. Atama değişmedi ama uyarı da çıkmadı.

## Kodla katkı yap

**[Yeni oyun modu nasıl eklenir?](iz/ADDING-MODES.md)** Örnek bir modun kurallarını ve testini adım adım uygula. Mobil geliştirme için [önerilen iki ileri seviye göreve](iz/CLAUDE-TASKS.md) bak.

Önce [yol haritasına](iz/ROADMAP.md) ve [açık değişikliklere](https://github.com/Zoro2kk/oyunlar/pulls) bak. Üzerinde çalışmak istediğin konuyu bir yorumla belirtirsen aynı işi yapan kişilerle birlikte ilerleyebilirsin.

### 1. Kendi çalışma dalını aç

**Yazma iznin yoksa** [Fork](https://github.com/Zoro2kk/oyunlar/fork) ile kendi hesabında bir kopya oluştur. GitHub’daki **Copy the main branch only** seçili kalsa da aşağıdaki komutlar `development` dalını asıl depodan alır. `KULLANICI_ADIN` yerine GitHub kullanıcı adını yaz.

```sh
git clone https://github.com/KULLANICI_ADIN/oyunlar.git
cd oyunlar
git remote add upstream https://github.com/Zoro2kk/oyunlar.git
git fetch upstream
git switch --no-track -c fix/tus-uyarisi upstream/development
```

**Depoya yazma iznin varsa** doğrudan asıl depoyu klonlayıp kendi dalını aç.

```sh
git clone https://github.com/Zoro2kk/oyunlar.git
cd oyunlar
git switch --no-track -c fix/tus-uyarisi origin/development
```

### 2. Değişikliği dene

İZ’in giriş dosyası [iz/index.html](iz/index.html). Tarayıcıda açıp değişikliğini dene. Otomatik kontroller için Node.js 22 ve Python 3.11 veya üstüyle depo kökünden çalıştır.

```sh
cd iz
python3 -m pip install "aiohttp>=3.10,<4"
npm ci
npx playwright install chromium
npm run check
cd ..
```

`npm run check` bağımlılıkları denetler, tek dosyalı oyunu üretir, tarayıcı testlerini ve bot karşılaştırmasını çalıştırır. [Test rehberinde](iz/README.md#her-sürümde-denetim) ayrıntılar var.

### 3. Dalını gönder ve inceleme iste

Örnekteki dal adını ve dosyaları kendi çalışmana göre değiştir.

```sh
git status
git add iz/controls.js iz/tests/controls.spec.js
git diff --cached
git commit -m "Çakışan tuşun hangi oyuncuda olduğunu göster"
git push -u origin fix/tus-uyarisi
```

[Pull request açarken](https://github.com/Zoro2kk/oyunlar/compare/development) hedef depoyu **Zoro2kk/oyunlar**, hedef dalı **development** seç. Fork kullandıysan **compare across forks** ile kendi kopyanı seç. Kaynak dalın örnekte `fix/tus-uyarisi`. Göndermeden önce dosya farklarını kontrol et.

**Örnek PR açıklaması**

> Tuş çakıştığında oyuncu numarasını ve kullanılan hareketi gösterdim. Aynı ve farklı oyuncularda çakışmayı Chrome’da denedim. `npm run check` geçti. Telefonda denemedim.

### 4. Açık PR’ı güncelle

Çalışmanı commit’ledikten sonra kendi dalındayken aşağıdaki komutlarla güncel değişiklikleri al. Doğrudan asıl depoyu klonladıysan iki komutta da `upstream` yerine `origin` kullan.

```sh
git fetch upstream
git merge upstream/development
```

Çakışma varsa iki tarafın değişikliklerini incele. Çözdüğün dosyaları `git add` ile işaretleyip `git merge --continue` çalıştır. Kontrolleri tekrarla ve `git push` ile aynı PR’ı güncelle.

## Repo sahibi ve Claude için mobil birleştirme notu

Repo sahibi düzenli katkıda bulunacak birini GitHub’da **Settings → Collaborators → Add people** yoluyla davet edebilir. Fork üzerinden katkı için davet gerekmez.

[Dal farklarını](https://github.com/Zoro2kk/oyunlar/compare/main...development) özellikle kontroller açısından inceleyin. `main` üzerindeki [tek yuvalı sürümde](https://github.com/Zoro2kk/oyunlar/commit/d2dcd1cfb44a788f7b23c186ad7ee0ae5c1570a4) yetenek tuşu yuva doluyken gücü etkinleştiriyor, boşken atlama komutu veriyor. `development` üzerinde `sendAction(slot, code)` atlama için `4`, iki envanter yuvası için `5` ve `6` kullanıyor.

Mevcut mobil çalışmayı kendi dalında koruyun. Ortak dosyalarda yalnızca ilgili değişiklikleri taşıyın. Özellikle `iz/index.html` dosyasını diğer daldaki kopyayla bütünüyle değiştirmeyin. [Mobil kontrol listesini](iz/ROADMAP.md) izleyip telefon ve klavye girişlerini birlikte deneyin. Mobil PR’ın hedefi de `development`. Repo sahibi yayın öncesinde `development` → `main` değişikliklerini ayrıca inceleyebilir.
