# İZ’e yeni bir oyun modu eklemek

Bu rehberde **20 Saniye** adlı bir mod ekleyeceksin. Tur bittiğinde hayatta olan herkes bir puan alır. Tek kişi kalsa bile süre devam eder. Herkes elenirse tur hemen berabere biter. Bu örnek, mevcut on iki modun kurallarını değiştirmeden yeni bir kuralı denemek için hazırlandı.

[Katkı rehberindeki](../CONTRIBUTING.md) adımlarla güncel `development` dalından kendi dalını aç. Örneğin `feature/holdout` adını kullanabilirsin. Aşağıdaki tüm dosyalar `iz/` klasöründe.

## 1. Seçim kartını ekle

[modes.js](modes.js) içinde `const games = {` satırının hemen altına şu kaydı ekle. Sondaki virgülü koru.

```js
  holdout: [
    '20 Saniye',
    'Süre dolana kadar dayan',
    '20 saniye sonunda hayatta kalan herkes bir puan alır. Herkes elenirse puan verilmez.',
    '#79ecff',
    'M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18M12 7v5l4 2'
  ],
```

`holdout` kayıtlı ayarlarda ve ağ mesajlarında kullanılan kimliktir. Gösterilen adı sonradan değiştirebilirsin. Beş alan sırasıyla ad, kısa hedef, yardım metni, renk ve 24 × 24 SVG simgesinin yoludur. `chooseGame()` kartı oluşturur ve seçim onaylanınca `O.game` değerini kaydeder. `minPlayers()` varsayılan olarak iki oyuncu ister. Böylece bu mod iki, üç ve dört kişiyle oynanabilir.

## 2. Turun ne zaman biteceğini belirle

[modes.js](modes.js) içinde `function modeTick()` satırının **üstüne**, dosya düzeyine süreyi ekle.

```js
const holdoutMs = 20000
```

Aynı dosyada `modeTick()` içindeki `switch (O.game) {` satırının hemen altına yeni dalı yerleştir.

```js
    case 'holdout': {
      const alive = G.p.filter(p => p.live)
      if (!alive.length || G.t >= holdoutMs) winners = alive.map(p => p.i)
      break
    }
```

`G.t` turda geçen süreyi milisaniye olarak tutar. Mola ve başlangıç geri sayımı bu süreye girmez. `winners` için şu değerleri kullan.

| Değer | Sonuç |
|---|---|
| `null` | Tur sürer. |
| `[]` | Beraberlik. Puan yazılmaz. |
| `[1]` | İkinci oyuncu bir puan alır. |
| `[0, 2]` | Birinci ve üçüncü oyuncu birer puan alır. |

Oyuncu indeksleri sıfırdan başlar. Her kazananı bir kez ekle. `modeTick()` sonucunu [index.html](index.html) içindeki `finish(winners)` işlevine iletir. Skoru, şampiyonları ve deneyim puanlarını bu işlev hesaplar. Yeni dalda skoru ayrıca artırırsan çift puan verirsin.

## 3. Saati hareketten bağımsız çalıştır

[index.html](index.html) içindeki `update()` her adımda oyun saatini 5 ms ilerletir. Hiçbir oyuncu hareket etmiyorsa erken dönebilir. Bu erken dönüşün hemen önündeki `if(G.obj||O.game==='infection'||O.game==='lives')modeTick()` satırını şöyle değiştir.

```js
if (G.obj || O.game==='infection' || O.game==='lives' || O.game==='holdout') modeTick()
```

Hareket sonrası mevcut `modeTick()` çağrısını koru. Böylece son adımda çarpan oyuncu elendikten sonra sonuç hesaplanır. [modes.js](modes.js) içinde `modeHint()` işlevinin başına kalan süreyi ekle.

```js
  if (O.game === 'holdout') return Math.max(0, Math.ceil((holdoutMs-G.t)/1000))+' sn kaldı'
```

Şimdi `index.html` dosyasını aç. **Oyun modu → 20 Saniye → Seç ve yeni maç** yolunu izle. Alt çubukta sayaç görünmeli. İlk denemede bir oyuncuyu duvara sür, diğeriyle süreyi tamamla. Sonra iki oyuncuyla hayatta kalıp ikisine de birer puan yazıldığını dene.

## 4. Menü, süre ve puanı test et

Bu dalda on iki mod var. On üçüncü kartı ekleyince iki testi güncelle.

- [tests/modes.spec.js](tests/modes.spec.js) içindeki `#gameGrid button` kontrolünü `toHaveCount(13)` yap.
- [tests/map-network.spec.js](tests/map-network.spec.js) içindeki `expect(checked).toHaveLength(12)` satırında sayıyı 13 yap. Test adındaki “On iki” ifadesini de güncelle. Bu test `Object.keys(games)` ile yeni modu otomatik olarak özel haritada çalıştırır.

`tests/holdout.spec.js` dosyasını oluştur. Aşağıdaki testte oyuncuların sonraki hareketini bitişin ötesine ayarlıyoruz. Böylece saatin hareket olmadan da turu bitirdiğini doğrudan sınayabilirsin.

```js
const { test, expect } = require('@playwright/test')

test('20 Saniye seçimi, tek ve ortak galibiyet ile beraberlik', async ({page}) => {
  await page.goto('/iz/')
  await page.click('#games')
  await page.click('[data-game="holdout"]')
  await page.click('#chooseGame')
  await page.reload()
  await expect(page.locator('#clock')).toContainText('20 sn kaldı')
  const results = await page.evaluate(() => {
    return [[], [1], [0,1]].map(out => {
      reset()
      mode = 'run'
      G.ready = 0
      G.t = 19990
      for (const p of G.p) p.next = 21000
      for (const i of out) crash(G.p[i], 'Duvar')
      update()
      const before = mode
      if (mode === 'run') update()
      return [before, mode, G.winners, score]
    })
  })
  expect(results).toEqual([
    ['run',   'round', [0,1], [1,1]],
    ['run',   'round', [0],   [1,0]],
    ['round', 'round', [],    [0,0]]
  ])
})
```

Node.js 22 ve Python 3.11 veya daha yenisiyle depo kökünden çalıştır. İlk kurulumdan sonra günlük geliştirmede son iki komutu `iz/` klasöründen kullanabilirsin.

```sh
cd iz
python3 -m pip install "aiohttp>=3.10,<4"
npm ci
npx playwright install chromium
npm test -- tests/holdout.spec.js tests/modes.spec.js tests/map-network.spec.js
npm run check
```

`npm run check` bağımlılık denetimini, tek dosyalı paketi, tüm tarayıcı testlerini ve bot karşılaştırmasını kapsar. Bot karşılaştırması Klasik kurallarını kullanır. Yeni modu ayrıca botlarla dene.

## 5. Kendi fikrine uyarla

**20 Saniye** yalnızca mevcut `G.t` ve `p.live` alanlarını kullanır. Daha kapsamlı bir modun ihtiyaçlarına göre şu bağlantıları kontrol et.

| İhtiyaç | Değiştirilecek yer |
|---|---|
| Üç veya dört oyuncu şartı | [modes.js](modes.js) içinde `minPlayers()`, `setRoster()` ve `chooseGame()` içindeki gereksinim yazısı. Dört kişilik yeni bir modda “3 eşleşme” ifadesinin doğru olup olmadığını kontrol et. |
| Tur başında nesne veya sayaç | `setupMode(previousResults)` içinde başlat. Harita önizlemesi bu işlevi atlar. `modeStatus(p)` oyuncu kartını, `modeHint()` alt çubuğu günceller. |
| Yeniden doğma | `afterCrash(p)` içinde `p.returnAt` belirle. `modeTick()` zamanı gelenleri `revive(p)` ile döndürür. Bekleyen oyuncuları ve hiç boş yer kalmayan haritaları bitiş kuralında hesaba kat. [round.js](round.js) içindeki `elimination()` metnini denetle. |
| Botun hedefe yönelmesi | `modeTarget(p)` içindeki ilk erken dönüşten önce yeni dalı ekle. Yaklaşmak için `{x,y}`, kaçmak için `{x,y,avoid:true}`, serbest hareket için `null` döndür. [bots.js](bots.js) içindeki `brain()` hedef seçimini denetle. |
| Haritada görünen hedef | [objectives.js](objectives.js) içindeki `start()`, `tick()`, `target()`, `paint()`, `status()` ve `hint()` düzenini incele. Birden çok hedef veya hareketli bölge için [challenges.js](challenges.js) örneklerine bak. Bu yolu kullanıyorsan yeni kimliği `setupMode()`, `modeTick()` ve `brain()` içindeki ilgili listelere ekle. |
| Ayrı bir JavaScript dosyası | [index.html](index.html) içine ana oyun betiğinden önce yükle. [server.py](server.py) dosyasındaki izinli dosyalara ekle. [pack.js](pack.js) küçük harf ve tire içeren `<script src="yeni-mod.js"></script>` biçimini tek dosyalı pakete alır. |

**Çevrim içi oyun.** Kuralları ev sahibi çalıştırır. `broadcast()` her konuğa `G`, `score`, `O`, `mode` ve `count` gönderir. Ortak verileri küçük, JSON ile taşınabilir değerler olarak sakla. Konuk tarafında puan hesaplama veya yeni rastgele hedef seçme. Aynı sürümle iki oturum açıp turun bitişini ve sonraki turu karşılaştır. [Oda testi](tests/map-network.spec.js) ve [WebRTC testi](tests/online.spec.js) farklı bağlantı akışlarını gösterir.

**Tekrarlar.** [round.js](round.js) içindeki `replay.capture()` belirli alanları kaydeder. `G.obj` çoğu modda derin kopyalanır. Yeni bir üst düzey alan ekleyip tekrarda göstereceksen onu da kareye kopyala. Çizimde `paint()` işlevine gelen kareyi kullan. Elemeden sonra hedefi değiştirip eski klibin aynı kaldığını test et.

Son olarak [README](README.md) içindeki mod tablosuna kuralı ekle. [Katkı rehberine](../CONTRIBUTING.md) göre `development` hedefli bir pull request aç. Açıklamaya denediğin oyuncu sayılarını, haritaları, bot seviyelerini ve test sonuçlarını yaz.
