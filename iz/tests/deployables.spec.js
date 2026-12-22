const { test, expect } = require('@playwright/test')

test.beforeEach(async ({page}) => {
  await page.goto('/iz/')
})

test('Mayın izin yanına kurulur, basan rakibi eler ve sahibine eleme yazar', async ({page}) => {
  const result = await page.evaluate(() => {
    mode = 'run'
    G.ready = 0
    const [a,b] = G.p
    for (let i = 1; i <= 3; i++) G.trail[key(a.x-i,a.y)] = [a.i,0,-1]
    power(a,10)
    const m = G.mines[0]
    const clear = m.x < a.x && !G.trail[key(m.x,m.y)] && !free(m.x,m.y)
    Object.assign(b,{x:m.x-1,y:m.y,d:0,next:5})
    update()
    return [clear,b.live,G.mines.length,a.kills,G.deaths[0]?.reason,score]
  })
  expect(result).toEqual([true,false,0,1,'Mayın',[1,0]])
})

test('Mayın sahibine ve takımına zarar vermez, rakibin kalkanını tüketir', async ({page}) => {
  const result = await page.evaluate(() => {
    O.game = 'teams'
    return [0,2,1].map(i => {
      reset()
      mode = 'run'
      G.ready = 0
      deployables.activate(G.p[0],10)
      const m = G.mines[0], p = G.p[i]
      Object.assign(p,{x:m.x-1,y:m.y,d:0,next:5,shield:true})
      update()
      return [p.live,p.shield,G.p[0].kills]
    })
  })
  expect(result).toEqual([[true,true,0],[true,true,0],[true,false,0]])
})

test('Geçici duvar ve mayın süre dolunca silinir, eski tekrar kareleri korunur', async ({page}) => {
  const result = await page.evaluate(() => {
    const [a,b] = G.p
    const original = G.blocks
    deployables.activate(a,11)
    deployables.activate(b,10)
    deployables.activate(a,12)
    replay.capture(G)
    const frame = replay.frames.at(-1)
    const placed = G.blocks.at(-1)
    const solidNow = solid(a.x-3,a.y)
    G.t = 5000
    deployables.tick()
    const middle = [solid(a.x-3,a.y), G.mines.length, G.clones.length]
    G.t = 8000
    deployables.tick()
    const ctx = document.createElement('canvas').getContext('2d')
    ctx.canvas.width = canvas.width
    ctx.canvas.height = canvas.height
    deployables.paint(frame,ctx)
    const visible = ctx.getImageData(placed.x*10+5,placed.y*10+5,1,1).data[3] > 0
    return [original.length,placed.w,placed.h,solidNow,middle,G.mines.length,visible,
      frame.blocks.length,frame.mines.length,frame.clones.length]
  })
  expect(result).toEqual([0,1,5,true,[false,1,0],0,true,1,1,1])
})

test('Duvar oyuncuların, portalların, güçlerin ve hedeflerin üstüne kurulamaz', async ({page}) => {
  const result = await page.evaluate(() => {
    return ['rival','gate','item','race','king'].map(type => {
      reset()
      const [a,b] = G.p
      const point = {x:a.x-3,y:a.y}
      if (type === 'rival') Object.assign(b,point)
      if (type === 'gate') G.gates.push([point.x,point.y])
      if (type === 'item') G.items.push({...point,type:1})
      if (type === 'race') G.obj = {kind:type,points:[point]}
      if (type === 'king') G.obj = {kind:type,holder:-1,crown:point}
      return deployables.activate(a,11)
    })
  })
  expect(result).toEqual([false,false,false,false,false])
})

test('Klon engeli döner, puan veya kalıcı iz üretmez ve sahibi elenince silinir', async ({page}) => {
  const result = await page.evaluate(() => {
    const a = G.p[0]
    deployables.activate(a,12)
    const c = G.clones[0], trace = JSON.stringify(G.trail)
    G.blocks.push({x:c.x+dx[c.d]*2,y:c.y+dy[c.d]*2,w:1,h:1})
    G.t = c.next
    deployables.tick()
    const moved = G.clones[0]
    const turned = moved.d !== c.d && (moved.x !== c.x || moved.y !== c.y)
    const untouched = trace === JSON.stringify(G.trail) && a.x === c.x && a.y === c.y
    die(a)
    deployables.tick()
    return [turned,untouched,score,G.clones.length]
  })
  expect(result).toEqual([true,true,[0,0],0])
})

test('Rakip geçici duvara çarparsa elemeyi duvarı kuran oyuncu alır', async ({page}) => {
  const result = await page.evaluate(() => {
    mode = 'run'
    G.ready = 0
    const [a,b] = G.p
    a.d = 1
    power(a,11)
    const barrier = G.blocks.at(-1)
    Object.assign(b,{x:a.x,y:barrier.y-1,d:1,next:5})
    update()
    return [barrier.w,barrier.h,b.live,a.kills,G.deaths[0]?.reason]
  })
  expect(result).toEqual([5,1,false,1,'Geçici duvar'])
})
