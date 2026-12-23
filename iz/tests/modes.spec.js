const {test,expect} = require('@playwright/test')

test.beforeEach(async({page})=>{
  await page.goto('/iz/')
})

async function choose(page, game) {
  await page.click('#games')
  await page.click('[data-game="'+game+'"]')
  await page.click('#chooseGame')
}

test('Mod seçimi iptal edilebilir, kayıt kalıcıdır, sayılar ve kilitler değişir',async({page})=>{
  await page.click('#switchGame')
  await expect(page.locator('#gameGrid button')).toHaveCount(12)
  await page.click('[data-game="tournament"]')
  await page.click('#close')
  expect(await page.evaluate(()=>O.game)).toBe('classic')
  await choose(page,'infection')
  await expect(page.locator('#count')).toHaveValue('3')
  await expect(page.locator('#count option[value="2"]')).toBeDisabled()
  await choose(page,'teams')
  await page.reload()
  await expect(page.locator('#count')).toBeDisabled()
  await expect(page.locator('#count')).toHaveValue('4')
  await expect(page.locator('#scores')).toContainText('Takım B')
  await choose(page,'classic')
  await page.selectOption('#count','2')
  await expect(page.locator('#scores article')).toHaveCount(2)
})

test('Üç Can her çarpışmada tek hak düşürür, dönüşü bekler ve boş karede başlatır',async({page})=>{
  await choose(page,'lives')
  const result = await page.evaluate(()=>{
    mode='run'
    G.ready=0
    O.fx=false
    const [a,b]=G.p
    b.next=90000
    const changes=[]
    for(let i=0;i<3;i++){
      a.next=G.t+5
      G.trail[key(a.x+dx[a.d],a.y+dy[a.d])]=[1,G.t,-1]
      update()
      changes.push([a.lives,a.live,mode])
      if(i===2) break
      for(let j=0;j<239;j++) update()
      if(a.live)throw Error('Erken dönüş')
      update()
      if(!a.live||solid(a.x,a.y)||G.trail[key(a.x,a.y)][0]!==a.i)throw Error('Hatalı başlangıç')
    }
    return [changes,score,a.time,b.kills]
  })
  expect(result).toEqual([[[2,false,'run'],[1,false,'run'],[0,false,'round']],[0,1],15,3])
})

test('Takım puanı elenen ortağa da yazılır, takım arkadaşı eleme sayılmaz',async({page})=>{
  await choose(page,'teams')
  const data = await page.evaluate(()=>{
    mode='run'
    O.goal=1
    G.ready=0
    const [a,b,c,d]=G.p
    G.trail[key(a.x+1,a.y)]=[2,0,-1]
    a.next=5
    update()
    if(mode!=='run')throw Error('Erken bitiş')
    crash(b,'Duvar')
    crash(d,'Duvar')
    modeTick()
    render()
    return [G.winners,score,c.kills,mode,G.deaths[0].reason,Object.values(stats).map(s=>s.w)]
  })
  expect(data).toEqual([[0,2],[1,0,1,0],0,'end','Takım arkadaşı',[1,0,1,0]])
  await expect(page.locator('h2')).toContainText('Takım A')
})

test('Enfekte oyuncu temasla bulaştırır, dönüşte taşıyıcı olur ve yayılma puanı belirler',async({page})=>{
  await choose(page,'infection')
  const data = await page.evaluate(()=>{
    mode='run'
    G.ready=0
    const a=G.p[G.source], [b,c]=G.p.filter(p=>p!==a)
    for(const p of G.p)p.next=8000
    Object.assign(b,{x:a.x+2,y:a.y})
    update()
    const first=[b.infected,b.live,mode]
    for(let i=0;i<240;i++)update()
    const second=[b.infected,b.live]
    Object.assign(c,{x:b.x+1,y:b.y})
    update()
    return [first,second,mode,G.winner===G.source,a.kills,b.kills]
  })
  expect(data).toEqual([[true,false,'run'],[true,true],'round',true,1,1])
})

test('Enfeksiyonda süre dolunca sağlıklılar puan alır, yalnızca hedefe ulaşan şampiyon olur',async({page})=>{
  await choose(page,'infection')
  const result = await page.evaluate(()=>{
    mode='run'
    G.ready=0
    G.t=59995
    const [a,b]=G.p.filter(p=>!p.infected)
    score[b.i]=O.goal-1
    G.p.forEach(p=>p.next=70000)
    update()
    return [score[a.i],score[b.i],score[G.source],G.champions[0]===b.i,G.champions.length,mode]
  })
  expect(result).toEqual([1,5,0,true,1,'end'])
})

test('Turnuva berabere eşleşmeyi tekrarlar, yalnızca finalistler oynar ve rövanş tabloyu temizler',async({page})=>{
  await choose(page,'tournament')
  const data = await page.evaluate(()=>{
    O.countdown=false
    O.goal=1
    O.fx=false
    const played=[]
    for (const losers of [[0,1],[0],[3],[1]]) {
      play()
      played.push(G.p.filter(p=>p.live).map(p=>p.i))
      G.t=250
      for(const i of losers)crash(G.p[i],'Duvar')
      modeTick()
      render()
    }
    return [played,mode,score,G.bracket.results,G.totals.map(p=>p.time),Object.values(stats).map(s=>s.w)]
  })
  expect(data).toEqual([[[0,1],[0,1],[2,3],[1,2]],'end',[0,1,2,0],[1,2,2],[500,750,500,250],[0,0,1,0]])
  await expect(page.locator('#bracket .now')).toContainText('✓ Sarı')
  await page.click('#play')
  expect(await page.evaluate(()=>[G.bracket.pair,G.bracket.results,score])).toEqual([[0,1],[],[0,0,0,0]])
})

test('Kral ve Yarış tekrarları hedef geçmişini korur, hedefi olan oyunlar erken bitmez',async({page})=>{
  const data=await page.evaluate(()=>{
    return ['king','race'].map(id=>{
      O.game=id
      reset()
      G.ready=0
      mode='run'
      update()
      crash(G.p[1],'Duvar')
      modeTick()
      const initial = replay.clips[0].frames[0].obj
      if(id==='king') G.obj.held[0]=1000
      else G.obj.progress[0]=4
      return [mode,initial.kind,(initial.held||initial.progress)[0],G.p[1].returnAt]
    })
  })
  expect(data).toEqual([['run','king',0,1205],['run','race',0,1205]])
})

test('Buz takım arkadaşını yavaşlatmaz', async({page})=>{
  await choose(page,'teams')
  const effects=await page.evaluate(()=>{
    power(G.p[0],3)
    return G.p.map(p=>p.ice)
  })
  expect(effects).toEqual([0,3000,0,3000])
})

test('Daralmayla tüm dönüş yolları kapanırsa Üç Can sonsuz döngüye girmez',async({page})=>{
  const outcome=await page.evaluate(()=>{
    O.game='lives'
    reset()
    G.t=15000
    G.r=2
    G.blocks=[{x:2,y:2,w:cols-4,h:rows-4}]
    G.ready=0
    mode='run'
    for(let i=0;i<1100&&mode==='run';i++)update()
    return [mode,score,G.winners]
  })
  expect(outcome).toEqual(['round',[0,0],[]])
})
