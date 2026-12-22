const { test, expect } = require('@playwright/test')

test.beforeEach(async ({page}) => {
  await page.goto('/iz/')
  await page.click('#games')
  await page.click('button[data-game="territory"]')
  await page.click('#chooseGame')
})

test('Kendi izini kapatmak iç kareleri kazandırır, 60. saniyede tur biter', async ({page}) => {
  const result = await page.evaluate(() => {
    mode = 'run'
    G.ready = 0
    const p = G.p[0]
    const before = territory.snapshot(G)
    for (const d of [0,1,2,3]) {
      steer(p,d)
      for (let i = 0; i < 4*19; i++) update()
    }
    const owner = territory.canCross(p,p.x,p.y)
    const rival = territory.canCross(G.p[1],p.x,p.y)
    const tail = Object.values(G.trail).filter(cell => cell[0] === p.i)
    G.t = 59995
    for (const actor of G.p) actor.next = 60020
    update()
    render()
    return [before.counts, G.obj.counts, owner, rival, tail.length, mode, score]
  })
  expect(result).toEqual([[0,0], [9,0], true, false, 1, 'round', [1,0]])
  await expect(page.locator('#scores')).toContainText('9 kare')
  await page.click('#play')
  expect(await page.evaluate(() => G.obj.counts)).toEqual([0,0])
})

test('Rakibin alanını yeniden kapatmak kareleri devreder ve eşitlikte kazanan olmaz', async ({page}) => {
  const result = await page.evaluate(() => {
    const [a,b] = G.p
    Object.assign(a,{x:10,y:10})
    Object.assign(b,{x:17,y:17})
    G.trail = {}
    mark(a)
    mark(b)
    territory.start()
    function box(p,directions,n) {
      for (const d of directions) for (let i = 0; i < n; i++) {
        const prev = key(p.x,p.y)
        p.x += dx[d]
        p.y += dy[d]
        mark(p,prev)
        territory.tick()
      }
    }
    box(a,[0,1,2,3],6)
    const first = territory.snapshot(G)
    box(b,[2,3,0,1],5)
    const received = JSON.parse(JSON.stringify(G.obj))
    const ctx = document.createElement('canvas').getContext('2d')
    territory.paint({p:G.p,obj:received},ctx)
    const pixel = ctx.getImageData(135,135,1,1).data
    G.t = 60000
    return [first.counts,received.counts,pixel[0]>pixel[1],territory.tick()]
  })
  expect(result).toEqual([[25,0],[16,16],true,[]])
})

test('Atlama ve silinen iz boşluğundan sahte alan oluşmaz', async ({page}) => {
  const result = await page.evaluate(() => {
    const totals = []
    for (const gap of ['jump','erase','none']) {
      reset()
      const p = G.p[0]
      const missing = key(p.x+2,p.y)
      G.blocks.push({x:p.x+1,y:p.y+1,w:1,h:1})
      for (const d of [0,1,2,3]) for (let i=0; i<4; i++) {
        p.x += dx[d]
        p.y += dy[d]
        if (gap === 'jump' && key(p.x,p.y) === missing) continue
        mark(p)
        if (gap === 'erase' && d === 2) delete G.trail[missing]
        territory.tick()
      }
      totals.push(G.obj.counts[0])
    }
    return totals
  })
  expect(result).toEqual([0,0,8])
})

test('Botlar klasik haritada kendi izlerini kapatarak alan kazanır', async ({page}) => {
  const result = await page.evaluate(() => {
    mode = 'run'
    G.ready = 0
    for (const p of G.p) p.bot = true
    while (G.t < 6000 && mode === 'run') update()
    return G.obj.counts
  })
  for (const n of result) expect(n).toBeGreaterThan(0)
})
