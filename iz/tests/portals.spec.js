const { test, expect } = require('@playwright/test')

test.beforeEach(async ({ page }) => {
  await page.goto('/iz/')
  await page.evaluate(() => {
    const gates = [[1, 8], [12, 8], [21, 20], [37, 13], [26, 21], [45, 35], [79, 21], [60, 26]]
    mapStore.save(2, {active:0, maps:[{name:'Dört çift', walls:[], gates}]})
    O.map = 5
    reset()
    Object.assign(G, {ready:0, t:90, r:4, trail:{}})
    Object.assign(G.p[0], { x:20, y:20, d:0 })
    Object.assign(G.p[1], { x:61, y:26, d:2 })
    G.p.forEach(p => mark(p))
    Math.random = () => 0.5
  })
})

test('players travel through separate pairs in both directions after another pair shrinks away', async ({ page }) => {
  const result = await page.evaluate(() => {
    mode = 'run'
    update()
    return {
      positions:G.p.map(p => [p.x, p.y, p.d, p.live]),
      entries:[!!G.trail[key(21, 20)], !!G.trail[key(60, 26)]],
      links:G.p.map(p => G.trail[key(p.x, p.y)][2]),
      inactive:portals.exit(12, 8)
    }
  })
  expect(result.positions).toEqual([[37, 13, 0, true], [79, 21, 2, true]])
  expect(result.entries).toEqual([false, false])
  expect(result.links).toEqual([-1, -1])
  expect(result.inactive).toEqual([12, 8])
})

test('a bot seeks a remote pickup through pair three and rejects a blocked exit', async ({ page }) => {
  const result = await page.evaluate(() => {
    mode = 'run'
    const bot = G.p[0]
    Object.assign(bot, { x:26, bot:true, level:3 })
    mark(bot)
    G.items = [{ x:47, y:35, type:2 }]
    G.trail[key(45, 35)] = [1, 0, -1]
    brain(bot)
    const blocked = bot.d
    delete G.trail[key(45, 35)]
    bot.d = 0
    update()
    return [blocked, bot.x, bot.y, bot.live]
  })
  expect(result[0]).not.toBe(1)
  expect(result.slice(1)).toEqual([45, 35, true])
})

test('a bot can turn and jump over a trail into the fourth portal pair', async ({ page }) => {
  const result = await page.evaluate(() => {
    mode = 'run'
    const bot = G.p[0]
    Object.assign(bot, { bot:true, level:3 })
    G.blocks = [{ x:20, y:19, w:2, h:1 }, { x:21, y:20, w:1, h:1 }]
    G.gates[2] = [31, 20]
    O.botJump = true
    G.gates[6] = [20, 22]
    G.gates[7] = [49, 37]
    G.trail[key(20, 21)] = [1, 0, -1]
    update()
    return [bot.x, bot.y, bot.d, bot.live, bot.jumps]
  })
  expect(result).toEqual([49, 37, 1, true, 1])
})

test('portal numbers, colors and visible pairs match the recorded border in a replay', async ({ page }) => {
  const result = await page.evaluate(() => {
    const layer = document.createElement('canvas')
    layer.width = canvas.width
    layer.height = canvas.height
    const ctx = layer.getContext('2d')
    const labels = []
    const draw = ctx.fillText.bind(ctx)
    ctx.fillText = (s, x, y) => {
      labels.push([s, ctx.fillStyle])
      draw(s, x, y)
    }
    portals.paint(G, ctx)
    const active = labels.splice(0)
    portals.paint({gates:G.gates, r:0}, ctx)
    return { active, replay:labels, colors:portals.colors }
  })
  expect(new Set(result.colors).size).toBe(4)
  const expected = result.colors.flatMap((color, i) => Array(2).fill([String(i + 1), color]))
  expect(result.active).toEqual(expected.slice(2))
  expect(result.replay).toEqual(expected)
})

test('an inventory bot clears its trail at a remote exit before entering the portal', async ({ page }) => {
  const result = await page.evaluate(() => {
    mode = 'run'
    Object.assign(O, {power:true, inventory:true})
    const bot = G.p[0]
    Object.assign(bot, {bot:true, level:3, inventory:[6, null]})
    G.blocks = [{x:20, y:19, w:1, h:1}, {x:20, y:21, w:1, h:1}]
    G.trail[key(37, 13)] = [bot.i, 0, -1]
    update()
    return [bot.live, bot.x, bot.y, bot.inventory[0]]
  })
  expect(result).toEqual([true, 37, 13, null])
})
