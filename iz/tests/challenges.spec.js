const {test,expect}=require('@playwright/test')
const {version}=require('../package.json')

test.beforeEach(async({page})=>{
  await page.goto('/iz/')
  await page.evaluate(()=>Object.assign(O,{fx:false,sound:false,countdown:false}))
})

test('Tek HTML sürümünde üç yeni mod seçilir ve seçim yeniden yüklemede korunur',async({page})=>{
  await page.setViewportSize({width:1280,height:720})
  await page.goto('/iz/dist/iz-'+version+'.html')
  for (const game of ['crystals','zone','knockout']) {
    await page.click('#games')
    await expect(page.locator('#gameGrid .newMode')).toHaveCount(3)
    await page.click('[data-game="'+game+'"]')
    await expect(page.locator('#chooseGame')).toBeInViewport({ratio:1})
    await page.click('#chooseGame')
    await page.reload()
    expect(await page.evaluate(()=>[O.game,G.obj.kind,G.p.length])).toEqual([game,game,2])
    await expect(page.locator('#clock')).toContainText('sn')
  }
})

test('Kristali en yakın oyuncu alır, yeniden oluşum bekler, 7 kristalde tur biter',async({page})=>{
  const result=await page.evaluate(()=>{
    O.game='crystals'
    reset()
    mode='run'
    const obj=G.obj
    obj.points=[{x:10,y:10},{x:48,y:15},{x:80,y:39}]
    Object.assign(G.p[0],{x:8,y:10})
    Object.assign(G.p[1],{x:9,y:10})
    modeTick()
    const awarded=obj.scores.slice()
    G.t=795
    modeTick()
    const before=obj.points.length
    G.t=800
    modeTick()
    const after=obj.points.length
    obj.scores[1]=6
    Object.assign(G.p[1],obj.points[0])
    modeTick()
    const final=[mode,score,obj.scores]
    play()
    return [awarded,before,after,final,G.obj.scores,score]
  })
  expect(result).toEqual([[0,1],2,3,['round',[0,1],[0,7]],[0,0],[0,1]])
})

test('Aynı anda yedinci kristali alan iki oyuncu berabere kalır',async({page})=>{
  expect(await page.evaluate(()=>{
    O.game='crystals'
    reset()
    G.obj.points=G.p.map(({x,y})=>({x,y}))
    G.obj.scores=[6,6]
    modeTick()
    return [G.obj.scores,G.winners,score]
  })).toEqual([[7,7],[],[0,0]])
})

test('Kristaller duvar ve portal üstüne gelmez, daralınca yenilenir ve tekrardaki konum korunur',async({page})=>{
  const result=await page.evaluate(()=>{
    Object.assign(O,{game:'crystals',map:4})
    reset()
    const obj=G.obj
    obj.points[0]={x:2,y:2}
    replay.capture(G)
    G.r=6
    G.t=15000
    modeTick()
    G.t+=800
    modeTick()
    const points=obj.points
    return [points.length,points.every(({x,y})=>inside(x,y,8)&&free(x,y)&&!G.gates.some(([a,b])=>a===x&&b===y)),
      replay.frames[0].obj.points[0]]
  })
  expect(result).toEqual([3,true,{x:2,y:2}])
})

test('Sıcak Bölge yalnızken süre verir, çekişmede durur ve her 9 saniyede taşınır',async({page})=>{
  const result=await page.evaluate(()=>{
    O.game='zone'
    reset()
    const obj=G.obj,[a,b]=G.p,first=obj.points[0]
    const step=t=>{G.t=t;modeTick();return [obj.owner,...obj.scores]}
    Object.assign(a,first)
    step(1000)
    Object.assign(b,{x:a.x+7,y:a.y})
    const contested=step(2000)
    const label=modeHint()
    a.x-=8
    const solo=step(7000)
    const moved=step(9000)
    for (let t=18000;t<=45000;t+=9000) step(t)
    return [contested,label,solo,moved,first.x!==obj.points[0].x,obj.stage,G.winners,score]
  })
  expect(result).toEqual([[-2,1000,0],'43 sn · Çekişmeli · Taşınma 7 sn',[1,1000,0],[-1,1000,2000],true,4,[1],[0,1]])
})

test('Eleme Ligi kendi izine puan vermez, rakip izi beşinci elemeyi kazandırır',async({page})=>{
  const result=await page.evaluate(()=>{
    O.game='knockout'
    reset()
    mode='run'
    const [a,b]=G.p
    const hit=(p,i)=>{
      const x=p.x+dx[p.d], y=p.y+dy[p.d]
      G.trail[key(x,y)]=[i,G.t,-1]
      p.next=G.t+5
      update()
    }
    hit(a,0)
    const before=[a.kills,b.kills,a.returnAt,mode]
    b.next=3000
    while(G.t<1205) update()
    const live=a.live
    b.kills=4
    hit(a,1)
    return [before,live,mode,b.kills,G.winners,score]
  })
  expect(result).toEqual([[0,0,1205,'run'],true,'round',5,[1],[0,1]])
})

test('Eşzamanlı beşinci elemeler beraberliktir, kafa kafaya çarpışma puan vermez',async({page})=>{
  expect(await page.evaluate(()=>{
    O.game='knockout'
    return [true,false].map(clash=>{
      reset()
      mode='run'
      for(const p of G.p) p.kills=4
      if(clash) G.p[1].x=G.p[0].x+2
      else for(const p of G.p) G.trail[key(p.x+dx[p.d],p.y)]=[1-p.i,0,-1]
      G.t=90
      update()
      return [mode,G.p.map(p=>p.kills),score]
    })
  })).toEqual([['run',[4,4],[0,0]],['round',[5,5],[0,0]]])
})

test('Hareket beklenirken de üç mod süre sonunda biter, eşitlik puan getirmez',async({page})=>{
  const data=await page.evaluate(()=>['crystals','zone','knockout'].flatMap(game=>[0,1].map(n=>{
    O.game=game
    reset()
    mode='run'
    for (const p of G.p) p.next=100000
    G.obj.scores[1]=G.p[1].kills=n
    G.t=G.obj.end-5
    update()
    return [mode,G.t,score]
  })))
  expect(data).toEqual([60000,45000,60000].flatMap(t=>[['round',t,[0,0]],['round',t,[0,1]]]))
})

test('Bot en yakın kapalı kristal yerine açık yoldaki kristale gider',async({page})=>{
  const result=await page.evaluate(()=>{
    O.game='crystals'
    reset()
    const bot=G.p[1]
    Object.assign(bot,{x:20,y:20,bot:true,d:0,level:3})
    Math.random=()=>.5
    G.blocks=[{x:23,y:0,w:2,h:rows}]
    G.obj.points=[{x:27,y:20},{x:20,y:35}]
    G.obj.refill=10000
    G.trail={}
    mark(bot)
    mode='run'
    for(let i=0;i<400 && !G.obj.scores[1];i++)update()
    return [bot.live,G.obj.scores[1],bot.y]
  })
  expect(result).toEqual([true,1,33])
})

test('Bot çemberi tutar, Eleme Ligi’nde liderin açık rotasını kesmeye çalışır',async({page})=>{
  const data=await page.evaluate(()=>{
    Math.random=()=>.5
    O.game='zone'
    reset()
    const bot=G.p[1]
    Object.assign(bot,{x:41,y:28,d:2,bot:true,level:3})
    G.trail={}
    mark(bot)
    mode='run'
    while(G.t<2000)update()
    const time=G.obj.scores[1]
    by('count').value='3'
    O.game='knockout'
    reset()
    const [a,b,c]=G.p
    Object.assign(a,{x:30,y:12,d:0,kills:3})
    Object.assign(b,{x:15,y:12,d:0,level:3})
    Object.assign(c,{x:15,y:20,d:3})
    const easy=challenges.target(b,0), hard=challenges.target(b,8)
    G.blocks=[{x:34,y:12,w:2,h:2}]
    return [time,easy,hard,challenges.target(b,8)]
  })
  expect(data[0]).toBeGreaterThan(1400)
  expect(data.slice(1)).toEqual([{x:15,y:20},{x:38,y:12},{x:33,y:12}])
})

test('Usta bot bir sonraki adımda üstüne gelecek hareketli duvardan kaçınır',async({page})=>{
  const result=await page.evaluate(()=>{
    Math.random=()=>.5
    O.map=2
    reset()
    G.blocks=[{x:21,y:15,w:2,h:5,v:1}]
    G.t=2200
    const bot=G.p[1]
    Object.assign(bot,{x:20,y:20,d:0,level:3})
    G.items=[{x:23,y:20,type:2}]
    brain(bot)
    const first=bot.d
    bot.d=0
    G.blocks[0].v=-1
    brain(bot)
    return [first,bot.d]
  })
  expect(result).toEqual([1,0])
})

test('Kolay bot yakındaki kristale yönelir, Usta portal ile daha kısa olan rotayı bulur',async({page})=>{
  const turns=await page.evaluate(()=>{
    O.game='crystals'
    reset()
    Math.random=()=>.5
    const bot=G.p[1]
    Object.assign(bot,{x:20,y:20,bot:true})
    G.obj.points=[{x:28,y:20},{x:64,y:45}]
    G.gates=[[20,21],[64,44]]
    G.trail={}
    mark(bot)
    return [0,3].map(level=>{
      Object.assign(bot,{level,d:0})
      brain(bot)
      return bot.d
    })
  })
  expect(turns).toEqual([0,1])
})

test('Yerel odada konuk üç yeni modun hedeflerini ve tur sonuçlarını ev sahibiyle aynı görür',async({page:host,browser})=>{
  const guestPage=await browser.newPage()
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
    for (const game of ['crystals','zone','knockout']) {
      const expected=await host.evaluate(game=>{
        Object.assign(O,{game,countdown:false})
        reset()
        return G.obj
      },game)
      await guestPage.waitForFunction(game=>G.obj?.kind===game,game)
      expect(await guestPage.evaluate(()=>G.obj)).toEqual(expected)
      await host.evaluate(()=>{
        mode='run'
        G.obj.scores[1]=G.p[1].kills=2
        G.t=G.obj.end
        modeTick()
        render()
      })
      await guestPage.waitForFunction(()=>mode==='round')
      expect(await guestPage.evaluate(()=>[G.winners,score])).toEqual([[1],[0,1]])
      await expect(guestPage.locator('#result')).toHaveText(await host.locator('#result').innerText())
    }
  } finally { await guestPage.close() }
})
