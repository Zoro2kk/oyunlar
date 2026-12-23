const { test, expect } = require('@playwright/test')

test('Aynı kareye varan iki oyuncu elenir, beraberlikte puan yazılmaz', async ({ page }) => {
  await page.goto('/iz/')
  const result = await page.evaluate(() => {
    mode = 'run'
    G.ready = 0
    G.trail = {}
    G.p[1].x = G.p[0].x + 2
    for (const p of G.p) mark(p)
    for (let i = 0; i < 19; i++) update()
    return { mode, score, winner: G.winner, live: G.p.map(p => p.live), trail: G.trail }
  })
  expect(result).toEqual({ mode: 'round', score: [0, 0], winner: -1, live: [false, false], trail: {} })
})

test('Yeni tur skoru korur, elenen oyuncuyu ve izleri sıfırlar', async ({ page }) => {
  await page.goto('/iz/')
  await page.evaluate(() => {
    mode = 'run'
    G.ready = 0
    const p = G.p[1]
    G.blocks.push({ x: p.x - 1, y: p.y, w: 1, h: 1 })
    for (let i = 0; i < 19; i++) update()
    render()
  })
  await expect(page.locator('#play')).toBeVisible()
  expect(await page.evaluate(() => [mode, score, G.p[1].live])).toEqual(['round', [1, 0], false])
  await page.locator('#play').click()
  expect(await page.evaluate(() => [mode, score, G.p.every(p => p.live), G.blocks.length, Object.keys(G.trail).length]))
    .toEqual(['run', [1, 0], true, 0, 2])
})

test('Çaprazdan alınan kalkan yalnızca ilk iz çarpışmasını engeller', async ({ page }) => {
  await page.goto('/iz/')
  const result = await page.evaluate(() => {
    mode = 'run'
    G.ready = 0
    O.power = true
    const p = G.p[0]
    G.items.push({ x: p.x + 2, y: p.y + 1, type: powers.indexOf('Kalkan') })
    for (const offset of [2, 3]) G.trail[key(p.x + offset, p.y)] = [1, 0, -1]
    const states = []
    for (let step = 0; step < 3; step++) {
      for (let i = 0; i < 19; i++) update()
      states.push([G.items.length, p.live, p.shield])
    }
    return states
  })
  expect(result).toEqual([[0, true, true], [0, true, false], [0, false, false]])
})

test('İz atlama iki kare ilerletir ve 15 saniyelik beklemede tekrar kullanılamaz', async ({ page }) => {
  await page.goto('/iz/')
  const result = await page.evaluate(() => {
    mode = 'run'
    G.ready = 0
    const p = G.p[0], initial = p.x
    for (const offset of [1, 3]) G.trail[key(initial + offset, p.y)] = [1, 0, -1]
    steer(p, 4)
    for (let i = 0; i < 19; i++) update()
    const first = [p.x - initial, p.cd - G.t, p.live]
    steer(p, 4)
    for (let i = 0; i < 19; i++) update()
    return [first, p.live, score]
  })
  expect(result).toEqual([[2, 15000, true], false, [0, 1]])
})

test('Hızlı çizim boşluk bırakmaz, özel haritalar oyuncu sayısına göre saklanır', async ({ page }) => {
  await page.goto('/iz/')
  await page.locator('#maps').click()
  await page.locator('#map').selectOption({ label: 'Kendi haritam' })
  const board = await page.locator('#board').boundingBox()
  const y = board.y + board.height * 11 / 56
  const draw = async () => {
    await page.mouse.move(board.x + board.width * 11 / 96, y)
    await page.mouse.down()
    await page.mouse.move(board.x + board.width * 51 / 96, y)
    await page.mouse.up()
    await page.locator('#ok').click()
  }
  await draw()
  await page.reload()
  expect(await page.evaluate(() => Array.from({length: 42}, (_, i) => solid(10 + i, 10)).every(Boolean))).toBe(true)
  await page.locator('#count').selectOption('3')
  expect(await page.evaluate(() => [count, G.blocks.length])).toEqual([3, 0])
  await page.locator('#count').selectOption('2')
  expect(await page.evaluate(() => solid(10, 10))).toBe(true)
  await page.locator('#maps').click()
  await draw()
  expect(await page.evaluate(() => G.blocks.length)).toBe(0)
})

test('Oda sunucusunda iki konuk ayrı oyuncuları kontrol eder, kopuşta maç durur', async ({ page: host, browser }) => {
  const url = 'http://127.0.0.1:8765/'
  const guests = [await browser.newPage(), await browser.newPage()]
  try {
    await host.goto(url)
    await host.locator('#count').selectOption('3')
    await host.evaluate(() => { O.countdown = false; reset() })
    for (const [index, guestPage] of guests.entries()) {
      await guestPage.goto(url)
      for (const p of [host, guestPage]) {
        await p.locator('#online').click()
        await p.locator('#net summary').click()
      }
      await host.locator('#create').click()
      await expect(host.locator('#output')).not.toHaveValue('')
      await guestPage.locator('#input').fill(await host.locator('#output').inputValue())
      await guestPage.locator('#enter').click()
      await guestPage.waitForFunction(i => guest === i && count === 3, index + 1)
      await expect(guestPage.locator('#reset')).toBeDisabled()
    }
    await expect(host.locator('#count')).toBeDisabled()
    await host.locator('#play').click()
    await Promise.all(guests.map(p => p.waitForFunction(() => mode === 'run' && G.t > 0)))
    await guests[0].keyboard.press('w')
    await guests[1].keyboard.press('d')
    await Promise.all([host, ...guests].map(p => p.waitForFunction(() =>
      G.p[1].d === 3 && G.p[2].d === 0 && G.p.every(player => player.live))))
    await guests[1].close()
    await host.waitForFunction(() => mode === 'pause' && !peers[2])
    await guests[0].waitForFunction(() => mode === 'pause')
    await expect(host.locator('#count')).toBeDisabled()
    await guests[0].close()
    await expect(host.locator('#count')).toBeEnabled()
  } finally {
    for (const p of guests) if (!p.isClosed()) await p.close()
  }
})
