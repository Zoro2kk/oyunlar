const { test, expect } = require('@playwright/test')

test.beforeEach(async ({ page }) => {
  await page.goto('/iz/')
})

test('Eski profil Normal ile açılır, iki botun seviyesi ayrı ayrı saklanır', async ({page}) => {
  await page.evaluate(() => {
    profiles[1].bot = true
    profiles[1].name = 'Eski'
    save('iz.players2', profiles)
  })
  await page.reload()
  await expect(page.locator('#scores')).toContainText('Bot · Normal')
  await page.selectOption('#count', '3')
  await page.click('#profile')
  const rows = page.locator('.player')
  await expect(rows.nth(0).locator('.level')).toBeHidden()
  await expect(rows.nth(1).locator('.level')).toHaveValue('Normal')
  await rows.nth(1).locator('.level').selectOption('Kolay')
  await rows.nth(2).getByLabel('Bot', {exact:true}).check()
  await rows.nth(2).locator('.level').selectOption('Usta')
  await page.click('#ok')
  await page.reload()
  await page.selectOption('#count','3')
  await expect(page.locator('#scores')).toContainText('Eski')
  await expect(page.locator('#scores')).toContainText('Bot · Kolay')
  await expect(page.locator('#scores')).toContainText('Bot · Usta')
  expect(await page.evaluate(() => G.p.map(p=>[p.bot,p.level]))).toEqual([[false,1],[true,0],[true,3]])
})

test('Yıldırım ayarı kaydedilene kadar değişmez ve ses tercihlerini korur', async ({page}) => {
  await page.click('#modes')
  await page.locator('.presets button').filter({hasText:'Kaos'}).click()
  await page.click('#close')
  expect(await page.evaluate(() => !!O.chaos)).toBe(false)
  await page.click('#modes')
  await page.uncheck('#osound')
  await page.locator('.presets button').filter({hasText:'Kaos'}).click()
  await expect(page.locator('#opower')).toBeChecked()
  await page.locator('.presets button').filter({hasText:'Yıldırım'}).click()
  await page.click('#ok')
  await page.reload()
  expect(await page.evaluate(() => [O.fast,O.shrink,O.jump,O.power,O.chaos,O.sound]))
    .toEqual([true,true,true,false,false,false])
})

test('İki farklı eleme kaydedilir, iz silinmeden önceki görüntü saklanır ve rövanş temiz başlar', async ({page}) => {
  await page.selectOption('#count','3')
  const snapshot = await page.evaluate(() => {
    mode='run'
    G.ready=0
    score[0]=4
    const [a,b,c]=G.p
    G.items.push({x:a.x+1,y:a.y,type:2})
    G.trail[key(c.x,c.y-1)]=[0,0,-1]
    G.trail[key(b.x-3,b.y)]=[0,0,-1]
    steer(b,4)
    G.trail[key(b.x-1,b.y)]=[0,0,-1]
    while (G.t<95) update()
    render()
    const feed=by('feed').innerText
    while (mode==='run' && G.t<500) update()
    render()
    return [feed,mode,a.kills,a.pickups,b.jumps,score,replay.clips.length,
      replay.clips[0].frames.at(-1).trail[key(c.x,c.y)][0],G.trail[key(c.x,c.y)]??null]
  })
  expect(snapshot).toEqual(['Mavi → Sarı · Rakip izi','end',2,1,1,[5,0,0],2,2,null])
  await page.click('#details')
  await expect(page.locator('tbody tr').first().locator('td')).toHaveText(['Mavi','0.19 sn','2','1','0','5'])
  await page.click('#thisRound')
  await expect(page.locator('tbody tr').first().locator('td').last()).toHaveText('1')
  await page.click('#close')
  await page.click('#replay')
  await expect(page.locator('#clip option')).toHaveCount(2)
  await page.selectOption('#clip','0')
  await expect(page.locator('#toggle')).toHaveText('Yeniden')
  await page.click('#close')
  await page.getByRole('button',{name:/Rövanş/}).click()
  expect(await page.evaluate(() => [mode,score,G.totals.map(p=>p.kills),replay.clips.length]))
    .toEqual(['run',[0,0,0],[0,0,0],0])
})

test('Tekrar son beş saniyeyi gösterir, zaman çubuğu ve hız ayarı oyunu değiştirmez', async ({page}) => {
  const before = await page.evaluate(() => {
    mode='run'
    G.ready=0
    G.p[0].y=12
    G.p[1].y=44
    G.blocks=[{x:70,y:12,w:1,h:1}]
    while (mode==='run' && G.t<6000) update()
    render()
    const hit = replay.clips[0].frames.at(-1)
    if (hit.p[0].x !== 70 || hit.p[1].x !== G.p[1].x) throw Error('Son kare yanlış konumda')
    return JSON.stringify({G,score,stats})
  })
  await page.click('#replay')
  await expect(page.locator('#seek')).toHaveAttribute('max','5000')
  await page.selectOption('#speed','0.5')
  await page.click('#toggle')
  await page.locator('#seek').press('End')
  await expect(page.locator('#elapsed')).toHaveText('5.0 / 5.0 sn')
  await page.click('#toggle')
  await expect(page.locator('#toggle')).toHaveText('Duraklat')
  await page.keyboard.press('Escape')
  expect(await page.evaluate(() => JSON.stringify({G,score,stats}))).toBe(before)
  await page.click('#play')
  expect(await page.evaluate(() => [replay.clips.length, G.deaths.length, G.totals[0].time, score]))
    .toEqual([0,0,5795,[0,1]])
})
