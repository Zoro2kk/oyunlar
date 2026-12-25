// src/ altındaki parçaları tek dosyalık index.html'e gömer: node build.cjs
const fs = require('fs'), path = require('path');
const read = (f, e = 'utf8') => fs.readFileSync(path.join(__dirname, 'src', f), e);
const font = f => 'data:font/woff2;base64,' + read('font/' + f, 'base64');
const put = (t, k, v) => { if (!t.includes(k)) throw new Error(k + ' yeri bulunamadı'); return t.replace(k, () => v); };
let css = put(put(put(read('style.css'), '/*S5*/', font('s5.woff2')), '/*S7*/', font('s7.woff2')), '/*NEON*/', font('neon.woff2'));
const img = Object.fromEntries(['kasaba-gun', 'kasaba-gece', 'bulut-gun', 'bulut-gece', 'sokak', 'sprites'].map(k => [k, 'data:image/webp;base64,' + read(`img/${k}.webp`, 'base64')]));
const js = put(['core.js', 'scene.js', 'kargo.js', 'ui.js'].map(f => read(f)).join('\n'), '/*GORSEL*/', JSON.stringify({ img, map: JSON.parse(read('img/sprites.json')) }));
fs.writeFileSync(path.join(__dirname, 'index.html'), put(put(read('index.html'), '/*CSS*/', css), '/*JS*/', js));
console.log('index.html', Math.round(fs.statSync(path.join(__dirname, 'index.html')).size / 1024) + ' KB');
