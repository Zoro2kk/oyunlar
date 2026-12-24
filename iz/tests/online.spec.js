const { test, expect } = require('@playwright/test')

test('WebRTC yerel bağlantı kurar veya ICE adresi bulunmazsa oda bağlantısını önerir', async ({page:host,browser}) => {
  const guestPage = await browser.newPage()
  try {
    for (const p of [host,guestPage]) {
      // Keep the actual WebRTC data channel, but use local ICE candidates only in CI.
      await p.addInitScript(() => {
        window.RTCPeerConnection = class extends RTCPeerConnection {
          constructor() { super({iceServers:[]}) }
        }
      })
      await p.goto('/iz/')
      await p.click('#online')
      await p.click('#net summary')
    }
    await host.click('#offer')
    await host.waitForFunction(()=>by('output').value || by('report').textContent.includes('bulamadı'))
    if (!await host.inputValue('#output')) {
      await expect(host.locator('#report')).toContainText('Özel oda sunucusu')
      await expect(host.locator('#net summary')).toBeVisible()
      return
    }
    await guestPage.fill('#input',await host.inputValue('#output'))
    await guestPage.click('#answer')
    await expect(guestPage.locator('#output')).not.toHaveValue('')
    await host.fill('#input',await guestPage.inputValue('#output'))
    await host.click('#join')
    await guestPage.waitForFunction(()=>guest===1 && replay.frames.length>0)
    await host.waitForFunction(()=>peers[1]?.readyState==='open')
  } finally {
    await guestPage.close()
  }
})

test('Konuk tur sonucunu ve tekrarı görür, yeni turda oyuna döner', async ({page:host,browser}) => {
  const guestPage = await browser.newPage()
  try {
    for (const p of [host,guestPage]) {
      await p.goto('http://127.0.0.1:8765/')
      await p.click('#online')
      await p.click('#net summary')
    }
    await host.click('#create')
    await expect(host.locator('#output')).not.toHaveValue('')
    await guestPage.fill('#input',await host.inputValue('#output'))
    await guestPage.click('#enter')
    await guestPage.waitForFunction(()=>guest===1 && replay.frames.length>0)
    await host.evaluate(() => {
      G.ready=0
      G.blocks.push({x:75,y:28,w:1,h:1})
    })
    await host.click('#play')
    await expect(guestPage.locator('#result')).toContainText('Pembe elendi · Duvar')
    await guestPage.click('#replay')
    await expect(guestPage.locator('#film')).toBeVisible()
    await expect(guestPage.locator('#clip')).toHaveValue('0')
    await host.click('#play')
    await expect(guestPage.locator('dialog')).not.toBeVisible()
    expect(await guestPage.evaluate(()=>[mode,score,replay.clips.length])).toEqual(['run',[1,0],0])
  } finally {
    await guestPage.close()
  }
})

test('Geç katılan konuk için önceki elemelerden boş klip üretilmez', async ({page})=>{
  await page.goto('/iz/')
  const frames=await page.evaluate(()=>{
    replay.start(null)
    const packet=structuredClone(G)
    packet.t=2000
    packet.deaths.push({t:1000,victim:1,reason:'Duvar',x:4,y:6})
    replay.receive(packet)
    return [replay.frames.length,replay.clips.length]
  })
  expect(frames).toEqual([1,0])
})
