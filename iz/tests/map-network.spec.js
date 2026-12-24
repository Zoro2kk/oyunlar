const { test, expect } = require('@playwright/test')

const gates = [[16,10],[76,42],[44,10],[40,42]]

test('Oda yalnız seçili haritayı iletir, konuk çizimlerini korur', async ({page:host,browser}) => {
  const remote = await browser.newPage()
  try {
    for (const p of [host,remote]) await p.goto('http://127.0.0.1:8765/')
    await host.evaluate(gates => {
      mapStore.save(2,{active:0,maps:[
        {name:'Çift Geçit',walls:[key(12,12),key(24,14)],gates},
        {name:'Dönüş',walls:[key(10,8)],gates:[[22,20],[64,36]]},
        {name:'Özel taslak',walls:[key(34,8)],gates:[]}
      ]})
      O.map = 5
      reset()
    },gates)
    const local = await remote.evaluate(() => {
      mapStore.save(2,{active:0,maps:[{name:'Konuğun çizimi',walls:[key(20,6)],gates:[]}]})
      return mapStore.load(2)
    })

    // Inspect actual relay messages, including packets split across several frames.
    const packets = []
    host.on('websocket', socket => {
      let data = ''
      socket.on('framesent', ({payload}) => {
        if (typeof payload !== 'string' || !['+','!'].includes(payload[0])) return
        data += payload.slice(1)
        if (payload[0] === '!') {
          packets.push(data)
          data = ''
        }
      })
    })
    for (const p of [host,remote]) {
      await p.click('#online')
      await p.click('#net summary')
    }
    await host.click('#create')
    await expect(host.locator('#output')).not.toHaveValue('')
    await remote.fill('#input',await host.inputValue('#output'))
    await host.click('#close')
    await host.click('#maps')
    await host.click('#newMap')
    await host.fill('#mapName','Misafir bekleniyor')
    await remote.click('#enter')
    await remote.waitForFunction(() => guest === 1 && G.mapName === 'Çift Geçit')
    await expect(host.locator('#mapName')).toBeVisible()
    await expect(host.locator('#mapName')).toHaveValue('Misafir bekleniyor')
    await host.selectOption('#map',{label:'Çift Geçit'})
    await host.click('#ok')
    for (const id of ['count','maps','games','modes','profile','loadout','reset'])
      await expect(remote.locator('#'+id)).toBeDisabled()
    expect(await remote.evaluate(() => [O.map,G.gates,solid(12,12),solid(25,15)]))
      .toEqual([5,gates,true,true])

    await host.evaluate(() => {
      mode = 'run'
      G.ready = 0
      Object.assign(G.p[0],{x:43,y:10,d:0,next:5})
      update()
      pause()
    })
    await remote.waitForFunction(() => mode === 'pause')
    expect(await remote.evaluate(() => [G.p[0].x,G.p[0].y,replay.frames.at(-1).gates]))
      .toEqual([40,42,gates])

    await host.evaluate(() => {
      const library = mapStore.load(2)
      mapStore.save(2,{...library,active:1})
      reset()
    })
    await remote.waitForFunction(() => G.mapName === 'Dönüş')
    expect(await remote.evaluate(() => [O.map,G.gates,solid(10,8),solid(12,12),mapStore.load(2)]))
      .toEqual([5,[[22,20],[64,36]],true,false,local])
    await expect.poll(() => packets.join('\n')).toContain('Dönüş')
    const wire = packets.join('\n')
    expect(wire).toContain('Çift Geçit')
    expect(wire).not.toMatch(/Özel taslak|Misafir bekleniyor|"(maps|walls|library|custom)":/)
  } finally {
    await remote.close()
  }
})

test('Aynı boyuttaki üç ve dört kişilik arenaların harita seçimleri birbirinden bağımsızdır', async ({page}) => {
  await page.goto('/iz/')
  await page.evaluate(() => {
    for (const n of [3,4]) {
      mapStore.save(n,{active:0,maps:[{
        name:'Saha '+n, walls:[12*128+n*10], gates:[[n*10,8],[80,40]]
      }]})
    }
    O.map = 5
  })
  for (const n of [3,4,3]) {
    await page.selectOption('#count',String(n))
    expect(await page.evaluate(() => [G.mapName,G.gates,solid(30,12),solid(40,12)]))
      .toEqual(['Saha '+n,[[n*10,8],[80,40]],n===3,n===4])
  }
})

test('On iki modda da özel harita, portal çiftleri ve ilk 20 adım korunur', async ({page}) => {
  await page.goto('/iz/')
  const checked = await page.evaluate(gates => {
    for (const n of [2,3,4]) {
      const width = n === 2 ? 96 : 128
      // The second wall deliberately crosses player one's starting path.
      const walls = [12*width+12, n===2 ? 28*width+16 : 16*width+22]
      mapStore.save(n,{active:0,maps:[{name:'Parkur '+n,walls,gates}]})
    }
    return Object.keys(games).map(game => {
      const n = minPlayers(game)
      by('count').value = n
      Object.assign(O,{game,map:5,countdown:false})
      reset()
      for (const p of G.p) p.bot = false
      const starts = G.p.filter(p=>p.live).map(p=>({...p}))
      mode = 'run'
      for (let i = 0; i < 20*19 && mode === 'run'; i++) update()
      const safe = starts.every(({i,x,y,d}) =>
        G.p[i].live && G.p[i].x === x+20*dx[d] && G.p[i].y === y+20*dy[d])
      return {game,n,name:G.mapName,wall:solid(12,12),gates:G.gates,safe}
    })
  },gates)
  expect(checked).toHaveLength(10)
  for (const run of checked)
    expect(run,run.game).toMatchObject({name:'Parkur '+run.n,wall:true,gates,safe:true})
})
