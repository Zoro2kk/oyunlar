const { defineConfig } = require('@playwright/test')
const { existsSync } = require('node:fs')
const chromium = process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)

module.exports = defineConfig({
  testDir: './tests',
  workers: 2,
  use: {
    baseURL: 'http://127.0.0.1:8175',
    launchOptions: { executablePath: chromium },
    trace: 'retain-on-failure'
  },
  webServer: [
    { stderr: 'ignore', command: 'python3 -m http.server 8175 --bind 127.0.0.1 --directory ..', url: 'http://127.0.0.1:8175/iz/' },
    { command: 'python3 server.py', url: 'http://127.0.0.1:8765/' }
  ]
})
