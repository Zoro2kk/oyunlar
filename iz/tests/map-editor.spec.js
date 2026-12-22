const {test, expect} = require('@playwright/test')

async function open(page, count=2) {
  await page.click('#maps')
  await page.click('#openCustom')
  const r = await page.locator('#board').boundingBox()
  const xy = ([x,y]) => [r.x+r.width*(x+.5)/(count===2?96:128),r.y+r.height*(y+.5)/(count===2?56:72)]
  return {
    tool: id=>page.click('[data-tool="'+id+'"]'),
    at: point=>page.mouse.click(...xy(point)),
    async drag(from,to) {
      await page.mouse.move(...xy(from))
      await page.mouse.down()
      await page.mouse.move(...xy(to),{steps:4})
      await page.mouse.up()
    }
  }
}

test.beforeEach(async ({page})=>{
  await page.goto('/iz/')
})

test('Dört yönlü çizgi tek adımda geri alınabilir, yeniden çizmek yineleme geçmişini siler',async ({page})=>{
  const {tool,drag,at} = await open(page)
  const stats = page.locator('#mapStats')
  await page.selectOption('#symmetry','xy')
  await tool('line')
  await drag([8,10],[18,10])
  await expect(stats).toContainText('24 duvar')
  await page.keyboard.press('Control+z')
  await expect(stats).toContainText('0 duvar')
  await page.keyboard.press('Control+Shift+z')
  await expect(stats).toContainText('24 duvar')
  await page.click('#clear')
  await page.click('#undo')
  await expect(stats).toContainText('24 duvar')
  await tool('erase')
  await at([8,10])
  await expect(page.locator('#redo')).toBeDisabled()
  await page.click('#ok')
  const result = await page.evaluate(()=>[custom.walls.length,G.blocks.length,...[10,44].map(y=>
    [8,10,18,76,84,86].map(x=>solid(x,y)))])
  const row = [false,true,true,true,true,false]
  expect(result).toEqual([20,4,row,row])
})

test('İçi boş kutu, eksenler ve iptal edilen sürükleme',async ({page})=>{
  const {drag,tool} = await open(page)
  await tool('box')
  await page.selectOption('#symmetry','x')
  await drag([14,16],[8,8])
  await expect(page.locator('#mapStats')).toContainText('28 duvar')
  await page.selectOption('#symmetry','y')
  await tool('wall')
  const r = await page.locator('#board').boundingBox()
  await page.mouse.move(r.x+r.width/2,r.y+r.height/2)
  await page.mouse.down()
  await page.mouse.move(r.x+r.width/2,r.y+10)
  await page.evaluate(()=>by('board').dispatchEvent(new PointerEvent('pointercancel',{pointerId:1})))
  await page.mouse.up()
  await page.click('#ok')
  expect(await page.evaluate(()=>[custom.walls.length,solid(8,12),solid(10,12),solid(87,12),solid(85,12)]))
    .toEqual([28,true,false,true,false])
})

test('Portal için iki geçerli nokta gerekir, silgi ve geri alma çifti birlikte işler',async ({page})=>{
  const {tool,at} = await open(page)
  await at([10,8])
  await tool('gate')
  await expect(page.locator('#symmetry')).toBeDisabled()
  await at([10,8])
  await expect(page.locator('#mapMessage')).toContainText('duvarsız')
  await at([15,28])
  await expect(page.locator('#mapMessage')).toContainText('Başlangıç')
  await at([14,9])
  await page.click('#ok')
  await expect(page.locator('#mapMessage')).toContainText('Esc')
  await page.keyboard.press('Escape')
  await expect(page.locator('#drawTip')).toContainText('İlk')
  await at([15,9])
  await at([17,10])
  await expect(page.locator('#mapMessage')).toContainText('4 kare')
  await at([79,42])
  await tool('erase')
  await at([79,42])
  await expect(page.locator('#mapStats')).toContainText('0 portal')
  await page.click('#undo')
  await expect(page.locator('#mapStats')).toContainText('1 portal')
  await tool('line')
  await at([15,9])
  await page.click('#ok')
  await page.reload()
  expect(await page.evaluate(()=>[custom.walls,G.gates,solid(15,9),portals.exit(79,42)]))
    .toEqual([[778],[[15,9],[79,42]],false,[15,9]])
})

test('Bağlantı uyarısı karşılıklı portal eklenince kalkar, dört çiftten fazlası eklenemez',async ({page})=>{
  const {drag,tool,at} = await open(page)
  await tool('line')
  await drag([48,0],[48,55])
  await expect(page.locator('#mapMessage')).toContainText('kopuk')
  await tool('gate')
  for (const point of [[8,10],[80,10]]) await at(point)
  await expect(page.locator('#mapMessage')).not.toContainText('kopuk')
  for (const point of [[10,18],[80,18],[18,38],[80,38],[18,46],[80,46]]) await at(point)
  await at([86,6])
  await expect(page.locator('#mapMessage')).toContainText('Dört çift')
  await page.click('#ok')
  expect(await page.evaluate(()=>[G.gates.length,portals.exit(18,46),solid(48,0),solid(49,55)]))
    .toEqual([8,[80,46],true,true])
})

test('Başlangıç yolu üzerindeki çift bu turda görünmez, sonraki çiftin numarası ve eski kayıt kalır', async ({page})=>{
  const result = await page.evaluate(()=>{
    const gates = [[13,28],[20,20],[22,12],[56,48]]
    const design = {name:'Gece',walls:[key(10,28),key(40,20)],gates}
    mapStore.save(2,{maps:[design],active:0})
    O.map = 5
    reset()
    replay.capture(G)
    return [G.gateIds,replay.frames[0].gateIds,G.gates,solid(10,28),solid(40,20),custom.gates.length]
  })
  expect(result).toEqual([[1],[1],[[22,12],[56,48]],false,true,4])
})

test('Rastgele dizilim önizlemesi anlık oyuna dokunmaz ve ilk turdaki konumlar aynı kalır',async ({page})=>{
  await page.selectOption('#count','4')
  const original = await page.evaluate(()=>{
    Object.assign(O,{blocks:true,shuffle:true})
    reset()
    window.layouts = []
    const preview = mapPreview
    mapPreview = index=>{
      const result = preview(index)
      layouts.push(structuredClone(result))
      return result
    }
    return JSON.stringify(G)
  })
  await open(page,4)
  await page.click('#sampleMap')
  expect(await page.evaluate(()=>JSON.stringify(G))).toEqual(original)
  await page.click('#ok')
  const matches = await page.evaluate(()=>{
    const scene = layouts[0]
    const positions = s=>s.p.map(({x,y,d})=>[x,y,d])
    installMap(scene,custom,startZone(positions(scene)))
    return JSON.stringify([scene.gates,scene.blocks,positions(scene)])===
      JSON.stringify([G.gates,G.blocks,positions(G)])
  })
  expect(matches).toBe(true)
})

test('Tek dosyada 1280 × 720 editörü ve paylaşım araçları kaydırmadan kullanılabilir',async ({page})=>{
  const {version} = require('../package.json')
  await page.setViewportSize({width:1280,height:720})
  await page.goto('/iz/dist/iz-'+version+'.html')
  await page.click('#maps')
  for (const id of ['sampleMap','shareMap','backMap']) {
    await page.click('#'+id)
    expect(await page.evaluate(()=>dialog.scrollWidth<=dialog.clientWidth && dialog.scrollHeight<=dialog.clientHeight)).toBe(true)
    await expect(page.locator('#ok')).toBeInViewport({ratio:1})
  }
  await page.click('#ok')
  await expect(page.locator('#hint')).toContainText('Yörünge')
  expect(await page.evaluate(()=>[O.map,G.gates.length,G.blocks.length>0])).toEqual([5,4,true])
})
