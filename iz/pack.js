// Produce a standalone copy for offline play without changing the source page.
const { readFileSync, mkdirSync, writeFileSync } = require('node:fs')
const { version } = require('./package.json')
const read = file => readFileSync(file, 'utf8')
const source = read('index.html')
// The Pages entry point must remain editable. Never repack a previous download.
if (!source.includes('<script src="powers.js"></script>') ||
    !source.includes('<link rel="stylesheet" href="arena.css">'))
  throw Error('iz/index.html kaynak dosyası olmalı. Tek dosyalı paket dist/ altında üretilir.')
if (!source.includes('v'+version+'</title>') ||
    !source.includes('<span class="version">v'+version+'</span>'))
  throw Error('Sayfa başlığı ve sürüm etiketi package.json ile uyuşmuyor.')
const html = source
  .replace('<link rel="stylesheet" href="arena.css">', () => '<style>'+read('arena.css')+'</style>')
  .replace(/<script src="([a-z-]+\.js)"><\/script>/g, (_, file) => '<script>'+read(file)+'</script>')
if (/<script src=|<link rel="stylesheet"/.test(html)) throw Error('Paketlenmemiş dosya var.')
mkdirSync('dist', { recursive:true })
writeFileSync('dist/iz-'+version+'.html', html)
