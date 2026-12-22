'use strict'

const mapStore = (() => {
  const prefix = 'IZ1-'
  const storageKey = n => 'iz.maps.v1.' + n
  const invalidCode = 'Harita kodu eksik veya bozuk. Kodu yeniden kopyala.'
  function check(ok, message) {
    if (!ok) throw new Error(message)
  }
  function size(n) {
    check([2,3,4].includes(n), 'Oyuncu sayısı 2, 3 veya 4 olmalı.')
    return n === 2 ? [96,56] : [128,72]
  }
  function isWall(k, cols, rows) {
    return Number.isInteger(k) && k >= 0 && k < cols*rows &&
      k%2 === 0 && Math.floor(k/cols)%2 === 0
  }
  function validate(n, map) {
    const [cols,rows] = size(n)
    const name = typeof map?.name === 'string' ? map.name.trim() : ''
    check(name && name.length <= 28 && !/[\u0000-\u001f\u007f\ud800-\udfff]/u.test(name),
      'Harita adı 1–28 karakter olmalı.')
    check(Array.isArray(map.walls) && map.walls.length <= cols*rows/4,
      'Haritanın duvar listesi geçersiz.')
    const walls = new Set()
    for (const k of map.walls) {
      check(isWall(k,cols,rows) && !walls.has(k), 'Duvar konumu geçersiz veya tekrarlanmış.')
      walls.add(k)
    }
    check(Array.isArray(map.gates) && map.gates.length <= 8 && map.gates.length%2 === 0,
      'Portalları çift olarak yerleştir. En fazla 4 çift ekleyebilirsin.')
    const gates = []
    for (const gate of map.gates) {
      check(Array.isArray(gate) && gate.length === 2, 'Portal konumu geçersiz.')
      const [x,y] = gate
      check(Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < cols && y < rows,
        'Portal haritanın dışında.')
      check(!walls.has((y-y%2)*cols+x-x%2), 'Portal duvarın üzerinde olamaz.')
      check(gates.every(([a,b]) => Math.hypot(x-a,y-b) >= 4),
        'Portallar arasında en az 4 kare olmalı.')
      gates.push([x,y])
    }
    return {name, walls:[...walls].sort((a,b)=>a-b), gates}
  }

  function read(key) {
    try {
      const data = localStorage.getItem(key)
      if (data && data.length <= 320000) return JSON.parse(data)
    } catch { /* Storage can be unavailable or contain an interrupted edit. */ }
  }
  function load(n) {
    const [cols,rows] = size(n)
    const data = read(storageKey(n))
    if (Array.isArray(data?.maps)) {
      const maps = []
      let active = 0
      for (const [i,map] of data.maps.slice(0,24).entries()) {
        try {
          maps.push(validate(n,map))
          if (i === data.active) active = maps.length-1
        } catch { /* Keep the rest of the library if one map was damaged. */ }
      }
      if (maps.length) return {active,maps}
    }
    const old = read('iz.map'+n)
    const walls = Array.isArray(old) ? [...new Set(old.filter(k=>isWall(k,cols,rows)))] : []
    return {active:0,maps:[{name:'Kendi haritam',walls:walls.sort((a,b)=>a-b),gates:[]}]}
  }
  function save(n, library) {
    size(n)
    const {active,maps} = library || {}
    check(Array.isArray(maps) && maps.length >= 1 && maps.length <= 24,
      'Her oyuncu sayısı için 1–24 harita kaydedebilirsin.')
    check(Number.isInteger(active) && active >= 0 && active < maps.length, 'Bir harita seç.')
    const clean = {active,maps:Array.from(maps,map=>validate(n,map))}
    try {
      localStorage.setItem(storageKey(n),JSON.stringify(clean))
    } catch {
      throw new Error('Harita kaydedilemedi. Tarayıcının depolama iznini ve boş alanı kontrol et.')
    }
  }

  // The final two bytes are a Fletcher checksum for copying errors.
  function checksum(bytes) {
    let a = 0, b = 0
    for (const v of bytes) {
      a = (a+v)%255
      b = (b+a)%255
    }
    return [a,b]
  }
  function encode(n, map) {
    const {name,walls,gates} = validate(n,map)
    const [cols,rows] = size(n)
    const title = new TextEncoder().encode(name)
    const bytes = [n,title.length,gates.length,...title,...gates.flat()]
    // Sparse maps use two bytes per wall. Full boards use one bit per 2×2 tile.
    const bits = new Uint8Array(cols*rows/32)
    if (walls.length*2 < bits.length) {
      for (const k of walls) bytes.push(k>>8,k&255)
    } else {
      for (const k of walls) {
        const tile = Math.floor(k/(2*cols))*(cols/2)+(k%cols)/2
        bits[tile>>3] |= 1 << (tile%8)
      }
      bytes.push(...bits)
    }
    return prefix+btoa(String.fromCharCode(...bytes,...checksum(bytes)))
      .replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
  }
  function decode(n, text) {
    const [cols,rows] = size(n)
    check(typeof text === 'string' && text.length <= 1024, invalidCode)
    const code = text.replace(/\s/g,'')
    check(code.startsWith(prefix), 'Harita kodu bu sürümle uyumlu değil.')
    let bytes, name
    try {
      const raw = atob(code.slice(prefix.length).replace(/-/g,'+').replace(/_/g,'/'))
      bytes = Uint8Array.from(raw,c=>c.charCodeAt(0))
      name = new TextDecoder('utf-8',{fatal:true}).decode(bytes.slice(3,3+bytes[1]))
    } catch { throw new Error(invalidCode) }
    const [players,titleSize,portals] = bytes
    const end = bytes.length-2
    const [a,b] = checksum(bytes.slice(0,end))
    check(bytes[end]===a && bytes[end+1]===b && portals<=8 && [2,3,4].includes(players),invalidCode)
    check(n===players,'Bu harita '+players+' kişilik. Önce oyuncu sayısını değiştir.')
    const gates = [], walls = []
    let i = 3+titleSize
    for (let j=0;j<portals;j++) gates.push([bytes[i++],bytes[i++]])
    const length = end-i
    check(length>=0 && length<=cols*rows/32 && length%2===0,invalidCode)
    if (length === cols*rows/32) {
      for (let tile=0;tile<cols*rows/4;tile++) {
        if (bytes[i+(tile>>3)] & (1<<(tile%8)))
          walls.push(Math.floor(tile/(cols/2))*2*cols+(tile%(cols/2))*2)
      }
    } else {
      while (i<end) walls.push((bytes[i++]<<8)|bytes[i++])
    }
    const map = {name,walls,gates}
    // Re-encoding validates geometry and rejects non-canonical input.
    check(encode(n,map)===code,invalidCode)
    return map
  }
  return {load,save,encode,decode}
})()
