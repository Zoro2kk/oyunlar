const { test, expect } = require('@playwright/test')

test.beforeEach(async ({page})=>{
  await page.goto('/iz/')
})

test('Güç havuzu, envanter ve sıklık saklanır. Boş havuz etkinleştirilemez',async({page})=>{
  await page.click('#loadout')
  await expect(page.locator('#pool button')).toHaveCount(14)
  await page.click('[data-use="inventory"]')
  await page.click('#newPowers')
  for(let i=7;i<14;i++) await page.click('[data-power="'+i+'"]')
  await expect(page.locator('#savePowers')).toBeDisabled()
  await page.click('[data-power="13"]')
  await page.selectOption('#powerInterval','5')
  await page.click('#savePowers')
  await page.reload()
  await expect(page.locator('#scores .powerSlot')).toHaveCount(4)
  expect(await page.evaluate(()=>[O.power,O.inventory,O.interval,O.pool,G.items.map(i=>i.type)]))
    .toEqual([true,true,5,[13],[13,13]])
  await page.click('#modes')
  await page.uncheck('#opower')
  await expect(page.locator('#oinventory')).not.toBeChecked()
  await page.check('#oinventory')
  await expect(page.locator('#opower')).toBeChecked()
  await page.click('#close')
  await page.click('#loadout')
  await page.click('[data-use="instant"]')
  await page.click('#savePowers')
  await expect(page.locator('.powerSlot')).toHaveCount(0)
  expect(await page.evaluate(()=>[O.power,O.inventory])).toEqual([true,false])
})

test('İki yuva ayrı kullanılır, doluyken güç kalır ve menüde kullanılamaz',async({page})=>{
  const result=await page.evaluate(()=>{
    Object.assign(O,{inventory:true,power:true,countdown:false})
    reset()
    const a=G.p[0]
    G.items=[]
    for(const type of [0,2,4]){
      G.items.push({x:a.x,y:a.y,type})
      collectPowers()
    }
    steer(a,5)
    render()
    return [a.inventory,a.shield,a.turbo,a.pickups,G.items[0].type]
  })
  expect(result).toEqual([[0,2],false,0,2,4])
  await page.evaluate(()=>{G.items=[];play()})
  await page.keyboard.press('g')
  await expect(page.locator('#scores article').first().locator('.powerSlot').last()).toContainText('Boş')
  expect(await page.evaluate(()=>[G.p[0].inventory,G.p[0].shield])).toEqual([[0,null],true])
  await page.keyboard.press('f')
  expect(await page.evaluate(()=>[G.p[0].inventory,G.p[0].turbo>G.t])).toEqual([[null,null],true])
})

test('Mıknatıs altı kareye kadar toplar, süre dolunca standart alana döner',async({page})=>{
  const result=await page.evaluate(()=>{
    const a=G.p[0]
    power(a,7)
    G.items=[{x:a.x+6,y:a.y,type:2},{x:a.x+6,y:a.y+1,type:0}]
    collectPowers()
    const before=[a.shield,a.turbo,G.items.length]
    G.t=5000
    G.items[0].x=a.x+3
    collectPowers()
    return [before,G.items.length,a.pickups]
  })
  expect(result).toEqual([[true,0,1],1,1])
})

test('EMP atlamayı ve kullanımı kilitler, ters kontrol üç saniyede biter. Ortak etkilenmez',async({page})=>{
  const data=await page.evaluate(()=>{
    Object.assign(O,{game:'teams',inventory:true,power:true,countdown:false})
    reset()
    mode='run'
    const [a,b,c]=G.p
    b.inventory=[2,7]
    steer(b,4)
    power(a,8)
    power(a,13)
    steer(b,4)
    steer(b,5)
    steer(b,3)
    const before=[c.emp,c.reverse,b.inventory.slice(),b.q[0],b.jump,b.shield]
    b.q=[]
    G.t=3000
    steer(b,3)
    steer(b,4)
    steer(b,5)
    return [before,b.inventory,b.q[0],b.jump,b.shield]
  })
  expect(data).toEqual([[0,0,[2,7],1,false,false],[null,7],3,true,true])
})

test('Zaman bükme yalnızca kendi son iki saniyelik izini siler, engelde harcanmaz',async({page})=>{
  const result=await page.evaluate(()=>{
    Object.assign(O,{power:true,inventory:true,countdown:false})
    reset()
    mode='run'
    G.items=[]
    const [a,b]=G.p
    a.inventory=[9,null]
    steer(a,5)
    const early=a.inventory[0]
    for(let i=0;i<420;i++)update()
    const initial=key(10,28)
    const far=key(a.x,a.y)
    const other=key(b.x,b.y)
    G.blocks.push({x:10,y:28,w:1,h:1})
    steer(a,5)
    const blocked=a.inventory[0]
    G.blocks=[]
    steer(a,5)
    return [early,blocked,a.inventory,a.x,a.y,G.t,G.trail[initial][0],!!G.trail[far],G.trail[other][0],a.pickups]
  })
  expect(result).toEqual([9,9,[null,null],10,28,2100,0,false,1,0])
})

test('Ölümde güçler sıfırlanır ve tekrar karesi bağımsız kalır',async({page})=>{
  const result=await page.evaluate(()=>{
    O.game='lives'
    reset()
    const p=G.p[0]
    Object.assign(p,{inventory:[7,9],magnet:4000,reverse:3000,emp:3000})
    G.t=50
    crash(p,'Duvar')
    const frame=replay.clips[0].frames[0]
    G.t=1250
    modeTick()
    return [p.live,p.inventory,p.magnet,p.reverse,p.emp,frame.p[0].inventory,frame.p[0].emp,canRewind(p)]
  })
  expect(result).toEqual([true,[null,null],0,0,0,[7,9],3000,false])
})

test('Oda sunucusu konuk tuşlarını yalnızca kendi envanterine iletir',async({page:host,browser})=>{
  const client=await browser.newPage()
  try {
    for(const p of [host,client]){
      await p.goto('http://127.0.0.1:8765/')
      await p.click('#online')
      await p.click('#net summary')
    }
    await host.click('#create')
    await expect(host.locator('#output')).not.toHaveValue('')
    await client.fill('#input',await host.inputValue('#output'))
    await client.click('#enter')
    await client.waitForFunction(()=>guest===1)
    await host.evaluate(()=>{
      Object.assign(O,{power:true,inventory:true,countdown:false})
      reset()
      G.items=[]
      for (const p of G.p) {
        p.inventory=[2,7]
        p.next=10000
      }
      play()
    })
    await client.waitForFunction(()=>mode==='run'&&G.p[1].inventory[1]===7)
    await expect(client.locator('#loadout')).toBeDisabled()
    await expect(client.locator('#scores article').last().locator('kbd')).toHaveText(['F','G'])
    await client.keyboard.press('f')
    await client.keyboard.press('g')
    for (const p of [client,host]) {
      await p.waitForFunction(()=>G.p[1].shield&&G.p[1].magnet>G.t)
      expect(await p.evaluate(()=>G.p.map(p=>p.inventory))).toEqual([[2,7],[null,null]])
    }
    await host.evaluate(()=>{
      O.singleSlot=true
      reset()
      G.items=[]
      for (const p of G.p) {
        p.inventory=[2]
        p.next=10000
      }
      play()
    })
    await client.waitForFunction(()=>mode==='run' && O.singleSlot && G.p[1].inventory[0]===2)
    await expect(client.locator('#scores article').last().locator('kbd')).toHaveText(['E'])
    await client.keyboard.press('e')
    for (const p of [client,host]) {
      await p.waitForFunction(()=>G.p[1].shield)
      expect(await p.evaluate(()=>G.p.map(p=>p.inventory))).toEqual([[2],[null]])
    }
  }finally{await client.close()}
})

test('Aynı anda iki EMP toplanırsa iki etki de geçerlidir',async({page})=>{
  const data=await page.evaluate(()=>{
    O.power=true
    O.inventory=false
    reset()
    G.items=G.p.map(p=>({type:13,x:p.x,y:p.y}))
    collectPowers()
    return [G.items.length,G.p.map(p=>[p.emp,p.pickups])]
  })
  expect(data).toEqual([0,[[3000,1],[3000,1]]])
})

test('1280 × 720 masaüstünde iki yuva ve alt menü ekrana sığar',async({page})=>{
  await page.setViewportSize({width:1280,height:720})
  await page.click('#loadout')
  await page.click('[data-use="inventory"]')
  await page.click('#savePowers')
  await expect(page.locator('.powerSlot')).toHaveCount(4)
  const bottom = await page.locator('footer').evaluate(el=>el.getBoundingClientRect().bottom)
  expect(bottom).toBeLessThanOrEqual(720)
})

test('Tek yuva doluyken ikinci güç yerde kalır, aynı tuş güçten sonra atlar',async({page})=>{
  await page.click('#loadout')
  await page.click('[data-use="single"]')
  await page.click('#savePowers')
  await page.reload()
  await expect(page.locator('#scores .powerSlot')).toHaveCount(2)
  const result=await page.evaluate(()=>{
    mode='run'
    G.ready=0
    const p=G.p[0]
    G.items=[{x:p.x,y:p.y,type:0}]
    collectPowers()
    G.items=[{x:p.x,y:p.y,type:2}]
    collectPowers()
    const before=[...p.inventory,G.items.length]
    sendAction(0,4)
    const used=p.turbo>G.t && p.inventory[0]===null && !p.jump
    sendAction(0,4)
    collectPowers()
    return [before,used,p.jump,p.inventory,G.items.length]
  })
  expect(result).toEqual([[0,1],true,true,[2],0])
})
