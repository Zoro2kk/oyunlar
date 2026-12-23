const { test, expect } = require('@playwright/test')

test.beforeEach(async ({ page }) => {
  await page.goto('/iz/')
})

test('Kral accumulates hold time, protects a transfer, drops the crown and awards the longest hold', async ({ page }) => {
  const result = await page.evaluate(() => {
    O.game = 'king'
    reset()
    const [a, b] = G.p, obj = G.obj
    const step = t => { G.t = t; return objectives.tick() }
    Object.assign(a, obj.crown)
    step(1000)
    const first = obj.holder
    Object.assign(b, { x:a.x + 2, y:a.y })
    step(2495)
    const locked = obj.holder
    step(2500)
    const stolen = obj.holder
    a.x -= 10
    die(b)
    step(5000)
    const dropped = obj.holder
    const win = step(60000)
    return { first, locked, stolen, dropped, held:obj.held, win }
  })
  expect(result).toEqual({ first:0, locked:0, stolen:1, dropped:-1, held:[1500, 2500], win:[1] })
})

test('Yarış only counts numbered checkpoints in order and handles a simultaneous finish', async ({ page }) => {
  const result = await page.evaluate(() => {
    O.game = 'race'
    reset()
    const obj = G.obj
    Object.assign(G.p[0], obj.points[1])
    objectives.tick()
    const skipped = obj.progress[0]
    let outcome
    for (const point of obj.points) {
      Object.assign(G.p[0], point)
      Object.assign(G.p[1], { x:point.x + 2, y:point.y })
      outcome = objectives.tick()
    }
    return { skipped, progress:obj.progress, outcome }
  })
  expect(result).toEqual({ skipped:0, progress:[5, 5], outcome:[] })
})

test('Yarış checks an outright finish and the 90-second fallback', async ({ page }) => {
  const results = await page.evaluate(() => {
    O.game = 'race'
    return [3, 5].map(n => {
      reset()
      const obj = G.obj
      let result
      for (const point of obj.points.slice(0, n)) {
        Object.assign(G.p[1], point)
        result = objectives.tick()
      }
      if (n === 3) {
        if (result !== null) throw new Error('Premature finish')
        G.t = 90000
        result = objectives.tick()
      }
      return result
    })
  })
  expect(results).toEqual([[1], [1]])
})

test('Bomba transfers without resetting the fuse, then eliminates the holder exactly once', async ({ page }) => {
  const result = await page.evaluate(() => {
    O.game = 'bomb'
    by('count').value = '3'
    reset()
    const obj = G.obj, [a, b] = G.p
    obj.holder = a.i
    Object.assign(b, { x:a.x + 2, y:a.y })
    G.t = 14000
    objectives.tick()
    G.t = 14995
    objectives.tick()
    const locked = obj.holder
    G.t = 15000
    const first = objectives.tick()
    const survivor = G.p.find(p => p.live && p.i !== obj.holder)
    G.t = 30000
    const second = objectives.tick()
    return { locked, first, second, survivor:survivor.i, kills:a.kills, deaths:G.deaths.map(e => e.reason) }
  })
  expect(result.locked).toBe(1)
  expect(result.first).toBeNull()
  expect(result.second).toEqual([result.survivor])
  expect(result.kills).toBe(1)
  expect(result.deaths).toEqual(['Bomba', 'Bomba'])
})

test('Bomba starts a new fuse after an early carrier death', async ({ page }) => {
  const result = await page.evaluate(() => {
    O.game = 'bomb'
    by('count').value = '3'
    reset()
    const obj = G.obj
    die(G.p[obj.holder])
    G.t = 1500
    const result = objectives.tick()
    return [result, G.p[obj.holder].live, obj.deadline]
  })
  expect(result).toEqual([null, true, 16500])
})

test('a race bot follows a detour around a wall and reaches the checkpoint', async ({ page }) => {
  const result = await page.evaluate(() => {
    O.game = 'race'
    reset()
    const bot = G.p[1]
    Math.random = () => 0.5
    G.trail = {}
    Object.assign(bot, { x:20, y:20, d:0, bot:true, level:3 })
    G.blocks = [{ x:21, y:15, w:1, h:18 }]
    G.obj.points[0] = { x:26, y:20 }
    mark(bot)
    brain(bot)
    const first = bot.d
    mode = 'run'
    G.ready = 0
    for (let i = 0; i < 600 && !G.obj.progress[1]; ++i) update()
    return [first, G.obj.progress[1]]
  })
  expect(result).toEqual([3, 1])
})

test('the crown stays outside a sealed room on a custom map', async ({ page }) => {
  const result = await page.evaluate(() => {
    O.game = 'king'
    reset()
    const x = cols / 2, y = rows / 2
    G.blocks = [
      { x:x-5, y:y-5, w:11, h:1 }, { x:x-5, y:y+5, w:11, h:1 },
      { x:x-5, y:y-5, w:1, h:11 }, { x:x+5, y:y-5, w:1, h:11 }
    ]
    objectives.start()
    const crown = G.obj.crown
    return Math.max(Math.abs(crown.x - x), Math.abs(crown.y - y)) > 5 && free(crown.x, crown.y)
  })
  expect(result).toBe(true)
})
