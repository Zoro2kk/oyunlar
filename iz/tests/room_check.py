"""Run from iz/ with Python 3.11+, websockets and local Chrome. No external services."""
import asyncio
import json
import os
from pathlib import Path
import sys
import tempfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from websockets.asyncio.client import connect
from websockets.asyncio.server import serve
import server


async def protocol(url):
    async def visit(**params):
        conn = await connect(url + "/lobby", proxy=None)
        await conn.send(json.dumps(dict(version=server.VERSION, **params)))
        return conn, await conn.recv()

    host, result = await visit(action="create", count=4)
    code = result.split()[1]
    assert len(code) == 6 and code.isdigit()
    invalid, reply = await visit(action="join", code="1", name="Mavi")
    assert reply == "error invalid"
    await invalid.close()
    clients = []
    for i in range(1, 4):
        guest, reply = await visit(action="join", code=code, name="Ada")
        assert reply == f"seat {i}" and await host.recv() == f"add {i} Ada"
        clients.append(guest)
    full, reply = await visit(action="join", code=code, name="Mavi")
    assert reply == "error full"
    await full.close()
    await host.send("!" + "x"*80000)
    for i, client in enumerate(clients, 1):
        assert await client.recv() == "!" + "x"*80000
        await client.send(str(i))
        assert await host.recv() == f"key {i} {i}"
        for flag in (1, 0):
            await client.send(f"ready {flag}")
            assert await host.recv() == f"ready {i} {flag}"
        await client.send("ping 12345")
        assert await client.recv() == "pong 12345"
        await client.send('social ["say","merhaba"]')
        assert await host.recv() == f'social {i} ["say","merhaba"]'
    await clients[1].close()
    assert await host.recv() == "left 2"
    replacement, reply = await visit(action="join", code=code, name="Ece")
    assert reply == "seat 2" and await host.recv() == "add 2 Ece"
    await host.send("kick 2")
    assert await host.recv() == "left 2"
    assert await replacement.recv() == "error kicked"
    await replacement.wait_closed()
    assert replacement.close_code == 4003
    replacement, reply = await visit(action="join", code=code, name="Ece", clientId="c"*32)
    assert reply == "seat 2" and await host.recv() == "add 2 Ece"
    other, reply = await visit(action="join", code=code, name="Ece", clientId="c"*32)
    assert reply == "seat 2" and await host.recv() == "left 2"
    assert await host.recv() == "add 2 Ece"
    await replacement.wait_closed()
    assert replacement.close_code == 4002
    replacement = other
    await host.close()
    for conn in [clients[0], replacement, clients[2]]:
        await conn.wait_closed()
        assert conn.close_code == 4001
    missing, reply = await visit(action="join", code=code, name="Mavi")
    assert reply == "error missing"
    await missing.close()
    async with connect(url+"/room?host=1", proxy=None) as old:
        token = (await old.recv()).split()[1]
        async with connect(url+"/room?room="+token, proxy=None) as other:
            assert await old.recv() == await other.recv() == "start 1"
            await other.send("4")
            assert await old.recv() == "4"
    print("PASS protocol: 4 seats, full, 80 KB snapshot, controls, reuse, cleanup, legacy")


BROWSER = """<!doctype html><meta charset=utf-8><style>iframe{width:410px;height:470px;border:0}</style><body>
<script>
let browserError
const wait=async (predicate,label)=>{
  for(let n=0;n<850;n++){
    if(browserError)throw Error(label+' '+browserError)
    if(predicate())return
    await new Promise(r=>setTimeout(r,30))
  }
  throw Error(label)
}
async function page(invite){
  const frame=document.createElement('iframe')
  const loaded=new Promise(resolve=>frame.onload=resolve)
  frame.src=invite||'/'
  document.body.append(frame)
  await loaded
  const w=frame.contentWindow
  w.addEventListener('error',e=>{browserError=e.message+' '+e.filename.split('/').pop()+' '+e.lineno})
  const el=id=>w.document.getElementById(id)
  if(!el('online').onclick)throw Error('init')
  if(!invite)el('online').click()
  return el
}
async function run(){
  const host=await page()
  if(host('roomRoute').value!=='EXPECTED_ROUTE')throw Error('default transport')
  host('roomSize').value='4'
  host('roomCreate').click()
  await wait(()=>{if(host('roomCreate')&&!host('roomCreate').disabled)throw Error(host('roomStatus').textContent);return host('roomCode')},'create')
  const code=host('roomCode').textContent
  const link=host('roomInvite').dataset.link
  if(!link.includes('#oda='+code+'&ag='))throw Error('invite')
  const bot=()=>host('roomMembers').children[2].querySelector('.botSeat')
  bot().click()
  if(!host('game').ownerDocument.defaultView.eval('G.p[2].bot'))throw Error('add bot')
  bot().click()
  if(host('game').ownerDocument.defaultView.eval('G.p[2].bot'))throw Error('remove bot')
  const guests=[]
  for(let i=1;i<=4;i++){
    const el=await page(i===2?link:null)
    if(i===2&&(el('roomInput').value!==code||el('roomRoute').value!=='EXPECTED_ROUTE'))throw Error('prefill invite')
    guests.push(el)
    if(i===1){
      const route=el('roomRoute').value
      el('roomRoute').value='relay'
      el('roomRoute').onchange()
      el('roomServer').value=location.origin+'/'
      el('roomSize').value='3'
      el('roomInput').value='123'
      el('roomJoin').click()
      if(!el('roomStatus').textContent.includes('Altı'))throw Error('validation')
      el('roomInput').value=code==='000000'?'000001':'000000'
      el('roomJoin').click()
      await wait(()=>{
        const status=el('roomStatus')?.textContent||''
        if(el('roomJoin')&&!el('roomJoin').disabled&&!status.includes('bulunamadı'))throw Error('invalid code '+status)
        return status.includes('bulunamadı')
      },'invalid code')
      if(el('roomRoute').value!=='relay'||el('roomSize').value!=='3'||
         el('roomServer').value!==location.origin+'/'||el('roomInput').value.length!==6)throw Error('lost retry settings')
      el('roomRoute').value=route
      el('roomRoute').onchange()
    }
    el('roomInput').value=code
    el('roomJoin').click()
    if(i===4){
      await wait(()=>el('roomStatus')?.textContent.includes('dolu'),'full')
      break
    }
    await wait(()=>{
      if(el('roomJoin')&&!el('roomJoin').disabled)throw Error('guest '+i+' '+el('roomStatus').textContent)
      return el('online').textContent.includes(code)&&el('scores').children.length===4
    },'guest '+i)
    await wait(()=>el('roomReady')&&!el('roomReady').disabled,'ready control '+i)
    if(!el('roomReady').closest('dialog').open||el('roomReady').getAttribute('aria-pressed')!=='false')
      throw Error('guest must start unready')
    const bounds=el('roomReady').getBoundingClientRect()
    if(bounds.height<44||bounds.top<0||bounds.bottom>470||bounds.left<0||bounds.right>410)
      throw Error('mobile ready button out of view')
    if(i===1){
      await wait(()=>host('roomMembers').querySelector('.roomPing'),'ping')
      el('roomMessage').value='<b>selam</b>'
      el('roomSend').click()
      await wait(()=>host('roomLines').textContent.includes('<b>selam</b>'),'chat')
      if(host('roomLines').querySelector('b'))throw Error('chat markup')
      el('voteMode').value='classic'
      el('voteMap').value='1'
      el('roomVote').click()
      await wait(()=>!host('applyVote').disabled,'vote received')
      const card=host('roomLines').querySelector('.proposal button')
      if(!card||card.textContent!=='Oy ver')throw Error('missing chat proposal')
      card.click()
      await wait(()=>el('roomLines').querySelector('.proposal small')?.textContent==='2 oy','vote from chat')
      if(el('roomLines').querySelectorAll('.proposal').length!==1)throw Error('duplicate proposal')
      host('applyVote').click()
      if(host('roomLines').querySelector('.proposal'))throw Error('stale proposal')
      await wait(()=>el('game').ownerDocument.defaultView.eval('O.map===1'),'vote applied')
      await wait(()=>!host('roomVote').disabled,'vote cooldown')
      host('voteMap').value='0'
      host('roomVote').click()
      host('applyVote').click()
      await wait(()=>el('game').ownerDocument.defaultView.eval('O.map===0'),'map restored')
      const view=el('game').ownerDocument.defaultView
      view.eval("window.beforeReconnect=channel;channel.room.ws.onclose({code:1006})")
      await wait(()=>view.eval('channel!==beforeReconnect && guest===1 && !by("roomReady").disabled'),'automatic rejoin')
      el('roomReady').click()
      await wait(()=>!host('roomPlay').disabled,'empty seats do not block start')
      host('roomPlay').click()
      await wait(()=>el('game').ownerDocument.defaultView.eval("mode==='run' && !dialog.open"),'partial room starts')
    }
    if(i===2){
      await wait(()=>[host,guests[0],el].every(view=>view('game').ownerDocument.defaultView.eval("mode==='pause'")),'late join pauses')
      host('online').click()
      guests[0]('roomReturn').click()
      if(!host('roomPlay').disabled)throw Error('late join inherited readiness')
    }
  }
  await wait(()=>host('roomStatus').textContent.includes('4 / 4'),'roster')
  const owner=host('game').ownerDocument.defaultView
  if(!host('roomPlay').disabled)throw Error('waiting for new guests')
  host('close').click()
  host('play').click()
  if(!owner.eval("mode==='pause' && dialog.open && by('roomPlay').disabled"))throw Error('play bypass')
  host('close').click()
  owner.dispatchEvent(new owner.KeyboardEvent('keydown',{code:'Space'}))
  if(!owner.eval("mode==='pause' && dialog.open && by('roomPlay').disabled"))throw Error('space bypass')
  guests[1]('close').click()
  guests[1]('roomReturn').click()
  guests[1]('roomReady').click()
  guests[2]('roomReady').click()
  await wait(()=>[host,...guests.slice(0,3)].every(el=>el('roomMembers').querySelectorAll('.ready').length===3),'all see ready')
  guests[1]('roomReady').click()
  await wait(()=>host('roomPlay').disabled&&guests[1]('roomReady').getAttribute('aria-pressed')==='false','withdraw')
  host('roomPlay').click()
  if(!owner.eval("mode==='pause'"))throw Error('withdraw bypass')
  guests[1]('roomReady').click()
  await wait(()=>!host('roomPlay').disabled,'all ready')
  owner.eval("O.fps=O.inventory=O.power=true; G.p[2].inventory=[2,null]; window.commands=[]; const steerBefore=steer; steer=(p,d)=>{if(p.i===2)commands.push(d);return steerBefore(p,d)}")
  const remote=guests[1]('online').ownerDocument.defaultView
  remote.eval("window.incremental=0; const decodeBefore=unpackSnapshot; unpackSnapshot=(d,p)=>{if(d.base!=null)incremental++;return decodeBefore(d,p)}")
  host('roomPlay').click()
  await wait(()=>guests.slice(0,3).every(el=>el('game').nextElementSibling.nextElementSibling.hidden),'game started')
  if(guests.slice(0,3).some(el=>el('roomReady').closest('dialog').open))throw Error('guest dialog stayed open')
  // Hold outgoing commands for 80 ms. Preview must survive intervening
  // snapshots while the host still has the old direction.
  remote.eval("window.sendNow=channel.send.bind(channel); channel.send=v=>setTimeout(()=>window.sendNow(v),80)")
  remote.dispatchEvent(new remote.KeyboardEvent('keydown',{code:'KeyW'}))
  if(!remote.eval('((f)=>f?.intent===3||f?.d===3)(guestMotion.sample(G.p[guest],G,true,performance.now())) && !G.p[guest].q.length'))
    throw Error('local preview before network response')
  remote.dispatchEvent(new remote.KeyboardEvent('keydown',{code:'KeyF'}))
  await new Promise(resolve=>setTimeout(resolve,45))
  if(!remote.eval('((f)=>f?.intent===3||f?.d===3)(guestMotion.sample(G.p[guest],G,true,performance.now()))'))throw Error('lost turn preview')
  await wait(()=>host('game').ownerDocument.defaultView.eval('G.p[2].d===3'),'input at host')
  await wait(()=>guests[0]('game').ownerDocument.defaultView.eval('G.p[2].d===3'),'input at peer')
  await wait(()=>guests.slice(0,3).every(el=>el('game').ownerDocument.defaultView.eval(
    'G.p[2].shield&&G.p[2].inventory[0]===null&&replay.frames.at(-1).p[2].shield')),'power sync')
  if(owner.commands.join()!=='3,5')throw Error('input count')
  await wait(()=>remote.eval('G.p[guest].turnAck===1'),'confirmed turn')
  if(!remote.eval('guestMotion.ackMs>=70'))throw Error('turn ACK '+remote.eval('guestMotion.ackMs'))
  remote.eval("channel.send=window.sendNow")
  if('EXPECTED_ROUTE'==='internet'&&!(remote.incremental>0))throw Error('no delta frames')
  const expectedPath='EXPECTED_ROUTE'==='internet'?/Doğrudan|TURN/:/Sunucu/
  await wait(()=>{
    const hud=remote.document.getElementById('fps').textContent
    return /Ping [0-9]+ ms/.test(hud)&&/Jitter [0-9]+ ms/.test(hud)&&expectedPath.test(hud)
  },'guest network HUD')
  // Force the host's bot into a guest's trail with both turns blocked.
  owner.eval(`
    G.p.forEach(p=>p.next=G.t+5000)
    G.blocks=[{x:20,y:19,w:1,h:1},{x:20,y:21,w:1,h:1}]
    G.trail={}
    Object.assign(G.p[0],{bot:true,x:20,y:20,d:0,next:G.t+5})
    G.p.forEach(p=>mark(p))
    G.trail[key(21,20)]=[2,G.t,-1]
  `)
  await wait(()=>guests.slice(0,3).every(el=>el('game').ownerDocument.defaultView.eval(
    '!G.p[0].live && G.p[0].jumps===0 && G.p[2].kills===1 && G.deaths.some(e=>e.victim===0 && e.killer===2)')),'guest trail kill')
  guests[1]('online').click()
  guests[1]('roomExit').click()
  await wait(()=>host('play').textContent==='Devam et','pause')
  guests[3]('roomInput').value=code
  guests[3]('roomJoin').click()
  await wait(()=>guests[3]('game').ownerDocument.defaultView.eval('guest===2'),'replacement')
  host('online').click()
  await wait(()=>guests[3]('roomReady')&&!guests[3]('roomReady').disabled&&host('roomMembers').children[2].querySelector('.waiting'),'replacement unready')
  if(!host('roomPlay').disabled)throw Error('replacement inherited consent')
  guests[3]('roomReady').click()
  await wait(()=>!host('roomPlay').disabled,'replacement ready')
  host('roomPlay').click()
  await wait(()=>owner.eval("mode==='run'"),'resume')
  const active=[host,guests[0],guests[2],guests[3]]
  const prompted=el=>el('roomPrompt')?.textContent==='Hazır mısınız?'&&el('roomPrompt').closest('dialog').open&&el('roomMembers').querySelectorAll('.waiting').length===3
  await wait(()=>active.every(el=>el('game').ownerDocument.defaultView.eval("mode==='run' && !dialog.open")),'all resumed')
  owner.eval("O.goal=3;finish([1]);render();broadcast()")
  await wait(()=>active.every(prompted),'fresh confirmation after ordinary round')
  host('close').click()
  owner.dispatchEvent(new owner.KeyboardEvent('keydown',{code:'Space'}))
  if(!prompted(host)||!host('roomPlay').disabled)throw Error('space skipped round ready')
  for(const el of active.slice(1))el('roomReady').click()
  await wait(()=>!host('roomPlay').disabled,'all ready for next round')
  host('roomPlay').click()
  await wait(()=>active.every(el=>el('game').ownerDocument.defaultView.eval("mode==='run' && !dialog.open && score[1]===1")),'round keeps score')
  owner.eval("O.goal=1;finish([1]);render();broadcast()")
  await wait(()=>guests[3]('game').ownerDocument.defaultView.eval("mode==='end'"),'end of match')
  await wait(()=>active.every(prompted),'fresh confirmation after match')
  if(!host('roomPlay').disabled||host('roomMembers').querySelectorAll('.waiting').length!==3)
    throw Error('rematch inherited consent')
  for(const i of [0,2,3]){
    await wait(()=>guests[i]('game').ownerDocument.defaultView.eval("mode==='end'"),'remote results')
    guests[i]('roomReady').click()
  }
  await wait(()=>!host('roomPlay').disabled,'rematch ready')
  host('roomPlay').click()
  await wait(()=>[0,2,3].every(i=>guests[i]('game').ownerDocument.defaultView.eval("mode==='run' && !dialog.open")),'rematch started')
  host('online').click()
  const kick=()=>host('roomMembers').children[2].querySelector('.kickSeat')
  kick().click()
  kick().click()
  await wait(()=>!kick()&&guests[3]('roomNotice')?.textContent.includes('çıkardı'),'host kick')
  host('roomExit').click()
  // Frames share the tab's sessionStorage, so any one may consume the notice.
  await wait(()=>[0,2,3].every(i=>guests[i]('online')?.textContent==='Online')
    && guests.some(el=>el('roomNotice')?.textContent.includes('kapattı')),'end')
  if(host('count').disabled)throw Error('unlocked')
}
run().then(()=>fetch('/pass')).catch(e=>fetch('/fail?'+encodeURIComponent(e.message)))
</script>"""


async def main(browser_test=BROWSER):
    result = asyncio.get_running_loop().create_future()

    file_test = "--file" in sys.argv
    cloud = "--internet" in sys.argv or file_test
    def route(conn, request):
        if cloud and request.path == "/":
            # Serve the unmodified static artifact, without the Python relay marker.
            html = server.ROOT / "dist" / f"iz-{server.VERSION}.html"
            response = conn.respond(200, html.read_text(encoding="utf-8"))
            del response.headers["Content-Type"]
            response.headers["Content-Type"] = "text/html; charset=utf-8"
            return response
        if request.path == "/test":
            response = conn.respond(200, browser_test.replace('EXPECTED_ROUTE', 'internet' if cloud else 'relay'))
            del response.headers["Content-Type"]
            response.headers["Content-Type"] = "text/html; charset=utf-8"
            return response
        if request.path.startswith(("/pass", "/fail")):
            if not result.done():
                result.set_result(request.path)
            return conn.respond(200, "received")
        return server.http(conn, request)

    async with serve(server.handler, "127.0.0.1", 0, process_request=route, close_timeout=1) as srv:
        addr = f"127.0.0.1:{srv.sockets[0].getsockname()[1]}"
        await asyncio.wait_for(protocol("ws://"+addr), 12)
        if "--protocol-only" in sys.argv:
            return
        chrome = os.getenv("CHROMIUM_PATH", "C:/Program Files/Google/Chrome/Application/chrome.exe")
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            target = "http://"+addr+"/test"
            if file_test:
                # Exercise a real file: origin with no local game or signalling server.
                html = server.ROOT / "dist" / f"iz-{server.VERSION}.html"
                test = Path(tmp) / "local.html"
                script = """<script>
                by('online').click()
                const done=ok=>location.href='http://HOST/'+(ok?'pass':'fail')
                if(by('roomRoute').value!=='internet')done(false)
                else {
                  by('roomCreate').click()
                  const poll=setInterval(()=>{
                    if(by('roomCode')){
                      clearInterval(poll)
                      const valid=/^[0-9]{6}$/.test(by('roomCode').textContent)
                      by('roomExit').click()
                      done(valid)
                    }else if(!by('roomCreate').disabled)done(false)
                  },100)
                }
                </script>""".replace("HOST",addr)
                test.write_text(html.read_text(encoding="utf-8").replace("</html>",script+"</html>"),encoding="utf-8")
                target = test.as_uri()
            browser = await asyncio.create_subprocess_exec(
                chrome, "--headless", "--no-first-run", "--disable-background-networking",
                "--disable-extensions", "--disable-background-timer-throttling",
                "--disable-renderer-backgrounding", "--window-size=1500,1500",
                "--user-data-dir="+tmp, target, stderr=asyncio.subprocess.DEVNULL)
            try:
                outcome = await asyncio.wait_for(result, 110 if cloud else 45)
                assert outcome == "/pass", outcome
                if file_test:
                    print("PASS Chrome file: automatic PeerJS room with six-digit code")
                elif browser_test is not BROWSER:
                    print("PASS Chrome integration")
                else:
                    print("PeerJS" if cloud else "LAN", "PASS Chrome: invite, chat proposals, ping, vote, round ready guard, network HUD, bots, reconnect, 3 guests, overflow, ready, withdraw, play/space guard, 80 ms + ACK, trail kill, pause, rejoin, rematch guard, kick, close")
            finally:
                if browser.returncode is None:
                    browser.terminate()
                await browser.wait()


if __name__ == "__main__":
    asyncio.run(main())
