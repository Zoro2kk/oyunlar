const { test, expect } = require('@playwright/test')

test('Dördüncü oyuncu bot başlar, yerel profili açınca sayısal tuşlarla oynar', async ({ page }) => {
  await page.goto('/iz/')
  await page.selectOption('#count', '4')
  await expect(page.locator('#scores article')).toHaveCount(4)
  await page.click('#profile')
  const bot = page.locator('.player').nth(3).getByLabel('Bot', { exact: true })
  await expect(bot).toBeChecked()
  await bot.uncheck()
  await page.click('#ok')
  await page.reload()
  await page.selectOption('#count', '4')
  const actions = await page.evaluate(() => {
    G.ready = 0
    mode = 'run'
    for (const code of ['Numpad8', 'Numpad0']) {
      window.dispatchEvent(new KeyboardEvent('keydown', {code}))
    }
    return G.p.map(p => [p.bot, p.q, !!p.jump])
  })
  expect(actions).toEqual([[false, [], false], [false, [], false], [false, [], false], [false, [3], true]])
})

test('2.0 profilleri ve sayı tuşu atamaları dördüncü oyuncuyla çakışmadan korunur', async ({ page }) => {
  await page.goto('/iz/')
  const legacy = await page.evaluate(() => {
    const rows = keys.slice(0, 3).map(row=>row.slice(0,5))
    rows[1] = ['Numpad6', 'Numpad5', 'Numpad4', 'Numpad8', 'Numpad0']
    localStorage.setItem('iz.keys.v1', JSON.stringify(rows))
    const players = profiles.slice(0, 3)
    Object.assign(players[2], {name: 'Yıldız', bot: true, level: 3})
    localStorage.setItem('iz.players2', JSON.stringify(players))
    return rows
  })
  await page.reload()
  await page.selectOption('#count', '4')
  const migrated = await page.evaluate(() => ({
    keys, third: [G.p[2].name, G.p[2].bot, G.p[2].level], fourth: G.p[3].bot
  }))
  expect(migrated.keys.slice(0, 3).map(row=>row.slice(0,5))).toEqual(legacy)
  expect(new Set(migrated.keys.flat()).size).toBe(28)
  expect(migrated.third).toEqual(['Yıldız', true, 3])
  expect(migrated.fourth).toBe(true)
  await page.click('#controls')
  await page.click('#saveKeys')
  await page.reload()
  expect(await page.evaluate(() => keys)).toEqual(migrated.keys)
})

test('Tüm haritalar dört oyuncu için güvenli başlangıç alanı bırakır', async ({ page }) => {
  await page.goto('/iz/')
  await page.selectOption('#count', '4')
  const safe = await page.evaluate(() => {
    for (const shuffle of [false, true]) {
      for (let map = 0; map < maps.length; map++) {
        Object.assign(O, {map, shuffle, blocks: true})
        setup(true)
        if (G.p.length !== 4) return false
        const path = new Set()
        for (const p of G.p) {
          for (let step = 0; step <= 20; step++) {
            const x = p.x + step * dx[p.d], y = p.y + step * dy[p.d]
            if (solid(x,y) || path.has(key(x,y))) return false
            path.add(key(x,y))
          }
        }
      }
    }
    return true
  })
  expect(safe).toBe(true)
})

test('Takım maçında üç konuk bağlanır, son konuk dördüncü oyuncuyu devralır', async ({ page: host, browser }) => {
  const url = 'http://127.0.0.1:8765/'
  const guests = await Promise.all(Array.from({length: 3}, () => browser.newPage()))
  try {
    await host.goto(url)
    await host.selectOption('#count', '4')
    await host.evaluate(() => { O.game = 'teams'; O.countdown = false; reset() })
    for (const [i, remote] of guests.entries()) {
      await remote.goto(url)
      for (const p of [host, remote]) {
        await p.click('#online')
        await p.click('#net summary')
      }
      await host.click('#create')
      await expect(host.locator('#output')).not.toHaveValue('')
      await remote.fill('#input', await host.inputValue('#output'))
      await remote.click('#enter')
      await remote.waitForFunction(slot => guest === slot && count === 4 && O.game === 'teams', i + 1)
    }
    expect(await host.evaluate(() => [openSlot(), G.p[3].bot])).toEqual([undefined, false])
    await host.click('#play')
    await guests[2].waitForFunction(() => mode === 'run' && G.t > 0)
    await guests[2].keyboard.press('w')
    await Promise.all([host, ...guests].map(p => p.waitForFunction(() => G.p[3].d === 3)))
    await Promise.all(guests.map(p => p.close()))
    await host.waitForFunction(() => mode === 'pause' && !Object.keys(peers).length)
    await expect(host.locator('#count')).toBeDisabled()
  } finally {
    await Promise.all(guests.filter(p => !p.isClosed()).map(p => p.close()))
  }
})
