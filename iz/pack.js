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
  .replace(/<link rel="stylesheet" href="([a-z0-9-]+\.css)">/g, (_, file) => '<style>'+read(file)+'</style>')
  .replace(/<script src="([a-z0-9-]+\.js)"><\/script>/g, (_, file) => '<script>'+read(file)+'</script>')
if (/<script src=|<link rel="stylesheet"/.test(html)) throw Error('Paketlenmemiş dosya var.')
mkdirSync('dist', { recursive:true })
writeFileSync('dist/iz-'+version+'.html', html)

// Pages gets a small, updateable menu shell and one content-addressed game file.
// Keep the single-file download and the development/relay page independent.
const {createHash}=require('node:crypto')
const styles=[],scripts=[]
const markup=html
  .replace(/<style>([\s\S]*?)<\/style>/g,(_,code)=>{styles.push(code);return ''})
  .replace(/<script>([\s\S]*?)<\/script>/g,(_,code)=>{scripts.push(code);return ''})
  .replace('<main>','<main inert>')
  .replace('</html>','')
const normalize=s=>s.replace(/\r\n/g,'\n')
const code=normalize("'use strict'\n"+
  'document.head.appendChild(document.createElement("style")).textContent='+JSON.stringify(normalize(styles.join('\n')))+';\n'+
  scripts.join('\n;\n')+'\n;window.dispatchEvent(new Event("iz-mounted"))\n')
const hash=createHash('sha384').update(code).digest()
const bundle='iz-'+hash.toString('hex').slice(0,20)+'.js'
const integrity='sha384-'+hash.toString('base64')
const shell=normalize(markup.replace('<div hidden role="status" id="roomNotice">',m=>read('loading.html')+'\n'+m)+
  '<script src="./'+bundle+'" integrity="'+integrity+'"></script>\n</html>\n')
if(!shell.includes('id="izBoot"')||!shell.includes('<main inert>'))throw Error('Açılış ekranı bulunamadı')
const worker='const {shell,bundle,integrity}='+JSON.stringify({shell,bundle,integrity})+'\n'+normalize(read('pages-worker.js'))
mkdirSync('dist/pages',{recursive:true})
for(const [name,data] of Object.entries({'index.html':shell,[bundle]:code,'iz-sw.js':worker}))
  writeFileSync('dist/pages/'+name,data)
console.log('Pages:',bundle,'· shell',Buffer.byteLength(shell),'· bundle',Buffer.byteLength(code))
