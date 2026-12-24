// npm run benchmark — same seed, map and rules for both starting positions.
const { chromium } = require('playwright')
const { existsSync } = require('node:fs')
const { resolve } = require('node:path')
const executablePath = process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)

async function benchmark() {
  const browser = await chromium.launch({ executablePath })
  try {
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    // Serve the local game in an isolated browser without binding an extra port.
    await page.route('http://localhost/**', route => {
      const file = new URL(route.request().url()).pathname.slice(1) || 'index.html'
      if (!/^(index\.html|[a-z0-9-]+\.(js|css))$/.test(file)) return route.abort()
      return route.fulfill({ path: resolve(__dirname, '..', file) })
    })
    await page.goto('http://localhost/')
    if (errors.length) throw new Error('Benchmark startup failed: ' + errors.join(' / '))
    const results = await page.evaluate(() => {
      const names = ['Kolay', 'Normal', 'Zor', 'Usta']
      const pairs = []
      let seed
      Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
      Object.assign(O, { fx: false, sound: false, countdown: false, fast: true, shrink: true, power: true })
      for (let level = 0; level < 3; ++level) {
        const row = { pair: names[level] + ' / ' + names[level + 1], lower: 0, higher: 0, draws: 0, timeouts: 0 }
        for (let i = 0; i < 50; ++i) {
          O.map = i % 5
          for (let slot = 0; slot < 2; ++slot) {
            seed = 444 + i * 77777
            score = [0, 0]
            mode = 'run'
            // Skip the initial render and replay capture. Powers appear at 15s intervals.
            setup(true)
            G.p.forEach(p => Object.assign(p, { bot: true, level: level + Number(p.i === slot) }))
            while (mode === 'run' && G.t < 90000) update()
            if (mode === 'run') row.timeouts++
            else if (G.winner < 0) row.draws++
            else if (G.winner === slot) row.higher++
            else row.lower++
          }
        }
        pairs.push(row)
      }
      return pairs
    })
    console.table(results)
    if (results.some(row => row.higher <= row.lower))
      throw new Error('Expected the stronger bot to win more rounds in every seeded pairing.')
  } finally {
    await browser.close()
  }
}

benchmark().catch(error => { console.error(error); process.exitCode = 1 })
