const { test, expect } = require('@playwright/test')

test.beforeEach(async ({page}) => {
  await page.goto('/iz/')
})

test('Eski çizimler bir kez içe alınır, kayıtlar oyuncu sayısına göre ayrılır', async ({page}) => {
  const result = await page.evaluate(() => {
    const legacy = [192,0,192,-2,1,96,96*56,'2',null]
    localStorage.setItem('iz.map2',JSON.stringify(legacy))
    const library = mapStore.load(2)
    library.maps.push({name:'  Çıkış  ',walls:[4,2],gates:[[1,9],[5,9]]})
    library.active = 1
    mapStore.save(2,library)
    const old = JSON.parse(localStorage.getItem('iz.map2'))
    localStorage.setItem('iz.map2','[88]')
    return [old,mapStore.load(2),mapStore.load(3)]
  })
  const empty = {name:'Kendi haritam',walls:[],gates:[]}
  expect(result).toEqual([
    [192,0,192,-2,1,96,96*56,'2',null],
    {active:1,maps:[{...empty,walls:[0,192]}, {name:'Çıkış',walls:[2,4],gates:[[1,9],[5,9]]}]},
    {active:0,maps:[empty]}
  ])
  await page.reload()
  expect(await page.evaluate(() => mapStore.load(2))).toEqual(result[1])
})

test('Hasarlı haritalar atlanır, sağlam haritalar ve seçili kayıt korunur', async ({page}) => {
  const result = await page.evaluate(() => {
    const key = 'iz.maps.v1.3'
    const valid = name => ({name,walls:[],gates:[]})
    localStorage.setItem(key,JSON.stringify({
      active:3,maps:[null,valid('Bir'),{...valid('İki'),walls:[1]},valid('Üç')]
    }))
    const recovered = mapStore.load(3)
    localStorage.setItem(key,'{')
    return [recovered.active,recovered.maps.map(m=>m.name),mapStore.load(3).maps[0].name]
  })
  expect(result).toEqual([1,['Bir','Üç'],'Kendi haritam'])
})

test('Geçersiz harita, dolu kitaplık ve depolama hatası son kaydı bozmaz', async ({page}) => {
  const result = await page.evaluate(() => {
    const map = {name:'Önceki',walls:[0],gates:[]}
    const full = {active:23,maps:Array.from({length:24},(_,i)=>({...map,name:String(i)}))}
    mapStore.save(2,full)
    const invalid = [
      {name:'  '},{name:'x'.repeat(29)},{walls:[2,2]},{walls:[96]},{walls:[96*56]},
      {walls:[3]},{walls:[1.5]},{gates:[[2,1]]},{gates:[[1,1],[5,5]]},
      {gates:[[2,2],[4,4]]},{gates:[[2,2],[2,2]]},{gates:[[2,2],[5.5,12]]},
      {gates:[[2,2],[96,12]]},{gates:[[2,2],[2,6],[2,5],[10,4]]},
      {gates:Array.from({length:10},(_,i)=>[4+4*i,1])}
    ]
    function error(fn) {
      try { fn(); return '' } catch (e) { return e.message }
    }
    const rejected = invalid.every(change => {
      const bad = {...map,...change}
      return error(()=>mapStore.save(2,{active:0,maps:[bad]})) && error(()=>mapStore.encode(2,bad))
    })
    const overflow = error(()=>mapStore.save(2,{active:0,maps:[map,...full.maps]}))
    const active = error(()=>mapStore.save(2,{active:1,maps:[map]}))
    const original = Storage.prototype.setItem
    let failure
    try {
      Storage.prototype.setItem = () => { throw new DOMException('','QuotaExceededError') }
      failure = error(()=>mapStore.save(2,{active:0,maps:[map]}))
    } finally { Storage.prototype.setItem = original }
    const library = mapStore.load(2)
    return {rejected,overflow,active,failure,after:[library.active,library.maps.length]}
  })
  expect(result.rejected).toBe(true)
  expect(result.overflow).toContain('24')
  expect(result.active).toContain('harita')
  expect(result.failure).toContain('kaydedilemedi')
  expect(result.after).toEqual([23,24])
})

test('Kodlar adı, portal sırasını ve her boyutta seyrek veya dolu çizimleri korur', async ({page}) => {
  const longest = await page.evaluate(() => {
    let longest = 0
    for (const n of [2,3,4]) {
      const [cols,rows] = n===2 ? [96,56] : [128,72]
      const all = []
      for (let y=0;y<rows;y+=2) for (let x=0;x<cols;x+=2) all.push(y*cols+x)
      const threshold = cols*rows/64
      for (const length of [0,1,threshold-1,threshold,threshold+1,all.length]) {
        const gates = length===all.length ? [] :
          [[cols-1,rows-1],[1,rows-1],[6,rows-2],[11,rows-3],[16,rows-3],[23,rows-1],[40,rows-4],[52,rows-1]]
        const map = {name:'İz 🚀 <Çöl> & Şelale',walls:all.slice(0,length),gates}
        const code = mapStore.encode(n,map)
        if (!/^IZ1-[A-Za-z0-9_-]+$/.test(code)) throw Error('Kod biçimi bozuk')
        const unpacked = mapStore.decode(n,' '+code.slice(0,9)+'\n'+code.slice(9)+' ')
        if (JSON.stringify(map)!==JSON.stringify(unpacked)) throw Error('Kayıplı aktarım')
        longest = Math.max(longest,code.length)
      }
    }
    return longest
  })
  expect(longest).toBeLessThanOrEqual(528)
})

test('Bozuk kod ve aynı boyutta farklı oyuncu sayısı reddedilir', async ({page}) => {
  const errors = await page.evaluate(() => {
    const code = mapStore.encode(3,{name:'Geçit',walls:[0,2],gates:[[32,31],[63,63]]})
    const typo = code.slice(0,10)+(code[10]==='A'?'B':'A')+code.slice(11)
    function error(n,text) {
      try { mapStore.decode(n,text); return '' } catch (e) { return e.message }
    }
    return [error(4,code),...['',null,'IZ1-','IZ1-!','IZ1-'+'A'.repeat(2048),
      code.slice(0,-2),typo,code.replace('IZ1-','IZ2-')].map(s=>error(3,s))]
  })
  expect(errors[0]).toContain('3 kişilik')
  expect(errors.every(Boolean)).toBe(true)
})
