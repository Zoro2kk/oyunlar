const {test,expect} = require('@playwright/test')
const {version} = require('../package.json')

test('Tek dosyalı sürüm dış kaynak yüklemeden bot maçı başlatır', async ({page}) => {
  const requests = [], errors = []
  page.on('request', r => requests.push(r.url()))
  page.on('pageerror', e => errors.push(e.message))
  const response = await page.goto('/iz/dist/iz-'+version+'.html')
  expect(response.ok()).toBeTruthy()
  await page.click('#profile')
  await page.locator('.player').nth(1).getByLabel('Bot',{exact:true}).check()
  await page.locator('.level:visible').selectOption('Zor')
  await page.click('#ok')
  await page.evaluate(()=>{G.ready=0})
  await page.click('#play')
  await page.waitForFunction(()=>G.t>=200)
  expect(await page.evaluate(()=>[mode,G.p[1].level,G.p[1].bot,G.p[1].next>95]))
    .toEqual(['run',2,true,true])
  expect(requests).toHaveLength(1)
  expect(errors).toEqual([])
})

for (const [kind,path] of [['Web','/iz/'],['Tek HTML','/iz/dist/iz-'+version+'.html']]) {
  test(kind+' sürümünde tek ve çift yuva geçişi ile kayıt tutarlı',async({page})=>{
    await page.setViewportSize({width:1280,height:720})
    await page.goto(path)
    await expect(page.locator('.version')).toHaveText('v'+version)
    await expect(page).toHaveTitle(new RegExp('v'+version.replaceAll('.','\\.')+'$'))
    for (const usage of ['single','inventory']) {
      await page.click('#loadout')
      await page.click('[data-use="'+usage+'"]')
      await expect(page.locator('#savePowers')).toBeInViewport({ratio:1})
      await page.click('#savePowers')
      await page.reload()
      const single = usage==='single'
      await expect(page.locator('#scores article').first().locator('kbd')).toHaveText(single?['E']:['F','G'])
      await page.evaluate(()=>{
        G.ready=0
        G.items=[]
        G.p[0].inventory[0]=2
        G.p[0].next=10000
        play()
      })
      await page.keyboard.press('e')
      expect(await page.evaluate(()=>[G.p[0].shield,!!G.p[0].jump,G.p[0].inventory]))
        .toEqual(single?[true,false,[null]]:[false,true,[2,null]])
    }
  })
}
