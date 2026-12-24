const { test, expect } = require('@playwright/test')

test.beforeEach(async ({ page }) => {
  await page.goto('/iz/')
  await page.evaluate(() => {
    Object.assign(O, { power:true, inventory:true, countdown:false, sound:false, jump:true, botJump:true })
    reset()
    G.t = 90
    G.trail = {}
    G.items = []
    Object.assign(G.p[0], { x:65, y:20, d:2 })
    Object.assign(G.p[1], { x:20, y:20, d:0, bot:true, level:3 })
    G.p.forEach(p => mark(p))
    Math.random = () => 0.5
  })
})

test('bot saves its portal and takes the second slot to cut a trap in its own trail', async ({ page }) => {
  const result = await page.evaluate(() => {
    mode = 'run'
    O.jump = false
    const bot = G.p[1]
    bot.inventory = [5, 6]
    useBotInventory(bot)
    const reserved = bot.inventory.slice()
    G.trail[key(20, 21)] = [1, 0, -1]
    G.blocks = [{ x:20, y:19, w:2, h:1 }, { x:21, y:20, w:1, h:1 }]
    update()
    return [reserved, bot.inventory, bot.live, bot.x, bot.y]
  })
  expect(result).toEqual([[5, 6], [5, null], true, 20, 21])
})

test('bot saves the magnet for an item within range and uses at most one slot per decision', async ({ page }) => {
  const result = await page.evaluate(() => {
    mode = 'run'
    const bot = G.p[1]
    bot.inventory = [7, 5]
    G.items = [{ x:50, y:20, type:1 }]
    useBotInventory(bot)
    const reserved = bot.inventory.slice()
    G.items[0].x = 25
    useBotInventory(bot)
    return [reserved, bot.inventory, bot.magnet > G.t]
  })
  expect(result).toEqual([[7, 5], [null, 5], true])
})

test('EMP prevents bot item use and jump planning, both recover on expiry', async ({ page }) => {
  const result = await page.evaluate(() => {
    mode = 'run'
    const bot = G.p[1]
    bot.inventory = [2, null]
    bot.emp = 1000
    G.trail[key(21, 20)] = [0, 0, -1]
    G.blocks = [{ x:20, y:19, w:1, h:1 }, { x:20, y:21, w:1, h:1 }]
    return [995, 1000].map(t => {
      G.t = t
      useBotInventory(bot)
      brain(bot)
      return [bot.inventory[0], bot.shield, bot.jump]
    })
  })
  expect(result).toEqual([[2, false, false], [null, true, true]])
})

test('bot avoids live hostile mines and walls but can cross friendly or expired traps', async ({ page }) => {
  const result = await page.evaluate(() => {
    const bot = G.p[1]
    const ahead = () => {
      bot.d = 0
      brain(bot)
      return bot.d === 0
    }
    const mine = { x:21, y:20, owner:0, until:1000 }
    G.mines = [mine]
    const enemy = ahead()
    mine.owner = 1
    const own = ahead()
    O.game = 'teams'
    mine.owner = 3
    const friendly = ahead()
    O.game = 'classic'
    mine.until = G.t
    const expired = ahead()
    G.blocks = [{ x:21, y:20, w:1, h:1, until:1000 }]
    return [enemy, own, friendly, expired, ahead()]
  })
  expect(result).toEqual([false, true, true, true, false])
})

test('reverse disrupts the expert bot’s item pursuit only while active', async ({ page }) => {
  const result = await page.evaluate(() => {
    const bot = G.p[1]
    G.items = [{ x:20, y:24, type:1 }]
    bot.reverse = 1000
    return [995, 1000].map(t => {
      G.t = t
      bot.d = 0
      brain(bot)
      return bot.d
    })
  })
  expect(result).toEqual([0, 1])
})

test('the expert bot can be lured by an opposing clone but ignores its own', async ({ page }) => {
  const result = await page.evaluate(() => {
    const bot = G.p[1]
    return [0, 1].map(owner => {
      G.clones = [{ x:16, y:22, d:0, owner, until:1000 }]
      bot.d = 0
      brain(bot)
      return bot.d
    })
  })
  expect(result).toEqual([1, 0])
})

test('a bot saves its mine until another player is approaching from behind', async ({ page }) => {
  const result = await page.evaluate(() => {
    const [rival, bot] = G.p
    mode = 'run'
    bot.inventory = [10, null]
    useBotInventory(bot)
    const stored = bot.inventory[0]
    Object.assign(rival, { x:11, y:20, d:0 })
    useBotInventory(bot)
    return [stored, bot.inventory, G.mines.map(m => [m.owner, m.x < bot.x])]
  })
  expect(result).toEqual([10, [null, null], [[1, true]]])
})

test('a shielded bot chooses a mine as a last escape when trapped by walls', async ({ page }) => {
  const result = await page.evaluate(() => {
    const bot = G.p[1]
    bot.shield = true
    G.blocks = [{ x:20, y:19, w:2, h:1 }, { x:21, y:20, w:1, h:1 }]
    G.mines = [{ x:20, y:21, owner:0, until:1000 }]
    mode = 'run'
    update()
    return [bot.live, bot.x, bot.y, bot.shield]
  })
  expect(result).toEqual([true, 20, 21, false])
})

test('Tek yuva doluyken bot da atlamak için önce gücü kullanır',async({page})=>{
  const result=await page.evaluate(()=>{
    O.singleSlot=true
    mode='run'
    const bot=G.p[1]
    bot.inventory=[2]
    G.trail[key(21,20)]=[0,0,-1]
    G.blocks=[{x:20,y:19,w:1,h:1},{x:20,y:21,w:1,h:1}]
    brain(bot)
    const before=bot.jump
    useBotInventory(bot)
    brain(bot)
    return [before,bot.shield,bot.jump,bot.inventory]
  })
  expect(result).toEqual([false,true,true,[null]])
})
