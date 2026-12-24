"""Browser integration tests, isolated accounts and a real local WebSocket server."""
import asyncio, os, tempfile
from pathlib import Path
import room_check as harness
from arena_service import arena, Duel

BROWSER = """<!doctype html><meta charset=utf-8><body>
<script>
async function wait(fn,reason){
 for(let i=0;i<300;i++){
   if(fn())return
   await new Promise(resolve=>setTimeout(resolve,40))
 }
 throw Error(reason)
}
async function player(name){
 const frame=document.createElement('iframe')
 frame.width=390;frame.height=810
 const loaded=new Promise(done=>frame.onload=done)
 frame.src='/'
 document.body.append(frame)
 await loaded
 const win=frame.contentWindow
 const el=id=>win.document.getElementById(id)
 el('career').click()
 if(!el('crLevel').textContent)throw Error('career')
 el('close').click()
 el('arenaOnline').click()
 el('arenaName').value=name
 const pw=crypto.randomUUID()
 el('arenaPassword').value=pw
 el('arenaRegister').click()
 await wait(()=>el('ratedMatch'),'register')
 return {el,win,pw,name,view:selector=>win.document.querySelector(selector),click:id=>el(id).click()}
}
async function test(){
 const a=await player('Sarp'), b=await player('Ece')
 const both=[a,b]
 for(const u of both)u.el('arenaTabs').children[1].click()
 await wait(()=>a.el('friendName')&&b.el('friendName'),'friend tab')
 a.el('friendName').value=b.name
 a.click('addFriend')
 await wait(()=>b.view('.arenaLine button'),'friend invite')
 b.view('.arenaLine button').click()
 await wait(()=>both.every(u=>u.el('arenaList').textContent.includes('Arkadaş')),'mutual')
 for(const u of both){
   u.el('arenaTabs').children[0].click()
   u.click('ratedMatch')
 }
 await wait(()=>both.every(u=>u.win.eval("guest===1 && mode==='run' && !G.ready")),'duel')
 a.win.dispatchEvent(new a.win.KeyboardEvent('keydown',{code:'KeyW'}))
 await wait(()=>b.win.eval("G.p[0].d===3")&&a.win.eval("G.p[1].turnAck===1"),'confirmed turn')
 await wait(()=>both.every(u=>u.win.eval("mode==='end'")),'wall impact')
 if(!a.win.eval('G.winner===0')||!b.win.eval('G.winner===1'))throw Error('winner mismatch')
 for(const u of both)u.click('arenaBack')
 await wait(()=>a.el('arenaHead').textContent.includes('984')&&b.el('arenaHead').textContent.includes('1016'),'Elo')
 a.el('arenaTabs').children[2].click()
 await wait(()=>a.view('.arenaLine strong')?.textContent.includes('Ece'),'leaderboard')
 a.el('arenaTabs').children[3].click()
 a.el('arenaName').value=a.name
 a.el('arenaPassword').value=a.pw
 a.click('arenaLogin')
 await wait(()=>a.el('quickMatch')&&a.el('arenaHead').textContent.includes('984'),'login')
 for(const u of both)u.click('quickMatch')
 await wait(()=>both.every(u=>u.win.eval("mode==='run'")),'casual')
 a.click('arenaOnline')
 a.el('arenaTabs').children[1].click()
 await wait(()=>both.every(u=>u.win.eval("mode==='end'")),'forfeit')
 b.click('arenaBack')
 await wait(()=>b.el('arenaHead').textContent.includes('1016'),'casual Elo unchanged')
}
test().then(()=>fetch('/pass')).catch(e=>fetch('/fail?'+encodeURIComponent(e.message)))
</script>"""

async def main():
    # Simultaneous collisions, a legal jump and its cooldown are server decisions.
    duel=Duel((1,2),('A','B'),True)
    duel.elapsed=0
    duel.command(1,2)
    assert not duel.p[0]['q']
    while duel.end is None:
        duel.tick()
    assert duel.end==-1
    duel=Duel((1,2),('A','B'),False)
    duel.elapsed=90
    duel.cells[28*96+10]=[1,0,-1]
    duel.command(1,4)
    duel.tick()
    assert duel.p[0]['x']==11 and duel.p[0]['cd']==15095
    duel.command(1,4)
    assert not duel.p[0]['jump']
    with tempfile.TemporaryDirectory() as tmp:
        os.environ['IZ_ARENA_DB']=str(Path(tmp)/'test.db')
        try:
            await harness.main(BROWSER)
            assert arena.store.db.execute("SELECT sum(games), sum(wins) FROM users").fetchone()==(2,1)
            print("PASS arena: accounts, friends, ranked duel, wall collision, Elo, ranking, login, unranked forfeit")
        finally:
            if arena.store:
                arena.store.db.close()

if __name__=='__main__':
    asyncio.run(main())
