const { test, expect } = require('@playwright/test')

test.beforeEach(async ({ page }) => {
  await page.goto('/iz/')
})

const binding = (page, label) => page.getByRole('button', { name: label, exact: true })

test('Tuşlar üç oyuncu için saklanır ve yeni hareketler oyuna iletilir', async ({ page }) => {
  await page.selectOption('#count', '3')
  await page.click('#controls')
  for (const [name, key] of [['1. oyuncu Yukarı', 'r'], ['2. oyuncu Atla', 'f'], ['3. oyuncu Sol', 'b']]) {
    await binding(page, name).click()
    await page.keyboard.press(key)
  }
  await page.click('#saveKeys')
  await expect(page.locator('#scores article').first()).toContainText('R A S D · E')
  await page.reload()
  await page.selectOption('#count', '3')
  const actions = await page.evaluate(() => {
    mode = 'run'
    G.ready = 0
    const press = code => window.dispatchEvent(new KeyboardEvent('keydown', {code}))
    press('KeyW')
    press('ShiftRight')
    press('KeyJ')
    const before = [G.p[0].q.length, !!G.p[1].jump, G.p[2].q.length]
    press('KeyR')
    press('KeyF')
    press('KeyB')
    return {before, after:[G.p[0].q[0], G.p[1].jump, G.p[2].q[0]]}
  })
  expect(actions).toEqual({before:[0, false, 0], after:[3, true, 2]})
})

test('Ayrılmış ve çakışan tuşlar reddedilir, Esc seçimi iptal eder', async ({ page }) => {
  await page.click('#controls')
  const jump = binding(page, '1. oyuncu Atla')
  await jump.click()
  await page.keyboard.press('Space')
  await expect(page.locator('#keyHint')).toContainText('Boşluk')
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('#keyHint')).toContainText('2. oyuncunun Sol')
  await page.keyboard.press('Escape')
  await expect(jump).toHaveText('E')
  await jump.click()
  await page.keyboard.press('x')
  await expect(jump).toHaveText('X')
  await page.click('#close')
  expect(await page.evaluate(() => keys[0][4])).toBe('KeyE')
})

test('Geçersiz kayıt yok sayılır, varsayılanları geri yüklemek maçı sıfırlamaz', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('iz.keys.v1', JSON.stringify([keys[0], keys[0], keys[2]])))
  await page.reload()
  await page.evaluate(() => { score[0] = 2; mode = 'pause'; render() })
  await page.click('#controls')
  await expect(binding(page, '2. oyuncu Atla')).toHaveText('Sağ Shift')
  await binding(page, '2. oyuncu Atla').click()
  await page.keyboard.press('v')
  await page.click('#saveKeys')
  expect(await page.evaluate(() => keys[1][4])).toBe('KeyV')
  await page.click('#controls')
  await page.click('#defaultKeys')
  await page.click('#saveKeys')
  expect(await page.evaluate(() => [mode, score[0], keys[1][4]])).toEqual(['pause', 2, 'ShiftRight'])
  await page.reload()
  await expect(page.locator('#scores article').nth(1)).toContainText('Oklar · Sağ Shift')
})
