const { test, expect } = require('@playwright/test')

test.beforeEach(async ({ page }) => {
  await page.goto('/iz/')
  await page.evaluate(() => {
    G.ready = 0
    G.t = 90
    G.trail = {}
    O.jump = true
    O.botJump = true
    Object.assign(G.p[1], { x: 20, y: 20, d: 0, bot: true, level: 3 })
    G.p.forEach(p => mark(p))
    Math.random = () => 0.5
  })
})

test('all levels find the only escape by turning and jumping together', async ({ page }) => {
  const jumps = await page.evaluate(() => {
    const bot = G.p[1]
    G.blocks = [{ x: 20, y: 19, w: 2, h: 1 }, { x: 21, y: 20, w: 1, h: 1 }]
    G.trail[key(20, 21)] = [0, 0, -1]
    const choices = []
    for (let level = 0; level <= 3; ++level) {
      Object.assign(bot, { level, d: 0, jump: false })
      brain(bot)
      choices.push([bot.d, bot.jump])
    }
    bot.d = 0
    bot.jump = false
    mode = 'run'
    update()
    return { choices, result: [bot.x, bot.y, bot.live, bot.cd] }
  })
  expect(jumps.choices).toEqual(Array(4).fill([1, true]))
  expect(jumps.result).toEqual([20, 22, true, 15095])
})

test('cooldown and jump setting both prevent the shortcut', async ({ page }) => {
  const decisions = await page.evaluate(() => {
    const bot = G.p[1]
    G.trail[key(21, 20)] = [0, 0, -1]
    G.items = [{ x: 23, y: 20, type: 2 }]
    return [[true, 0], [true, 2500], [false, 0]].map(([active, cd]) => {
      O.jump = active
      Object.assign(bot, { d: 0, cd })
      brain(bot)
      return [bot.d === 0, bot.jump]
    })
  })
  expect(decisions).toEqual([[true, true], [false, false], [false, false]])
})

test('expert leaves a long dead end for open space, even with a power inside', async ({ page }) => {
  const turn = await page.evaluate(() => {
    G.blocks = [
      { x: 21, y: 19, w: 16, h: 1 },
      { x: 21, y: 21, w: 16, h: 1 },
      { x: 36, y: 20, w: 1, h: 1 }
    ]
    G.items = [{ x: 24, y: 20, type: 2 }]
    brain(G.p[1])
    return G.p[1].d
  })
  expect([1, 3]).toContain(turn)
})

test('bot goes after a reachable power and avoids an obstructed portal exit', async ({ page }) => {
  const turns = await page.evaluate(() => {
    const bot = G.p[1]
    G.items = [{ x: 20, y: 24, type: 2 }]
    brain(bot)
    const power = bot.d
    bot.d = 0
    G.gates = [[20, 21], [44, 33]]
    G.trail[key(44, 33)] = [0, 0, -1]
    brain(bot)
    return [power, bot.d]
  })
  expect(turns[0]).toBe(1)
  expect(turns[1]).not.toBe(1)
})

test('expert cuts across a projected path but avoids a simultaneous head-on collision', async ({ page }) => {
  const turns = await page.evaluate(() => {
    const [rival, bot] = G.p
    Object.assign(rival, { x: 16, y: 22, d: 0 })
    const choices = []
    for (const level of [1, 3]) {
      Object.assign(bot, { d: 0, level })
      brain(bot)
      choices.push(bot.d)
    }
    Object.assign(rival, { x: 22, y: 20, d: 2 })
    bot.d = 0
    brain(bot)
    return [...choices, bot.d]
  })
  expect(turns.slice(0, 2)).toEqual([0, 1])
  expect([1, 3]).toContain(turns[2])
})
