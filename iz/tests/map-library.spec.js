const { test, expect } = require('@playwright/test')

test.beforeEach(async ({page}) => {
  await page.goto('/iz/')
})

async function confirmAction(page, action, approve, question) {
  const reply = page.waitForEvent('dialog', {timeout:5000}).then(async dialog => {
    if (approve) await dialog.accept()
    else await dialog.dismiss()
    expect(dialog.type()).toBe('confirm')
    expect(dialog.message()).toContain(question)
  })
  await Promise.all([reply,action()])
}

test('Yeni harita seçimi ve adı yeniden yüklemede korunur, ad düz metindir', async ({page}) => {
  const title = 'Çınar <b>Ay</b> & Gece'
  await page.click('#maps')
  await page.click('#openCustom')
  await expect(page.locator('#deleteMap')).toBeDisabled()
  await page.click('#newMap')
  await page.fill('#mapName',title)
  await page.selectOption('#map',{label:'Kendi haritam'})
  await page.selectOption('#map',{label:title})
  await expect(page.locator('#mapName')).toHaveValue(title)
  await page.click('#ok')
  await page.reload()
  await expect(page.locator('#hint')).toContainText(title)
  await expect(page.locator('#hint b')).toHaveCount(0)
  await page.click('#maps')
  await expect(page.locator('#map option:checked')).toHaveText(title)
  await expect(page.locator('#mapName')).toHaveValue(title)
})

test('Kopyayı düzenlemek asıl haritayı değiştirmez, silme onay ve kayıt gerektirir', async ({page}) => {
  await page.click('#maps')
  await page.click('#sampleMap')
  await page.click('#duplicateMap')
  await expect(page.locator('#mapName')).toHaveValue('Yörünge 2')
  await page.click('#clear')
  await page.click('#ok')
  const saved = await page.evaluate(() => mapStore.load(2))
  expect(saved.maps[1].walls.length).toBeGreaterThan(0)
  expect(saved.maps[1].gates).toHaveLength(4)
  expect(saved.maps[2]).toEqual({name:'Yörünge 2',walls:[],gates:[]})
  await page.click('#maps')
  const remove = () => page.click('#deleteMap')
  await confirmAction(page,remove,false,'Yörünge 2')
  await expect(page.locator('#mapName')).toHaveValue('Yörünge 2')
  await confirmAction(page,remove,true,'Yörünge 2')
  await expect(page.locator('#mapName')).toHaveValue('Yörünge')
  expect(await page.evaluate(() => mapStore.load(2))).toEqual(saved)
  await page.click('#ok')
  expect(await page.evaluate(() => mapStore.load(2))).toEqual({active:1,maps:saved.maps.slice(0,2)})
})

for (const key of ['Escape','Kapat']) {
  test(key+' ile çıkarken onayı reddetmek taslağı korur, kabul etmek vazgeçer', async ({page}) => {
    await page.click('#maps')
    await page.click('#newMap')
    await page.fill('#mapName','Kaydedilmedi')
    const close = () => key === 'Escape' ? page.keyboard.press('Escape') : page.click('#close')
    await confirmAction(page,close,false,'Kaydedilmemiş')
    await expect(page.locator('#mapName')).toHaveValue('Kaydedilmedi')
    await expect(page.locator('dialog')).toBeVisible()
    await confirmAction(page,close,true,'Kaydedilmemiş')
    await expect(page.locator('dialog')).toBeHidden()
    await page.click('#maps')
    await expect(page.locator('#map option').filter({hasText:'Kaydedilmedi'})).toHaveCount(0)
    await expect(page.locator('#map')).toHaveValue('0')
  })
}

test('Paylaşım panelinde Escape taslağı kapatmadan düzenlemeye döner', async ({page}) => {
  await page.click('#maps')
  await page.click('#sampleMap')
  await page.click('#shareMap')
  await expect(page.locator('#mapSharing')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#mapSharing')).toBeHidden()
  await expect(page.locator('#mapName')).toBeVisible()
  await expect(page.locator('#clear')).toBeEnabled()
})

test('Hatalı kodların ardından geçerli kod, aynı adlı haritanın üzerine yazmadan eklenir', async ({page}) => {
  await page.click('#maps')
  await page.click('#sampleMap')
  await page.click('#shareMap')
  const code = await page.inputValue('#mapCode')
  expect(code).toMatch(/^IZ1-/)
  await page.click('#backMap')
  await page.click('#clear')
  await page.click('#shareMap')
  const wrong = await page.evaluate(() => mapStore.encode(3,{name:'Üçlü',walls:[],gates:[]}))
  for (const [input,reason] of [['IZ1-!','bozuk'],[wrong,'3 kişilik']]) {
    await page.fill('#importCode',input)
    await page.click('#importMap')
    await expect(page.locator('#mapMessage')).toContainText(reason)
    await expect(page.locator('#importCode')).toHaveValue(input)
  }
  await page.fill('#importCode',code)
  await page.click('#importMap')
  await expect(page.locator('#mapName')).toHaveValue('Yörünge 2')
  await page.click('#ok')
  const {active,maps} = await page.evaluate(() => mapStore.load(2))
  expect(active).toBe(2)
  expect(maps).toHaveLength(3)
  expect(maps[1]).toEqual({name:'Yörünge',walls:[],gates:[]})
  const original = await page.evaluate(code => mapStore.decode(2,code),code)
  expect(maps[2]).toEqual({...original,name:'Yörünge 2'})
})

test('Kota hatasında eski çizim ve taslak korunur, kaydetme yeniden denenir', async ({page}) => {
  const legacy = await page.evaluate(() => {
    const walls = [key(12,12),key(18,8)]
    localStorage.setItem('iz.map2',JSON.stringify(walls))
    // Fail only the first write to the new library.
    const set = Storage.prototype.setItem
    Storage.prototype.setItem = function (k,v) {
      if (k === 'iz.maps.v1.2') {
        Storage.prototype.setItem = set
        throw new DOMException('','QuotaExceededError')
      }
      return set.call(this,k,v)
    }
    return walls
  })
  await page.click('#maps')
  await page.click('#openCustom')
  await page.fill('#mapName','Eski çizim')
  await page.click('#duplicateMap')
  await page.click('#clear')
  await page.click('#ok')
  await expect(page.locator('#mapMessage')).toContainText('kaydedilemedi')
  await expect(page.locator('#mapName')).toHaveValue('Eski çizim 2')
  expect(await page.evaluate(() => [O.map,localStorage.getItem('iz.maps.v1.2'),JSON.parse(localStorage.getItem('iz.map2'))]))
    .toEqual([0,null,legacy])
  await page.click('#ok')
  await page.reload()
  const library = await page.evaluate(() => mapStore.load(2))
  expect(library).toEqual({active:1,maps:[
    {name:'Eski çizim',walls:legacy.slice().sort((a,b)=>a-b),gates:[]},
    {name:'Eski çizim 2',walls:[],gates:[]}
  ]})
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('iz.map2')))).toEqual(legacy)
})
